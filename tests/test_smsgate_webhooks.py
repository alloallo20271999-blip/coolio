import hashlib
import hmac
import json
import unittest
from unittest.mock import MagicMock, patch

import smsgate_webhooks as webhooks
import smsgate_store

KEY = "isolated-fixture-signing-key-not-a-real-secret"
NOW = 1_790_000_000
EXAMPLE = {
    "deviceId": "fixture-device", "event": "sms:received", "id": "fixture-event",
    "webhookId": "fixture-webhook",
    "payload": {"messageId": "fixture-message", "message": "Test Bénin — aucun paiement.",
                "sender": "TEST-BENIN", "recipient": None, "simNumber": None,
                "receivedAt": "2024-06-22T15:46:11.000+07:00"},
}


class SMSGateTests(unittest.TestCase):
    def raw(self, value=None):
        return json.dumps(EXAMPLE if value is None else value, ensure_ascii=False, indent=2).encode()

    def signature(self, raw, timestamp):
        return hmac.new(KEY.encode(), raw+timestamp.encode(), hashlib.sha256).hexdigest()

    def test_signature_uses_original_bytes_followed_by_timestamp(self):
        raw = self.raw()
        signature = self.signature(raw, str(NOW))
        webhooks.verify(raw, str(NOW), signature.upper(), KEY, now=NOW)
        with self.assertRaises(webhooks.WebhookError) as error:
            webhooks.verify(raw+b" ", str(NOW), signature, KEY, now=NOW)
        self.assertEqual(error.exception.status, 401)

    def test_missing_key_fails_closed(self):
        with self.assertRaises(webhooks.WebhookError) as error:
            webhooks.verify(self.raw(), str(NOW), "0"*64, "", now=NOW)
        self.assertEqual(error.exception.status, 503)

    def test_bad_or_stale_headers_are_rejected(self):
        for timestamp, signature in [("", ""), (str(NOW-301), "a"*64),
                                     (str(NOW+301), "b"*64), (str(NOW*1000), "a"*64),
                                     (str(NOW), "a"*63), (str(NOW), "z"*64)]:
            with self.subTest(timestamp=timestamp), self.assertRaises(webhooks.WebhookError) as error:
                webhooks.verify(self.raw(), timestamp, signature, KEY, now=NOW)
            self.assertEqual(error.exception.status, 401)

    def test_documented_fields_and_original_payload_are_preserved(self):
        value = json.loads(self.raw())
        value["futureField"] = {"extra": "retained"}
        raw = self.raw(value)
        result = webhooks.parse(raw)
        self.assertEqual(result["raw_payload"].encode(), raw)
        self.assertEqual(result["payload_json"], value)
        self.assertEqual(result["content"], value["payload"]["message"])
        self.assertEqual(result["message_received_at"].isoformat(), "2024-06-22T15:46:11+07:00")
        self.assertEqual(result["status"], "received")
        self.assertIsNone(result["recipient"])

    def test_other_events_are_preserved_but_never_count_as_received_sms(self):
        value = {**EXAMPLE, "event": "system:ping", "payload": {"health": {"status": "ok"}}}
        parsed = webhooks.parse(self.raw(value))
        self.assertEqual(parsed["status"], "ignored_event")
        self.assertIsNone(parsed["content"])
        self.assertEqual(parsed["payload_json"], value)

    def test_undocumented_shapes_and_invalid_dates_fail_explicitly(self):
        examples = [[], {"message": "not an SMSGate envelope"}, {**EXAMPLE, "payload": []},
                    {**EXAMPLE, "payload": {**EXAMPLE["payload"], "receivedAt": "2026-11-26T10:00:00"}},
                    {**EXAMPLE, "payload": {**EXAMPLE["payload"], "simNumber": True}}]
        for example in examples:
            with self.subTest(example=type(example)), self.assertRaises(webhooks.WebhookError) as error:
                webhooks.parse(self.raw(example))
            self.assertEqual(error.exception.status, 400)
        for raw in [b'{"id":"a","id":"b"}', b'{"number":NaN}', b'\xff', b'not-json']:
            with self.assertRaises(webhooks.WebhookError):
                webhooks.parse(raw)

    def test_duplicate_notifications_only_increment_delivery_counter(self):
        cursor = MagicMock()
        cursor.fetchone.return_value = None
        cursor.rowcount = 1
        with patch("smsgate_store.db.connect") as connect:
            connect.return_value.__enter__.return_value.cursor.return_value.__enter__.return_value = cursor
            self.assertTrue(smsgate_store.receive(webhooks.parse(self.raw())))
        queries = [call.args[0] for call in cursor.execute.call_args_list]
        self.assertIn("ON CONFLICT DO NOTHING", queries[1])
        self.assertIn("deliveries=deliveries+1", queries[2])
        self.assertIn("device_id=%s", queries[2])
        self.assertFalse(any("shineray_transactions" in query for query in queries))

    def test_unknown_conflict_is_not_falsely_acknowledged(self):
        cursor = MagicMock()
        cursor.fetchone.return_value = None
        cursor.rowcount = 0
        with patch("smsgate_store.db.connect") as connect:
            connect.return_value.__enter__.return_value.cursor.return_value.__enter__.return_value = cursor
            with self.assertRaises(RuntimeError):
                smsgate_store.receive(webhooks.parse(self.raw()))

    def test_admin_filters_reject_invalid_cursors_without_queries(self):
        cursor = MagicMock()
        for query in [{"before": "-1"}, {"before": "1 OR true"}, {"view": "anything"}]:
            with self.assertRaises(ValueError):
                smsgate_store.listing(cursor, query)
        cursor.execute.assert_not_called()

    def test_admin_pagination_uses_bounded_keyset(self):
        cursor = MagicMock()
        cursor.fetchone.return_value = {"sms": 30}
        cursor.fetchall.return_value = [{"id": i} for i in range(30, 4, -1)]
        with patch("smsgate_store.configuration", return_value={}):
            result = smsgate_store.listing(cursor, {})
        self.assertEqual(len(result["events"]), 25)
        self.assertEqual(result["nextCursor"], "6")


if __name__ == "__main__":
    unittest.main()

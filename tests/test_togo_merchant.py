"""No real provider calls. Integration tests use temporary development accounts."""
import concurrent.futures
import json
import os
import secrets
import unittest
import uuid
from unittest.mock import patch

import admin_api
import auth_backend as db
import manual_deposits
import sonarapay_client as provider
import sonarapay_payments as payments


class TogoPolicyTests(unittest.TestCase):
    def test_new_automatic_payments_disabled_without_erasing_history_catalog(self):
        self.assertEqual(provider.deposit_operators("+228"), {})
        self.assertIn("tmoney_tg", provider.OPERATORS)
        self.assertIn("moov_tg", provider.OPERATORS)
        with patch.object(db, "connect") as connection, patch.object(provider, "create") as create:
            with self.assertRaises(db.AuthError) as error:
                payments.prepare({"phone": "+22890123456"}, {})
            self.assertEqual(error.exception.status, 403)
            connection.assert_not_called()
            create.assert_not_called()

    def test_only_wave_ci_remains_manual_among_payments_countries(self):
        for prefix in db.PHONE_LENGTHS:
            self.assertEqual(provider.deposit_operators(prefix), {})
        self.assertTrue(provider.manual_channel_allowed("+225", "Wave"))
        self.assertFalse(provider.manual_channel_allowed("+229", "MTN"))
        self.assertFalse(provider.manual_channel_allowed("+229", "Moov"))
        self.assertFalse(provider.manual_channel_allowed("+229", "Celtiis"))


@unittest.skipUnless(os.environ.get("RUN_ACCOUNT_INTEGRATION_TESTS") == "1", "Development DB opt-in")
class ManualMerchantIntegrationTests(unittest.TestCase):
    def setUp(self):
        _, self.user, _ = db.register("+227", f"9{secrets.randbelow(10**7):07d}", "manual-integration-password")
        with db.connect() as connection, connection.cursor() as cursor:
            cursor.execute("""INSERT INTO shineray_admin_resources(kind,value)
                VALUES ('channel',%s::jsonb) RETURNING id""", (json.dumps({
                    "countryCode": "+227", "operatorName": "Test Niger merchant",
                    "receiverName": "Fixture only", "receiverNumber": "1234567", "isActive": True,
                }),))
            self.channel = cursor.fetchone()["id"]
        self.body = {"request_id": str(uuid.uuid4()), "channel_id": self.channel,
                     "amount_fcfa": 2500, "phone": self.user["phone"][4:]}
        self.before = db.account_summary(self.user["id"])["balance_fcfa"]

    def tearDown(self):
        with db.connect() as connection, connection.cursor() as cursor:
            cursor.execute("""DELETE FROM shineray_admin_audit WHERE event_type IN ('review_manual_deposit','approve_deposit')
                AND ((details->>'request_id')::text IN
                    (SELECT id::text FROM shineray_manual_deposits WHERE user_id=%s)
                OR (details->>'deposit_id')::text IN
                    (SELECT id::text FROM shineray_deposit_approvals WHERE user_id=%s))""", (self.user["id"], self.user["id"]))
            for table in ("shineray_manual_deposits", "shineray_first_deposits", "shineray_deposit_approvals", "shineray_transactions", "shineray_sonarapay_orders"):
                cursor.execute(f"DELETE FROM {table} WHERE user_id=%s", (self.user["id"],))
            cursor.execute("DELETE FROM shineray_users WHERE id=%s", (self.user["id"],))
            cursor.execute("DELETE FROM shineray_admin_resources WHERE id=%s", (self.channel,))

    def test_declaration_pending_idempotent_then_verified_approval_once(self):
        with patch.object(provider, "configured", return_value=True), patch.object(provider, "create") as create:
            with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
                results = list(pool.map(lambda _: manual_deposits.submit(self.user, self.body), range(3)))
            create.assert_not_called()
        self.assertEqual(len({result["id"] for result in results}), 1)
        self.assertEqual(results[0]["status"], "pending")
        self.assertEqual(db.account_summary(self.user["id"])["balance_fcfa"], self.before)
        ident = int(results[0]["id"].removeprefix("manual-"))
        with patch.object(admin_api, "require_admin"), patch.object(admin_api, "audit"):
            manual_deposits.review(object(), ident, "approved")
            manual_deposits.review(object(), ident, "approved")
        self.assertEqual(db.account_summary(self.user["id"])["balance_fcfa"], self.before + 2500)

    def test_incomplete_inactive_wrong_country_and_invalid_phone_rejected(self):
        for changed in ({"receiverName": ""}, {"isActive": False}, {"countryCode": "+229"}):
            with self.subTest(changed=changed), db.connect() as connection, connection.cursor() as cursor:
                cursor.execute("UPDATE shineray_admin_resources SET value=value||%s::jsonb WHERE id=%s",
                               (json.dumps(changed), self.channel))
            with self.assertRaises(ValueError):
                manual_deposits.submit(self.user, self.body)
        for changed in ({"phone": "123"}, {"amount_fcfa": 2000}):
            with self.assertRaises(ValueError):
                manual_deposits.submit(self.user, {**self.body, **changed})
        self.assertEqual(db.account_summary(self.user["id"])["balance_fcfa"], self.before)

    def test_pending_automatic_request_blocks_new_transfer(self):
        with db.connect() as connection, connection.cursor() as cursor:
            cursor.execute("""INSERT INTO shineray_sonarapay_orders
                (id,user_id,request_id,amount_fcfa,operator_id,payer_phone,key_fingerprint)
                VALUES (%s,%s,%s,2500,'mtn_cm',%s,'fixture')""",
                           (str(uuid.uuid4()), self.user["id"], str(uuid.uuid4()), self.user["phone"]))
        with self.assertRaises(db.AuthError) as error:
            manual_deposits.submit(self.user, self.body)
        self.assertEqual(error.exception.status, 409)
        self.assertEqual(db.account_summary(self.user["id"])["balance_fcfa"], self.before)


if __name__ == "__main__":
    unittest.main()

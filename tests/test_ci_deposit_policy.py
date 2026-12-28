"""CI admission rules without provider traffic or database writes."""
import unittest
import uuid
from unittest.mock import MagicMock, patch

import saspay_client as client
import saspay_payments as payments


class CIDepositPolicyTests(unittest.TestCase):
    def test_only_mtn_ci_is_listed_and_benin_is_unchanged(self):
        catalog = {key: {**value, "provider": "saspay"} for key, value in client.OPERATORS.items()}
        with patch.object(client, "catalog", return_value=catalog):
            self.assertEqual([c["id"] for c in client.channels("+225")], ["mtn_ci"])
            self.assertEqual({c["id"] for c in client.channels("+229")}, {"mtn_bj", "moov_bj"})
            self.assertEqual(client.channels("+228"), [])

    def test_missing_mtn_never_falls_back_to_other_ci_operators(self):
        with patch.object(client, "catalog", return_value={
                k: v for k, v in client.OPERATORS.items() if k != "mtn_ci"}):
            self.assertEqual(client.channels("+225"), [])

    def test_new_disabled_networks_are_refused_before_provider_lookup(self):
        self._admission(existing=False)

    def test_existing_disabled_network_requests_can_still_be_recovered(self):
        self._admission(existing=True)

    def _admission(self, existing):
        for network in ("moov_ci", "orange_ci"):
            with self.subTest(network=network):
                connection = MagicMock()
                cursor = connection.__enter__.return_value.cursor.return_value.__enter__.return_value
                previous = {
                    "id": str(uuid.uuid4()), "request_digest": "fixture-digest",
                    "first_name": "Test", "last_name": "Fixture", "email": "fixture@example.invalid",
                }
                cursor.fetchone.return_value = previous if existing else None
                with patch.object(client, "configured", return_value=True), patch.object(
                        client, "payload_digest", return_value="fixture-digest"), patch.object(
                        client, "catalog", side_effect=AssertionError("No provider lookup")) as catalog, patch(
                        "saspay_payments.db.connect", return_value=connection):
                    body = dict(requestId=str(uuid.uuid4()), amount=2000, operatorId=network,
                                phone="0700000000", firstName="Test", lastName="Fixture",
                                email="fixture@example.invalid")
                    user = {"id": 1, "phone": "+2250700000000"}
                    if existing:
                        self.assertIs(payments.prepare(user, body), previous)
                    else:
                        with self.assertRaisesRegex(ValueError, "Seul MTN"):
                            payments.prepare(user, body)
                    catalog.assert_not_called()

    def test_historical_operator_definitions_remain_available(self):
        self.assertTrue({"moov_ci", "orange_ci"} <= client.OPERATORS.keys())
        self.assertFalse(client.new_network_allowed("+225", "mtn_bj"))
        self.assertFalse(client.new_network_allowed("+225", None))

"""Current merchant policy; fixtures never call a real provider."""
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


class MerchantPolicyTests(unittest.TestCase):
    def test_no_supported_country_can_create_automatic_payments(self):
        with patch.object(db, "connect") as connection, patch.object(provider, "create") as create:
            for country in db.PHONE_LENGTHS:
                with self.subTest(country=country), self.assertRaises(db.AuthError) as error:
                    payments.prepare({"phone": country + "9012345678"}, {})
                self.assertEqual(error.exception.status, 403)
            connection.assert_not_called()
            create.assert_not_called()
        self.assertIn("mtn_cm", provider.OPERATORS)
        self.assertIn("tmoney_tg", provider.OPERATORS)
        self.assertEqual(provider.currency("+237690123456"), "XAF")
        self.assertEqual(provider.currency("+2290190123456"), "XOF")


@unittest.skipUnless(os.environ.get("RUN_ACCOUNT_INTEGRATION_TESTS") == "1", "Development DB opt-in")
class MerchantCountryIntegrationTests(unittest.TestCase):
    def test_remaining_manual_country_declares_then_approves_once(self):
        for country in ("+227",):
            with self.subTest(country=country):
                local = f"{secrets.randbelow(10**db.PHONE_LENGTHS[country]):0{db.PHONE_LENGTHS[country]}d}"
                _, user, _ = db.register(country, local, "merchant-country-test-password")
                channel_id = None
                try:
                    with db.connect() as connection, connection.cursor() as cursor:
                        cursor.execute("""INSERT INTO shineray_admin_resources(kind,value)
                            VALUES ('channel',%s::jsonb) RETURNING id""", (json.dumps({
                                "countryCode": country, "isActive": True, "operatorName": "Fixture marchand",
                                "receiverName": "TEST ONLY", "receiverNumber": "1234567",
                            }),))
                        channel_id = cursor.fetchone()["id"]
                    before = db.account_summary(user["id"])["balance_fcfa"]
                    body = {"request_id": str(uuid.uuid4()), "channel_id": channel_id,
                            "amount_fcfa": 2500, "phone": local}
                    with patch.object(provider, "configured", return_value=True), patch.object(provider, "create") as create:
                        result = manual_deposits.submit(user, body)
                        self.assertEqual(result["status"], "pending")
                        self.assertEqual(manual_deposits.submit(user, body)["id"], result["id"])
                        create.assert_not_called()
                    self.assertEqual(db.account_summary(user["id"])["balance_fcfa"], before)
                    with patch.object(admin_api, "require_admin"), patch.object(admin_api, "audit"):
                        ident = int(result["id"].removeprefix("manual-"))
                        manual_deposits.review(object(), ident, "approved")
                        manual_deposits.review(object(), ident, "approved")
                    self.assertEqual(db.account_summary(user["id"])["balance_fcfa"], before + 2500)
                finally:
                    with db.connect() as connection, connection.cursor() as cursor:
                        for table in ("shineray_manual_deposits", "shineray_first_deposits", "shineray_deposit_approvals", "shineray_transactions"):
                            cursor.execute(f"DELETE FROM {table} WHERE user_id=%s", (user["id"],))
                        cursor.execute("DELETE FROM shineray_users WHERE id=%s", (user["id"],))
                        if channel_id:
                            cursor.execute("DELETE FROM shineray_admin_resources WHERE id=%s", (channel_id,))

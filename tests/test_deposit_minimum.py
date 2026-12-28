"""Deposit minimum boundaries without database writes or provider requests."""
import unittest
import uuid
from unittest.mock import MagicMock, patch

import admin_api
import auth_backend
import manual_deposits
import sonarapay_payments
import sonarapay_client
import saspay_payments
from deposit_settlement import settle_approved_deposit
from financial_policy import MIN_DEPOSIT_FCFA


class DepositMinimumTests(unittest.TestCase):
    def test_policy_and_admin_agree(self):
        self.assertEqual(MIN_DEPOSIT_FCFA, 2000)
        self.assertEqual(admin_api.CONFIG["depositMin"], 2000)
        self.assertEqual(admin_api.CONFIG["dashboxDeposit"], 2000)
        self.assertEqual(auth_backend.MIN_ACTIVITY_AMOUNTS["recharge"], 2000)

    def test_manual_boundary(self):
        for amount in (0, 300, 499, 500, 1999, 2000, 2001, 3500, 7000):
            with self.subTest(amount=amount), patch.object(
                    auth_backend, "connect", side_effect=RuntimeError("validated")) as connect:
                body = dict(request_id=str(uuid.uuid4()), channel_id=1,
                            amount_fcfa=amount, phone="90000000")
                if amount < 2000:
                    with self.assertRaisesRegex(ValueError, "2000"):
                        manual_deposits.submit({"id": 1, "phone": "+22890000000"}, body)
                    connect.assert_not_called()
                else:
                    with self.assertRaisesRegex(RuntimeError, "validated"):
                        manual_deposits.submit({"id": 1, "phone": "+22890000000"}, body)

    @patch.dict(sonarapay_client.DEPOSIT_OPERATORS,
                {"orange_bf": sonarapay_client.OPERATORS["orange_bf"]})
    def test_legacy_automatic_boundary(self):
        for amount in (0, 300, 499, 500, 1999, 2000, 2001, 3500, 7000):
            with self.subTest(amount=amount), patch.object(
                    sonarapay_payments.provider, "configured", return_value=True), patch.object(
                    auth_backend, "connect", side_effect=RuntimeError("validated")) as connect:
                body = dict(requestId=str(uuid.uuid4()), operatorId="orange_bf",
                            amount=amount, phone="70000000")
                if amount < 2000:
                    with self.assertRaisesRegex(ValueError, "2000"):
                        sonarapay_payments.prepare({"id": 1, "phone": "+22670000000"}, body)
                    connect.assert_not_called()
                else:
                    with self.assertRaisesRegex(RuntimeError, "validated"):
                        sonarapay_payments.prepare({"id": 1, "phone": "+22670000000"}, body)

    def test_settlement_boundary(self):
        for amount in (0, 300, 499, 500, 1999, 2000, 2001, 3500, 7000):
            with self.subTest(amount=amount), patch.object(
                    auth_backend, "connect", side_effect=RuntimeError("validated")) as connect:
                if amount < 2000:
                    with self.assertRaisesRegex(ValueError, "2000"):
                        settle_approved_deposit(1, amount, "test", approval_method="automatic")
                    connect.assert_not_called()
                else:
                    with self.assertRaisesRegex(RuntimeError, "validated"):
                        settle_approved_deposit(1, amount, "test", approval_method="automatic")

    def test_saspay_boundary_without_provider_calls(self):
        for amount in (300, 499, 500, 1999, 2000, 2001):
            with self.subTest(amount=amount), patch.object(
                    saspay_payments.provider, "configured", return_value=True), patch.object(
                    saspay_payments.provider, "payload_digest", return_value="fixture"), patch.object(
                    auth_backend, "connect", side_effect=RuntimeError("validated")) as connect:
                body = dict(requestId=str(uuid.uuid4()), operatorId="mtn_bj",
                            amount=amount, phone="0190000000", firstName="Test",
                            lastName="Fixture", email="fixture@example.invalid")
                expected = ValueError if amount < 2000 else RuntimeError
                with self.assertRaisesRegex(expected, "2000" if amount < 2000 else "validated"):
                    saspay_payments.prepare({"id": 1, "phone": "+2290190000000"}, body)
                if amount < 2000:
                    connect.assert_not_called()

    @patch("deposit_settlement.MIN_DEPOSIT_FCFA", 2000)
    def test_historical_saspay_order_can_still_settle(self):
        connection = MagicMock()
        cursor = connection.cursor.return_value.__enter__.return_value
        order_id, provider_id = str(uuid.uuid4()), str(uuid.uuid4())
        cursor.fetchone.side_effect = [
            {"id": order_id}, {"id": 1, "referred_by": None}, {"id": 3}, {"prior": True}]
        result = settle_approved_deposit(
            1, 500, "saspay:" + provider_id, approval_method="automatic",
            connection=connection, existing_order_id=order_id)
        self.assertFalse(result["already_approved"])
        self.assertIn("shineray_saspay_orders", cursor.execute.call_args_list[0].args[0])
        self.assertIn("environment='live'", cursor.execute.call_args_list[0].args[0])

    @patch("deposit_settlement.MIN_DEPOSIT_FCFA", 2000)
    def test_unmatched_historical_saspay_order_cannot_bypass_minimum(self):
        connection = MagicMock()
        cursor = connection.cursor.return_value.__enter__.return_value
        cursor.fetchone.return_value = None
        with self.assertRaisesRegex(ValueError, "incohérente"):
            settle_approved_deposit(
                1, 500, "saspay:" + str(uuid.uuid4()), approval_method="automatic",
                connection=connection, existing_order_id=str(uuid.uuid4()))
        self.assertEqual(cursor.execute.call_count, 1)

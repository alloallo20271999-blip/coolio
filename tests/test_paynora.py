"""Paynora transport and settlement tests. Provider traffic is mocked only."""
import hashlib
import io
import json
import os
import secrets
import threading
import unittest
import uuid
from concurrent.futures import ThreadPoolExecutor
from types import SimpleNamespace
from urllib.error import HTTPError
from unittest.mock import patch

import auth_backend as db
import paynora_client as client
import paynora_payments as payments
from financial_policy import WELCOME_BONUS_FCFA

KEY = "sk_live_isolated-fixture"


class FakeResponse:
    def __init__(self, payload, status=200):
        self.payload = payload
        self.status_code = status
        self.ok = 200 <= status < 300

    def json(self):
        return self.payload

    def getcode(self):
        return self.status_code

    def read(self, size=-1):
        return json.dumps(self.payload).encode("utf-8")[:size]

    def __enter__(self):
        return self

    def __exit__(self, *_args):
        return False


class FakeOpener:
    def __init__(self, response=None, error=None):
        self.response = response
        self.error = error
        self.args = None

    def open(self, request, timeout):
        self.args = (request, timeout)
        if self.error:
            raise self.error
        return self.response


class PaynoraTransportTests(unittest.TestCase):
    def test_country_scope_and_network_allowlist_includes_supported_countries(self):
        self.assertEqual(set(client.COUNTRIES), {"+229", "+228", "+226", "+237", "+225", "+221"})
        self.assertEqual(client.COUNTRIES["+229"]["networks"],
                         ("mtn_momo", "moov_money", "celtiis_cash"))
        self.assertEqual(client.COUNTRIES["+225"]["networks"],
                         ("mtn_momo", "moov_money", "orange_money"))
        self.assertEqual(client.COUNTRIES["+221"]["networks"],
                         ("wave", "orange_money", "free_money", "expresso"))
        self.assertEqual(set(client.COUNTRIES["+237"]["networks"]), {"mtn_momo", "orange_money"})
        self.assertEqual({row["id"] for row in client.channels("+229")},
                         {"mtn_momo", "moov_money", "celtiis_cash"})
        self.assertEqual(client.channels("+227"), [])

    def test_transport_uses_bearer_idempotency_timeout_and_no_redirects(self):
        opener = FakeOpener(FakeResponse({"id": "fixture"}))
        with patch.dict(os.environ, {"PAYNORA_SECRET_KEY": KEY}), \
             patch("paynora_client.build_opener", return_value=opener) as build:
            result = client.request("POST", "/payments/create", {"amount": 4000}, "same-order")
        self.assertEqual(result, {"id": "fixture"})
        request, timeout = opener.args
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(request.full_url, "https://paynora.online/api/public/v1/payments/create")
        self.assertEqual(request.get_header("Authorization"), f"Bearer {KEY}")
        self.assertEqual(request.get_header("Idempotency-key"), "same-order")
        self.assertEqual(json.loads(request.data), {"amount": 4000})
        self.assertEqual(timeout, 20)
        self.assertIsInstance(build.call_args.args[0], client.NoRedirects)

    def test_transport_never_returns_provider_body_or_credentials_on_error(self):
        forbidden = HTTPError("https://paynora.online/api/public/v1/payments/verify/api-test",
                              403, "Forbidden", {}, io.BytesIO(
                                  b'{"error":{"message":"private customer data"}}'))
        with patch.dict(os.environ, {"PAYNORA_SECRET_KEY": KEY}), \
             patch("paynora_client.build_opener", return_value=FakeOpener(error=forbidden)):
            with self.assertRaises(client.ProviderError) as caught:
                client.request("GET", "/payments/verify/api-test")
        self.assertEqual(caught.exception.code, "merchant_not_ready")
        self.assertNotIn(KEY, str(caught.exception))
        self.assertNotIn("private customer data", str(caught.exception))
        with patch.dict(os.environ, {"PAYNORA_SECRET_KEY": KEY}), \
             patch("paynora_client.build_opener",
                   return_value=FakeOpener(error=TimeoutError())):
            with self.assertRaises(client.ProviderError) as caught:
                client.request("POST", "/payments/create", {})
        self.assertEqual(caught.exception.code, "network_uncertain")

    def test_unsafe_urls_and_provider_ids_are_rejected(self):
        self.assertEqual(client.safe_checkout_url("https://paynora.online/pay/test"),
                         "https://paynora.online/pay/test")
        for url in ("javascript:alert(1)", "http://paynora.online/x",
                    "https://localhost/x", "https://127.0.0.1/x"):
            with self.subTest(url=url), self.assertRaises(client.ProviderError):
                client.safe_checkout_url(url)
        self.assertTrue(client.valid_provider_id("api-" + "a" * 40))
        self.assertFalse(client.valid_provider_id("https://paynora.online/x"))


@unittest.skipUnless(os.environ.get("RUN_ACCOUNT_INTEGRATION_TESTS") == "1",
                     "Development DB opt-in; all provider traffic is mocked")
class PaynoraIntegrationTests(unittest.TestCase):
    def setUp(self):
        self.users = []
        self.calls = []
        self.remote = {}
        self.mode = "live"
        self.status = "pending"
        self.reference = "PAYNORA-TEST-RECEIPT"
        self.overrides = {}
        self.lock = threading.Lock()
        self.env = patch.dict(os.environ, {"PAYNORA_SECRET_KEY": KEY})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.request_patch = patch.object(client, "request", side_effect=self.provider_call)
        self.mock_request = self.request_patch.start()
        self.addCleanup(self.request_patch.stop)

    def tearDown(self):
        if not self.users:
            return
        with db.connect() as conn, conn.cursor() as cur:
            for table in ("shineray_paynora_orders", "shineray_saspay_orders",
                          "shineray_sonarapay_orders", "shineray_manual_deposits",
                          "shineray_first_deposits", "shineray_deposit_approvals",
                          "shineray_transactions"):
                cur.execute(f"DELETE FROM {table} WHERE user_id=ANY(%s)", (self.users,))
            cur.execute("DELETE FROM shineray_users WHERE id=ANY(%s)", (self.users,))

    def user(self, prefix="+228"):
        local = "".join(str(secrets.randbelow(10)) for _ in range(db.PHONE_LENGTHS[prefix]))
        if prefix == "+229":
            local = "01" + local[-8:]
        _, user, _ = db.register(prefix, local, "isolated-paynora-password")
        self.users.append(user["id"])
        return user

    def body(self, user, network=None):
        prefix = next(prefix for prefix in db.PHONE_LENGTHS if user["phone"].startswith(prefix))
        network = network or client.COUNTRIES[prefix]["networks"][0]
        return {"requestId": str(uuid.uuid4()), "amount": 4000,
                "operatorId": network, "phone": user["phone"]}

    def provider_call(self, method, path, payload=None, idempotency_key=None, **kwargs):
        with self.lock:
            self.calls.append((method, path, payload, idempotency_key))
            if path == "/payments/create":
                ident = "api-" + hashlib.sha1(str(idempotency_key).encode()).hexdigest()
                self.remote.setdefault(ident, {"create": dict(payload), "confirmed": False})
                return {"id": ident, "mode": self.mode, "status": "not_started"}
            ident = path.rsplit("/", 1)[-1]
            remote = self.remote[ident]
            if path.startswith("/payments/confirm/"):
                if remote["confirmed"]:
                    raise AssertionError("A payment confirmation must never be repeated")
                remote["confirmed"] = True
                remote["payer"] = dict(payload)
                return {"id": ident, "status": "success", "next_action": "confirm_on_phone"}
            if method != "GET" or not path.startswith("/payments/verify/"):
                raise AssertionError("Unexpected provider method or endpoint")
            transactions = []
            if self.status == "success":
                transactions = [{"status": "success", "amount": remote["create"]["amount"],
                                 "currency": remote["create"]["currency"],
                                 "reference": self.reference}]
            return {"id": ident, "mode": "live", "status": self.status,
                    "payments": transactions, **self.overrides}

    def due(self, order):
        with db.connect() as conn:
            conn.execute("""UPDATE shineray_paynora_orders SET checked_at=now()-interval '2 minutes',
                lease_until=NULL WHERE id=%s""", (order["id"],))
        return payments.load(order["user_id"], order["id"])

    def balance(self, user):
        return db.account_summary(user["id"])["balance_fcfa"]

    def test_get_before_customer_post_never_creates_or_confirms(self):
        user = self.user()
        body = self.body(user)
        order = payments.prepare(user, body)
        checked = payments.advance(order)
        self.assertEqual(checked["status"], "new")
        self.assertEqual(self.calls, [])
        self.assertIsNone(checked["initiated_at"])
        self.assertIsNone(checked["lease_until"])

    def test_status_snapshot_is_owned_and_never_reaches_provider(self):
        user = self.user()
        other = self.user()
        body = self.body(user)
        order = payments.prepare(user, body)
        responses = []
        handler = SimpleNamespace(
            command="GET",
            path=f"/api/paynora/payments?requestId={body['requestId']}&snapshot=1",
            _json=lambda status, payload: responses.append((status, payload)),
        )
        with patch.object(payments, "advance", side_effect=AssertionError("Snapshot is read-only")):
            self.assertTrue(payments.handle(handler, user, "/api/paynora/payments"))
            self.assertEqual(responses[-1][0], 200)
            self.assertEqual(responses[-1][1]["payment"]["id"], str(order["id"]))
            self.assertTrue(payments.handle(handler, other, "/api/paynora/payments"))
            self.assertEqual(responses[-1][0], 404)
        self.assertEqual(self.calls, [])

    def test_direct_flow_verifies_one_transaction_before_crediting_once(self):
        user = self.user("+237")
        body = self.body(user)
        order = payments.advance(payments.prepare(user, body), initiate=True)
        self.assertEqual(order["status"], "pending")
        self.assertEqual(self.remote[order["provider_id"]]["create"]["currency"], "XAF")
        self.assertEqual(self.remote[order["provider_id"]]["payer"]["phone"],
                         user["phone"].removeprefix("+237"))
        self.assertIsNone(order["credited_at"])
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)
        self.status = "success"
        result = payments.advance(self.due(order))
        self.assertEqual(result["status"], "successful")
        self.assertIsNotNone(result["credited_at"])
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA + 4000)
        replay = payments.advance(payments.prepare(user, body), initiate=True)
        self.assertEqual(replay["status"], "successful")
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA + 4000)
        self.assertEqual(sum(method == "POST" and "/confirm/" in path
                             for method, path, *_ in self.calls), 1)

    def test_all_enabled_countries_use_only_documented_networks(self):
        for prefix in ("+228", "+226", "+237", "+225"):
            with self.subTest(prefix=prefix):
                user = self.user(prefix)
                network = client.COUNTRIES[prefix]["networks"][0]
                order = payments.advance(payments.prepare(user, self.body(user, network)), initiate=True)
                self.assertEqual(order["country"], client.COUNTRIES[prefix]["country"])
                self.assertEqual(order["network"], network)
                self.assertEqual(order["currency"], client.COUNTRIES[prefix]["currency"])
                self.assertEqual(self.remote[order["provider_id"]]["create"]["eligible_countries"],
                                 [order["country"]])

    def test_mismatched_or_multiple_success_receipts_never_credit(self):
        user = self.user()
        order = payments.advance(payments.prepare(user, self.body(user)), initiate=True)
        self.status = "success"
        self.overrides = {"payments": [{"status": "success", "amount": 4001,
            "currency": "XOF", "reference": self.reference}]}
        order = payments.advance(self.due(order))
        self.assertEqual(order["status"], "review")
        self.assertIsNone(order["credited_at"])
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)

    def test_lost_confirmation_response_is_never_posted_twice(self):
        user = self.user()
        body = self.body(user)
        def lost_confirm(method, path, payload=None, idempotency_key=None, **kwargs):
            result = self.provider_call(method, path, payload, idempotency_key)
            if path.startswith("/payments/confirm/"):
                raise client.ProviderError("network_uncertain")
            return result
        self.mock_request.side_effect = lost_confirm
        order = payments.advance(payments.prepare(user, body), initiate=True)
        self.assertEqual(order["status"], "unknown")
        self.assertTrue(order["request_snapshot"]["confirmation_attempted"])
        self.status = "success"
        self.mock_request.side_effect = self.provider_call
        result = payments.advance(self.due(order))
        self.assertEqual(result["status"], "successful")
        self.assertEqual(sum(method == "POST" and "/confirm/" in path
                             for method, path, *_ in self.calls), 1)

    def test_lost_creation_response_reuses_same_body_and_idempotency_key(self):
        user = self.user()
        body = self.body(user)
        def lost_create(method, path, payload=None, idempotency_key=None, **kwargs):
            result = self.provider_call(method, path, payload, idempotency_key)
            if path == "/payments/create":
                raise client.ProviderError("network_uncertain")
            return result
        self.mock_request.side_effect = lost_create
        first = payments.advance(payments.prepare(user, body), initiate=True)
        self.assertEqual(first["status"], "unknown")
        self.assertIsNone(first["provider_id"])
        self.mock_request.side_effect = self.provider_call
        recovered = payments.advance(payments.prepare(user, body), initiate=True)
        self.assertEqual(recovered["status"], "pending")
        creates = [call for call in self.calls if call[1] == "/payments/create"]
        self.assertEqual(len(creates), 2)
        self.assertEqual(creates[0][2:], creates[1][2:])
        self.assertEqual(len(self.remote), 1)
        self.assertEqual(sum("/payments/confirm/" in path for _, path, *_ in self.calls), 1)

    def test_credential_rotation_never_recreates_uncertain_order(self):
        user = self.user()
        body = self.body(user)
        def lost_create(method, path, payload=None, idempotency_key=None, **kwargs):
            result = self.provider_call(method, path, payload, idempotency_key)
            if path == "/payments/create":
                raise client.ProviderError("network_uncertain")
            return result
        self.mock_request.side_effect = lost_create
        order = payments.advance(payments.prepare(user, body), initiate=True)
        count = len(self.calls)
        self.mock_request.side_effect = self.provider_call
        with patch.dict(os.environ, {"PAYNORA_SECRET_KEY": "sk_live_rotated-fixture"}):
            reviewed = payments.advance(order, initiate=True)
        self.assertEqual(reviewed["status"], "review")
        self.assertEqual(len(self.calls), count)

    def test_duplicate_verified_reference_is_never_credited_twice(self):
        user = self.user()
        first_body = self.body(user)
        first = payments.advance(payments.prepare(user, first_body), initiate=True)
        self.status = "success"
        settled = payments.advance(self.due(first))
        self.assertEqual(settled["status"], "successful")
        second_body = self.body(user)
        second = payments.advance(payments.prepare(user, second_body), initiate=True)
        reviewed = payments.advance(self.due(second))
        self.assertEqual(reviewed["status"], "review")
        self.assertIsNone(reviewed["credited_at"])
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA + 4000)

    def test_summary_success_without_a_transaction_is_not_proof(self):
        user = self.user()
        order = payments.advance(payments.prepare(user, self.body(user)), initiate=True)
        self.status = "success"
        self.overrides = {"payments": []}
        result = payments.advance(self.due(order))
        self.assertEqual(result["status"], "unknown")
        self.assertIsNone(result["credited_at"])
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)

    def test_test_key_does_not_confirm_or_credit(self):
        user = self.user()
        with patch.dict(os.environ, {"PAYNORA_SECRET_KEY": "sk_test_fixture"}):
            order = payments.advance(payments.prepare(user, self.body(user)), initiate=True)
        self.assertEqual(order["status"], "failed")
        self.assertIsNone(order["credited_at"])
        self.assertFalse(any("/confirm/" in path for _, path, *_ in self.calls))
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)

    def test_unsupported_countries_and_replayed_payload_changes_are_rejected(self):
        for prefix in ("+229", "+227"):
            user = self.user(prefix)
            with self.assertRaises(db.AuthError) as error:
                payments.prepare(user, {"requestId": str(uuid.uuid4()), "amount": 4000,
                    "operatorId": "mtn_momo", "phone": user["phone"]})
            self.assertEqual(error.exception.status, 403)
        user = self.user()
        body = self.body(user)
        payments.prepare(user, body)
        with self.assertRaises(db.AuthError) as error:
            payments.prepare(user, {**body, "amount": 5000})
        self.assertEqual(error.exception.status, 409)
        self.assertEqual(self.calls, [])

    def test_repeated_submission_is_serialized_to_one_provider_order(self):
        user = self.user()
        body = self.body(user)
        def submit(_):
            return payments.advance(payments.prepare(user, body), initiate=True)
        with ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(submit, range(4)))
        self.assertEqual(len({str(item["id"]) for item in results}), 1)
        self.assertEqual(sum(method == "POST" and path == "/payments/create"
                             for method, path, *_ in self.calls), 1)
        self.assertEqual(sum(method == "POST" and "/confirm/" in path
                             for method, path, *_ in self.calls), 1)


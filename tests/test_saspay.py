"""SasPay tests: mocked transport only; never initiate a real payment."""
import concurrent.futures
import hashlib
import hmac
import http.client
import json
import os
import secrets
import threading
import time
import unittest
import uuid
from unittest.mock import patch
from types import SimpleNamespace

import auth_backend as db
import manual_deposits
import saspay_client as client
import saspay_payments as payments
import saspay_webhooks as webhooks
from financial_policy import MIN_DEPOSIT_FCFA, WELCOME_BONUS_FCFA
from payment_identity import technical_customer

COUNTRY_IDS = {"BJ": str(uuid.uuid4()), "CI": str(uuid.uuid4())}
CATALOG = {code: {**value, "provider": "saspay", "countryUuid": COUNTRY_IDS[code[-2:].upper()],
                 "networkUuid": str(uuid.uuid4()), "requiresOtp": code == "orange_ci",
                 "otpInstructions": "Instructions temporaires de test"}
           for code, value in client.OPERATORS.items()}


class SasPayTransportTests(unittest.TestCase):
    def test_technical_customer_is_stable_distinct_and_not_a_personal_email(self):
        first = technical_customer(123)
        self.assertEqual(first, technical_customer(123))
        self.assertNotEqual(first, technical_customer(124))
        self.assertEqual(first["first_name"], "Client")
        self.assertRegex(first["last_name"], r"^Compte[0-9a-f]{12}$")
        self.assertRegex(first["email"], r"^payment-client-[0-9a-f]{24}@ebike\.hair$")

    def test_webhook_signature_covers_raw_bytes_timestamp_and_uses_freshness(self):
        raw=b'{"event": "webhook.test", "data": {}}'
        now=int(time.time())
        stamp=str(now)
        secret="isolated-webhook-fixture"
        signature=hmac.new(secret.encode(),stamp.encode()+b"."+raw,hashlib.sha256).hexdigest()
        self.assertTrue(webhooks.valid_signature(raw,signature,stamp,secret,now))
        for body,sig,timestamp,key in (
            (raw+b" ",signature,stamp,secret), (raw,"0"*64,stamp,secret),
            (raw,signature,str(now-301),secret), (raw,signature,str(now+301),secret),
            (raw,signature,"not-a-time",secret),(raw,signature,stamp,""),
        ):
            self.assertFalse(webhooks.valid_signature(body,sig,timestamp,key,now))

    def test_networks_explicitly_exclude_wave_celtiis_and_other_countries(self):
        self.assertEqual(set(client.OPERATORS), {"mtn_bj", "moov_bj", "mtn_ci", "moov_ci", "orange_ci"})
        self.assertEqual(client.COUNTRIES, {"+229": "BJ", "+225": "CI"})

    def test_safe_checkout_rejects_non_https_and_local_destinations(self):
        self.assertIsNone(client.safe_checkout_url(""))
        self.assertEqual(client.safe_checkout_url("https://pay.saspay.me/checkout/test"), "https://pay.saspay.me/checkout/test")
        for value in ("javascript:alert(1)", "http://pay.example/a", "https://localhost/a", "https://127.0.0.1/a", "https://user:password@pay.example/a"):
            with self.subTest(value=value), self.assertRaises(client.ProviderError):
                client.safe_checkout_url(value)

    def test_live_and_sandbox_are_separate_and_payload_digests_are_keyed(self):
        with patch.dict(os.environ, {"SASPAY_API_KEY": "sk_test_isolated-fixture"}):
            self.assertEqual(client.environment(), "sandbox")
            first = client.payload_digest({"otp": "123456"})
        with patch.dict(os.environ, {"SASPAY_API_KEY": "sk_live_isolated-fixture"}):
            self.assertEqual(client.environment(), "live")
            self.assertNotEqual(first, client.payload_digest({"otp": "123456"}))

    def test_post_contains_real_customer_and_stable_idempotency_key(self):
        order = {"id": uuid.uuid4(), "amount_fcfa": 5000, "country": "CI", "network": "orange_ci",
                 "first_name": "Test", "last_name": "Payer", "email": "test@example.test", "payer_phone": "+2250700000000"}
        with patch.object(client, "request", return_value={}) as request:
            client.create(order, "654321")
            first = request.call_args
            client.create(order, "654321")
            self.assertEqual(first, request.call_args)
            method, path, payload, key = first.args
            self.assertEqual((method, path), ("POST", "/payments/softpay/"))
            self.assertEqual(payload["customer"]["email"], order["email"])
            self.assertEqual(payload["amount"], "5000.00")
            self.assertEqual(payload["otp"], "654321")
            self.assertIn(str(order["id"]), key)
            self.assertNotIn("return_url", payload)  # Not in current OpenAPI softpay schema.


@unittest.skipUnless(os.environ.get("RUN_ACCOUNT_INTEGRATION_TESTS") == "1", "Development DB opt-in")
class SasPayIntegrationTests(unittest.TestCase):
    def setUp(self):
        self.users, self.channels, self.receipts, self.calls = [], [], {}, []
        self.mode = "PENDING"
        self.created = {}
        self.lock = threading.Lock()
        secret = patch.dict(os.environ, {"SASPAY_API_KEY": "sk_live_isolated-fixture"})
        secret.start(); self.addCleanup(secret.stop)
        for target, value in (
            ("catalog", CATALOG),
        ):
            mock = patch.object(client, target, return_value=value)
            mock.start(); self.addCleanup(mock.stop)
        self.provider_create = client.create
        self.create_patch = patch.object(client, "create", side_effect=self.create)
        self.create_mock = self.create_patch.start(); self.addCleanup(self.create_patch.stop)
        verify = patch.object(client, "verify", side_effect=lambda ident, **kwargs: self.receipts[str(ident)])
        verify.start(); self.addCleanup(verify.stop)
        find = patch.object(client, "find_payment", side_effect=lambda row: self.created.get(str(row["id"])))
        self.find_mock = find.start(); self.addCleanup(find.stop)
        # Any accidental transport use must fail before it reaches the network.
        transport = patch.object(client, "request", side_effect=AssertionError("No real provider request allowed"))
        transport.start(); self.addCleanup(transport.stop)

    def tearDown(self):
        with db.connect() as conn, conn.cursor() as cur:
            for table in ("shineray_saspay_orders", "shineray_manual_deposits", "shineray_sonarapay_orders",
                          "shineray_first_deposits", "shineray_deposit_approvals", "shineray_transactions"):
                cur.execute(f"DELETE FROM {table} WHERE user_id=ANY(%s)", (self.users,))
            cur.execute("DELETE FROM shineray_users WHERE id=ANY(%s)", (self.users,))
            if self.channels:
                cur.execute("DELETE FROM shineray_admin_resources WHERE id=ANY(%s)", (self.channels,))

    def user(self, prefix="+229"):
        local = "".join(str(secrets.randbelow(10)) for _ in range(db.PHONE_LENGTHS[prefix]))
        if prefix == "+229":
            local = "01" + local[-8:]
        _, user, _ = db.register(prefix, local, "isolated-saspay-password")
        self.users.append(user["id"])
        return user

    def body(self, user, network=None):
        country = "BJ" if user["phone"].startswith("+229") else "CI"
        body = {"requestId": str(uuid.uuid4()), "amount": 5000, "operatorId": network or "mtn_" + country.lower(),
                "phone": user["phone"], "firstName": "Test", "lastName": "Payer", "email": "payer@example.test"}
        if network == "orange_ci":
            body["otp"] = "654321"
        return body

    def create(self, order, otp=None):
        reference = str(uuid.uuid4())
        with self.lock:
            self.calls.append(str(order["id"]))
            self.created[str(order["id"])] = reference
        self.receipts[reference] = {"id": reference, "description": "EBIKE:" + str(order["id"]),
            "requested_amount": str(order["amount_fcfa"]) + ".00", "currency": "XOF",
            "transaction_type": "PAIEMENT", "flow_direction": "INBOUND",
            "network": str(order["network_uuid"]), "country": str(order["country_uuid"]), "status": self.mode,
            "debited_amount": "5125.00", "net_amount": "5000.00", "client_fee": "125.00"}
        return {"id": reference, "status": self.mode, "checkout_url": ""}

    def due(self, order):
        with db.connect() as conn:
            conn.execute("UPDATE shineray_saspay_orders SET checked_at=now()-interval '2 minutes',lease_until=NULL WHERE id=%s", (order["id"],))
        return payments.load(order["user_id"], order["id"])

    def balance(self, user):
        return db.account_summary(user["id"])["balance_fcfa"]

    def test_tracking_before_initial_post_does_not_claim_initiation_lease(self):
        user=self.user()
        order=payments.prepare(user,{**self.body(user),"amount":MIN_DEPOSIT_FCFA})
        result=payments.advance(order)
        self.assertEqual(result["id"],order["id"])
        persisted=payments.load(user["id"],order["id"])
        self.assertIsNone(persisted["initiated_at"])
        self.assertIsNone(persisted["lease_until"])
        self.assertIsNone(persisted["checked_at"])
        self.assertEqual(len(self.calls),0)

    def test_snapshot_is_owned_and_does_not_call_provider_or_reconcile(self):
        user=self.user()
        other=self.user()
        body={**self.body(user),"amount":MIN_DEPOSIT_FCFA}
        order=payments.prepare(user,body)
        responses=[]
        handler=SimpleNamespace(command="GET",
            path="/api/saspay/payments?requestId="+body["requestId"]+"&snapshot=1",
            _json=lambda status,payload:responses.append((status,payload)))
        with patch.object(payments,"advance",side_effect=AssertionError("Snapshot must not reconcile")):
            payments.handle(handler,user,"/api/saspay/payments")
            self.assertEqual(responses[-1][0],200)
            self.assertEqual(responses[-1][1]["payment"]["id"],str(order["id"]))
            payments.handle(handler,other,"/api/saspay/payments")
            self.assertEqual(responses[-1][0],404)
        self.assertEqual(len(self.calls),0)
        self.assertEqual(self.balance(user),WELCOME_BONUS_FCFA)

    def test_five_operators_verify_then_credit_only_once(self):
        self.mode = "SUCCESS"
        for network in CATALOG:
            with self.subTest(network=network):
                user = self.user("+229" if network.endswith("_bj") else "+225")
                body = self.body(user, network)
                order = payments.prepare(user, body)
                self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)
                order = payments.advance(order, initiate=True, otp=body.get("otp"))
                self.assertEqual(order["status"], "successful")
                self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA + 5000)
                payments.advance(payments.prepare(user, body), initiate=True)
                self.assertEqual(self.calls.count(str(order["id"])), 1)
                self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA + 5000)
                self.assertEqual(sum(row["kind"] == "recharge" for row in db.get_activity(user["id"])), 1)

    def test_pending_failed_and_terminal_states_never_credit(self):
        user = self.user()
        order = payments.advance(payments.prepare(user, self.body(user)), initiate=True)
        self.assertEqual(order["status"], "pending")
        history = db.get_activity(user["id"])
        self.assertEqual(history[0]["status"], "pending")
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)
        self.receipts[str(order["provider_id"])]["status"] = "FAILED"
        order = payments.advance(self.due(order))
        self.assertEqual(order["status"], "failed")
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)
        self.assertEqual(db.get_activity(user["id"])[0]["status"], "failed")

    def test_lost_initial_response_is_recovered_read_only(self):
        self.mode = "SUCCESS"
        user = self.user()
        body = self.body(user)
        def lost(order, otp=None):
            self.create(order, otp)
            raise client.ProviderError("unavailable")
        self.create_mock.side_effect = lost
        order = payments.advance(payments.prepare(user, body), initiate=True)
        self.assertEqual(order["status"], "unknown")
        self.assertIsNone(order["provider_id"])
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)
        order = payments.advance(self.due(order))
        self.assertEqual(order["status"], "successful")
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA + 5000)
        self.assertEqual(len(self.calls), 1)

    def test_absence_from_recovery_is_not_a_failure_and_never_reposts(self):
        user = self.user()
        self.create_mock.side_effect = client.ProviderError()
        order = payments.advance(payments.prepare(user, self.body(user)), initiate=True)
        self.find_mock.side_effect = None
        self.find_mock.return_value = None
        recovered = payments.advance(self.due(order))
        self.assertEqual(recovered["status"], "unknown")
        self.assertEqual(self.create_mock.call_count, 1)
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)

    def test_concurrent_submission_creates_one_payment(self):
        user = self.user()
        body = self.body(user)
        def submit(_):
            return payments.advance(payments.prepare(user, body), initiate=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as executor:
            results = list(executor.map(submit, range(8)))
        self.assertEqual(len({str(row["id"]) for row in results}), 1)
        self.assertEqual(len(self.calls), 1)
        with self.assertRaises(db.AuthError) as error:
            payments.prepare(user, {**body, "amount": 6000})
        self.assertEqual(error.exception.status, 409)

    def test_invalid_receipt_stays_in_review_without_credit(self):
        user = self.user()
        order = payments.advance(payments.prepare(user, self.body(user)), initiate=True)
        receipt = self.receipts[str(order["provider_id"])]
        for field, value in (("requested_amount", "6000"), ("currency", "XAF"), ("network", str(uuid.uuid4())),
                             ("country", str(uuid.uuid4())), ("description", "some other order"), ("flow_direction", "OUTBOUND")):
            invalid = {**receipt, field: value, "status": "SUCCESS"}
            self.assertFalse(payments._matches(order, invalid))
        receipt.update(status="SUCCESS", requested_amount="6000")
        order = payments.advance(self.due(order))
        self.assertEqual(order["status"], "review")
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)

    def test_sandbox_success_cannot_credit_real_ledger(self):
        self.mode = "SUCCESS"
        user = self.user()
        with patch.dict(os.environ, {"SASPAY_API_KEY": "sk_test_isolated-fixture"}):
            order = payments.advance(payments.prepare(user, self.body(user)), initiate=True)
        self.assertEqual(order["status"], "test_successful")
        self.assertIsNone(order["credited_at"])
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)

    def test_authorship_country_validation_and_sensitive_data(self):
        user = self.user()
        body = self.body(user)
        for changes in ({"operatorId": "wave_ci"}, {"operatorId": "mtn_ci"}, {"amount": 499},
                        {"phone": "019012345"}):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                payments.prepare(user, {**body, **changes})
        for prefix in ("+228", "+226", "+237", "+227"):
            with self.assertRaises(db.AuthError):
                payments.prepare(self.user(prefix), body)
        order = payments.prepare(user, body)
        with self.assertRaises(db.AuthError) as error:
            payments.load(self.user()["id"], order["id"])
        self.assertEqual(error.exception.status, 404)
        exposed = json.dumps(payments.public(order), default=str)
        for field in ("firstName", "lastName", "email", "request_digest", "key_fingerprint"):
            self.assertNotIn(field, exposed)

    def test_phone_only_payment_generates_server_owned_identity(self):
        user = self.user()
        body = self.body(user)
        for key in ("firstName", "lastName", "email"):
            body.pop(key)
        body["amount"] = 2000
        order = payments.prepare(user, body)
        customer = technical_customer(user["id"])
        for key, value in customer.items():
            self.assertEqual(order[key], value)
        advanced = payments.advance(order, initiate=True)
        self.assertEqual(advanced["status"], "pending")
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)
        self.assertEqual(len(self.calls), 1)
        with patch.object(client, "request", return_value={}) as outgoing:
            self.provider_create(order)
            sent = outgoing.call_args.args[2]["customer"]
        self.assertEqual(sent, {**customer, "phone": user["phone"]})
        # Retired client inputs neither leak into the provider request nor
        # change the server-owned identity on a repeat submission.
        repeated = payments.prepare(user, {**body, "firstName": "", "lastName": "Changed", "email": "invalid"})
        self.assertEqual(repeated["id"], order["id"])
        self.assertEqual(len(self.calls), 1)
        with self.assertRaises(db.AuthError) as error:
            payments.prepare(user, {**body, "amount": 6000})
        self.assertEqual(error.exception.status, 409)

    def test_legacy_identity_is_frozen_and_recoverable_without_retired_fields(self):
        user = self.user()
        body = self.body(user)
        order = payments.prepare(user, body)
        old = {"first_name": "Legacy", "last_name": "Fixture", "email": "legacy@example.test"}
        digest = payments._request_digest(body["amount"], body["operatorId"], user["phone"], old, None)
        with db.connect() as conn:
            conn.execute("""UPDATE shineray_saspay_orders SET first_name=%s,last_name=%s,email=%s,
                            request_digest=%s WHERE id=%s""",
                         (old["first_name"], old["last_name"], old["email"], digest, order["id"]))
        for key in ("firstName", "lastName", "email"):
            body.pop(key)
        repeated = payments.prepare(user, body)
        self.assertEqual(repeated["id"], order["id"])
        for key, value in old.items():
            self.assertEqual(repeated[key], value)
        self.assertEqual(len(self.calls), 0)

    def test_orange_pre_payment_otp_is_required_but_never_stored(self):
        user = self.user("+225")
        body = self.body(user, "orange_ci")
        without_otp = {k: v for k, v in body.items() if k != "otp"}
        with self.assertRaises(ValueError):
            payments.prepare(user, without_otp)
        order = payments.prepare(user, body)
        self.assertNotIn("654321", json.dumps(order, default=str))
        order = payments.advance(order, initiate=True, otp=body["otp"])
        self.assertEqual(self.create_mock.call_args.kwargs, {})
        self.assertEqual(self.create_mock.call_args.args[1], body["otp"])

    def test_wave_manual_allowed_but_other_manual_channels_rejected(self):
        user = self.user("+225")
        with db.connect() as conn, conn.cursor() as cur:
            for name in ("Wave", "MTN"):
                cur.execute("""INSERT INTO shineray_admin_resources(kind,value) VALUES ('channel',%s::jsonb) RETURNING id""",
                    (json.dumps({"countryCode": "+225", "operatorName": name, "isActive": True,
                                 "receiverName": "TEST", "receiverNumber": "1234567"}),))
                self.channels.append(cur.fetchone()["id"])
        body = {"request_id": str(uuid.uuid4()), "channel_id": self.channels[0],
                "phone": user["phone"][4:], "amount_fcfa": MIN_DEPOSIT_FCFA}
        result = manual_deposits.submit(user, body)
        self.assertEqual(result["status"], "pending")
        with self.assertRaises(ValueError):
            manual_deposits.submit(user, {**body, "request_id": str(uuid.uuid4()), "channel_id": self.channels[1]})
        self.assertEqual(self.balance(user), WELCOME_BONUS_FCFA)

    def webhook_server(self):
        from http.server import ThreadingHTTPServer
        from server import Handler
        secret="isolated-webhook-signature-fixture"
        setting=patch.dict(os.environ,{"SASPAY_WEBHOOK_SECRET":secret})
        setting.start();self.addCleanup(setting.stop)
        server=ThreadingHTTPServer(("127.0.0.1",0),Handler)
        thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        self.addCleanup(server.server_close);self.addCleanup(server.shutdown)
        def send(event="webhook.test",ident=None,**options):
            raw=json.dumps({"event":event,"data":{"id":ident,"status":"SUCCESS","amount":"999999"}}).encode()
            stamp=str(int(time.time())+options.get("age",0))
            signature=hmac.new(secret.encode(),stamp.encode()+b"."+raw,hashlib.sha256).hexdigest()
            connection=http.client.HTTPConnection("127.0.0.1",server.server_port,timeout=15)
            connection.request(options.get("method","POST"),"/api/saspay/webhook",raw,
                {"Content-Type":"application/json","X-Webhook-Timestamp":stamp,
                 "X-Webhook-Event":event,"X-Webhook-Signature":"0"*64 if options.get("forged") else signature})
            response=connection.getresponse()
            result=response.status,json.loads(response.read())
            connection.close()
            return result
        return send

    def test_webhook_http_credits_500_only_after_api_confirmation_and_once(self):
        user=self.user()
        order=payments.advance(payments.prepare(user,{**self.body(user),"amount":500}),initiate=True)
        send=self.webhook_server()
        self.assertEqual(send(method="GET")[0],405)
        self.assertEqual(send()[0],200)
        ident=str(order["provider_id"])
        self.assertEqual(send("transaction.success",ident,forged=True)[0],403)
        self.assertEqual(send("transaction.success",ident,age=-301)[0],403)
        self.assertEqual(send("transaction.success",ident)[0],503)  # API still says PENDING.
        self.assertEqual(self.balance(user),WELCOME_BONUS_FCFA)
        self.receipts[ident]["status"]="SUCCESS"
        self.assertEqual(send("transaction.success",ident)[0],200)
        self.assertEqual(send("transaction.success",ident)[0],200)
        self.assertEqual(self.balance(user),WELCOME_BONUS_FCFA+500)
        row=payments.load(user["id"],order["id"])
        self.assertIsNotNone(row["webhook_received_at"])
        self.assertEqual(row["webhook_event"],"transaction.success")
        self.assertEqual(len(self.calls),1)
        self.assertEqual(sum(r["kind"]=="recharge" for r in db.get_activity(user["id"])),1)

    def test_webhook_recovers_lost_create_reference_without_new_charge(self):
        user=self.user()
        def lost(order,otp=None):
            self.create(order,otp)
            raise client.ProviderError()
        self.create_mock.side_effect=lost
        order=payments.advance(payments.prepare(user,{**self.body(user),"amount":500}),initiate=True)
        self.assertIsNone(order["provider_id"])
        ident=self.created[str(order["id"])]
        self.receipts[ident]["status"]="SUCCESS"
        self.receipts[ident]["requested_amount"]="501.00"
        send=self.webhook_server()
        self.assertEqual(send("transaction.success",ident)[0],503)
        self.assertEqual(self.balance(user),WELCOME_BONUS_FCFA)
        self.receipts[ident]["requested_amount"]="500.00"
        self.assertEqual(send("transaction.success",ident)[0],200)
        self.assertEqual(self.balance(user),WELCOME_BONUS_FCFA+500)
        self.assertEqual(len(self.calls),1)

    def test_concurrent_webhook_and_poll_credit_500_once(self):
        user=self.user()
        order=payments.advance(payments.prepare(user,{**self.body(user),"amount":500}),initiate=True)
        self.receipts[str(order["provider_id"])]["status"]="SUCCESS"
        order=self.due(order)
        def check(number):
            if number%2:
                return payments.reconcile_notification(str(order["provider_id"]),"transaction.success")
            return payments.advance(order)
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as executor:
            list(executor.map(check,range(8)))
        self.assertEqual(self.balance(user),WELCOME_BONUS_FCFA+500)
        self.assertEqual(len(self.calls),1)

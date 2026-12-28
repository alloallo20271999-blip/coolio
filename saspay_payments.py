"""Authenticated, idempotent SasPay deposits; verification is always server-side."""
import json
import re
import threading
import uuid
from decimal import Decimal, InvalidOperation

import auth_backend as db
import saspay_client as provider
from deposit_settlement import settle_approved_deposit
from financial_policy import MIN_DEPOSIT_FCFA
from payment_identity import technical_customer

FINAL = {"successful", "failed", "test_successful"}


def identifier(value):
    try:
        return str(uuid.UUID(str(value)))
    except (ValueError, TypeError, AttributeError):
        raise ValueError("Référence de paiement invalide.") from None


ISO_TO_PREFIX = {iso: prefix for prefix, iso in provider.COUNTRIES.items()}


def public(row):
    country = row["country"]
    return {"id": str(row["id"]), "requestId": str(row["request_id"]), "provider": "saspay",
        "amount_fcfa": row["amount_fcfa"], "currency": provider.CURRENCIES.get(country, "XOF"),
        "countryCode": ISO_TO_PREFIX.get(country, "+229"),
        "operator": provider.OPERATORS[row["network"]], "phone": row["payer_phone"],
        "status": row["status"], "credited": row["credited_at"] is not None,
        "reference": str(row["provider_id"]) if row["provider_id"] else None,
        "checkoutUrl": row["checkout_url"], "errorCode": row["error_code"],
        "environment": row["environment"], "created_at": row["created_at"].isoformat(),
        "debitedAmount": row["receipt"].get("debited_amount"),
        "clientFee": row["receipt"].get("client_fee")}


def load(user_id, ident=None, request_id=None):
    field, value = ("id", ident) if ident is not None else ("request_id", request_id)
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute(f"SELECT * FROM shineray_saspay_orders WHERE user_id=%s AND {field}=%s",
                    (user_id, identifier(value)))
        row = cur.fetchone()
    if not row:
        raise db.AuthError(404, "Paiement introuvable.")
    return row


def _request_digest(amount, network, phone, customer, otp):
    # Only a keyed digest of the OTP affects idempotency. Never persist the OTP.
    return provider.payload_digest({"amount": amount, "network": network, "phone": phone,
        "first": customer["first_name"], "last": customer["last_name"],
        "email": customer["email"], "otp": otp})


def _repeat(previous, amount, network, phone, otp):
    # Freeze historical payer details, including requests made before aliases.
    digest = _request_digest(amount, network, phone, previous, otp)
    if previous["request_digest"] != digest:
        raise db.AuthError(409, "Cette demande existe déjà. Consultez son suivi sans modifier ni relancer le paiement.")
    return previous


def prepare(user, body):
    prefix = next((p for p in provider.COUNTRIES if user["phone"].startswith(p)), None)
    if not prefix:
        raise db.AuthError(403, "Le paiement automatique n’est pas disponible pour ce pays.")
    if not provider.configured():
        raise db.AuthError(503, "Le paiement automatique n’est pas configuré.")
    if not isinstance(body, dict) or set(body) - {"requestId", "amount", "operatorId", "phone", "firstName", "lastName", "email", "otp"}:
        raise ValueError("Champs de paiement invalides.")
    ident = identifier(body.get("requestId"))
    amount = body.get("amount")
    if type(amount) is not int or not MIN_DEPOSIT_FCFA <= amount <= db.MAX_ACTIVITY_AMOUNT:
        raise ValueError(f"Le dépôt minimum est de {MIN_DEPOSIT_FCFA} FCFA.")
    network = body.get("operatorId")
    if not provider.new_network_allowed(prefix, network):
        raise ValueError("Opérateur indisponible pour le pays de votre compte.")
    phone = db.normalize_phone(prefix, body.get("phone"))
    if prefix == "+229" and not re.fullmatch(r"\+22901\d{8}", phone):
        raise ValueError("Le numéro béninois doit commencer par 01 et contenir 10 chiffres.")
    # Server-owned aliases: old cached clients may still send the retired fields,
    # but cannot choose or override the technical customer for a new order.
    customer = technical_customer(user["id"])
    first, last, email = (customer[key] for key in ("first_name", "last_name", "email"))
    otp = body.get("otp") or None
    if otp is not None and (not isinstance(otp, str) or not re.fullmatch(r"\d{4,12}", otp)):
        raise ValueError("Code temporaire invalide. Ne saisissez jamais votre code PIN.")
    digest = _request_digest(amount, network, phone, customer, otp)
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("SELECT * FROM shineray_saspay_orders WHERE user_id=%s AND request_id=%s", (user["id"], ident))
        previous = cur.fetchone()
        if previous:
            return _repeat(previous, amount, network, phone, otp)
    import payment_routing
    if not payment_routing.network_routed_to(prefix, "saspay", network):
        raise ValueError("Cet opérateur n’est pas routé sur ce canal actuellement. Actualisez la page Dépôt.")
    channel = provider.catalog().get(network)
    if not channel:
        raise ValueError("Cet opérateur est temporairement indisponible.")
    if channel["requiresOtp"] and not otp:
        raise ValueError("Cet opérateur exige un code temporaire avant le paiement. Suivez ses instructions, sans saisir votre PIN.")
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("SELECT id FROM shineray_users WHERE id=%s FOR NO KEY UPDATE", (user["id"],))
        cur.execute("SELECT * FROM shineray_saspay_orders WHERE user_id=%s AND request_id=%s", (user["id"], ident))
        previous = cur.fetchone()
        if previous:
            return _repeat(previous, amount, network, phone, otp)
        cur.execute("SELECT count(*) AS n FROM shineray_saspay_orders WHERE user_id=%s AND created_at>now()-interval '1 hour'", (user["id"],))
        if cur.fetchone()["n"] >= 10:
            raise db.AuthError(429, "Trop de demandes. Réessayez plus tard.")
        cur.execute("""INSERT INTO shineray_saspay_orders
            (id,user_id,request_id,amount_fcfa,country,network,country_uuid,network_uuid,
             payer_phone,first_name,last_name,email,request_digest,key_fingerprint,environment)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING *""",
            (str(uuid.uuid4()), user["id"], ident, amount, provider.COUNTRIES[prefix], network,
             channel["countryUuid"], channel["networkUuid"], phone, first, last, email, digest,
             provider.fingerprint(), provider.environment()))
        return cur.fetchone()


def _update(ident, **values):
    allowed = {"status", "error_code", "provider_id", "checkout_url"}
    if set(values) - allowed:
        raise ValueError("Invalid internal update")
    with db.connect() as conn, conn.cursor() as cur:
        assignments = ",".join(f"{key}=%s" for key in values)
        cur.execute(f"""UPDATE shineray_saspay_orders SET {assignments},lease_until=NULL WHERE id=%s
                       AND credited_at IS NULL AND status NOT IN ('successful','failed','test_successful')""",
                    (*values.values(), ident))


def _matches(row, receipt):
    try:
        expected_currency = provider.CURRENCIES.get(row["country"], "XOF")
        return (identifier(receipt.get("id")) == str(row["provider_id"])
            and receipt.get("description") == "EBIKE:" + str(row["id"])
            and receipt.get("transaction_type") == "PAIEMENT" and receipt.get("flow_direction") == "INBOUND"
            and receipt.get("currency") == expected_currency
            and Decimal(str(receipt.get("requested_amount"))) == Decimal(row["amount_fcfa"])
            and str(receipt.get("country")) == str(row["country_uuid"])
            and str(receipt.get("network")) == str(row["network_uuid"]))
    except (ValueError, InvalidOperation):
        return False


def _apply_receipt(order, receipt):
    if not isinstance(receipt, dict) or not _matches(order, receipt):
        _update(order["id"], status="review", error_code="receipt_mismatch")
        return
    status = receipt.get("status")
    if status not in {"SUCCESS", "PENDING", "FAILED", "CANCELLED"}:
        _update(order["id"], status="review", error_code="verification")
        return
    safe = {key: receipt.get(key) for key in ("id", "reference", "requested_amount", "currency",
        "status", "network", "country", "debited_amount", "net_amount", "client_fee", "fee_charge_mode")}
    with db.connect() as conn, conn.cursor() as cur:
        # Same user→order lock order as declaration and settlement.
        cur.execute("SELECT id FROM shineray_users WHERE id=%s FOR NO KEY UPDATE", (order["user_id"],))
        cur.execute("SELECT * FROM shineray_saspay_orders WHERE id=%s FOR UPDATE", (order["id"],))
        current = cur.fetchone()
        if not current or current["status"] in FINAL:
            return
        target = "pending"
        credited = False
        if status == "SUCCESS":
            target = "test_successful" if current["environment"] == "sandbox" else "successful"
            if target == "successful":
                settle_approved_deposit(current["user_id"], current["amount_fcfa"],
                    "saspay:" + str(current["provider_id"]), approval_method="automatic", connection=conn,
                    existing_order_id=current["id"],
                    receipt_details={"provider": "saspay", "channel": provider.OPERATORS[current["network"]]["operatorName"],
                                     "payer_number": current["payer_phone"]})
                credited = True
        elif status in {"FAILED", "CANCELLED"}:
            target = "failed"
        cur.execute("""UPDATE shineray_saspay_orders SET status=%s,receipt=%s::jsonb,error_code=NULL,
                       lease_until=NULL,credited_at=CASE WHEN %s THEN now() ELSE credited_at END WHERE id=%s""",
                    (target, json.dumps(safe), credited, order["id"]))


def advance(order, *, initiate=False, otp=None):
    if order["status"] in FINAL:
        return order
    if provider.fingerprint() != order["key_fingerprint"] or provider.environment() != order["environment"]:
        _update(order["id"], status="review", error_code="credentials_changed")
        return load(order["user_id"], order["id"])
    if not initiate and not order["initiated_at"]:
        # An early tracking GET must not acquire the lease needed by the initial POST.
        return order
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("SELECT * FROM shineray_saspay_orders WHERE id=%s FOR UPDATE", (order["id"],))
        current = cur.fetchone()
        if not current:
            raise db.AuthError(404, "Paiement introuvable.")
        creating = initiate and current["initiated_at"] is None and not current["provider_id"]
        cur.execute("""UPDATE shineray_saspay_orders SET lease_until=now()+interval '90 seconds',checked_at=now(),
            initiated_at=CASE WHEN %s AND initiated_at IS NULL THEN now() ELSE initiated_at END
            WHERE id=%s AND status NOT IN ('successful','failed','test_successful')
              AND (lease_until IS NULL OR lease_until<now())
              AND (%s OR checked_at IS NULL OR checked_at<now()-interval '15 seconds')
            RETURNING *""", (initiate, order["id"], initiate and order["initiated_at"] is None))
        claimed = cur.fetchone()
    if not claimed:
        return load(order["user_id"], order["id"])
    try:
        if creating:
            created = provider.create(claimed, otp)
            if not isinstance(created, dict):
                raise provider.ProviderError("invalid_response")
            provider_id = identifier(created.get("id"))
            checkout = provider.safe_checkout_url(created.get("checkout_url"))
            # Keep the lease while verifying the newly created receipt.
            with db.connect() as conn, conn.cursor() as cur:
                cur.execute("""UPDATE shineray_saspay_orders SET provider_id=%s,checkout_url=%s,
                               status='pending',error_code=NULL WHERE id=%s
                               AND status NOT IN ('successful','failed','test_successful')""",
                            (provider_id, checkout, order["id"]))
            claimed = load(order["user_id"], order["id"])
        elif not claimed["provider_id"]:
            if not claimed["initiated_at"]:
                _update(order["id"], error_code=None)
                return load(order["user_id"], order["id"])
            found = provider.find_payment(claimed)
            if not found:
                _update(order["id"], status="unknown", error_code="recovering")
                return load(order["user_id"], order["id"])
            with db.connect() as conn, conn.cursor() as cur:
                cur.execute("UPDATE shineray_saspay_orders SET provider_id=%s WHERE id=%s", (found, order["id"]))
            claimed = load(order["user_id"], order["id"])
        _apply_receipt(claimed, provider.verify(claimed["provider_id"]))
    except provider.ProviderError as error:
        _update(order["id"], status="failed" if creating and error.definitive else "unknown",
                error_code=error.code)
    except Exception:
        # Includes lost POST responses and settlement errors. Never infer failure.
        _update(order["id"], status="unknown", error_code="verification")
    return load(order["user_id"], order["id"])


def handle(handler, user, route):
    base = "/api/saspay/payments"
    if not route.startswith(base):
        return False
    try:
        if route == base and handler.command == "POST":
            body = handler._read_json()
            if body is None:
                return True
            result = advance(prepare(user, body), initiate=True, otp=body.get("otp"))
        elif route == base and handler.command == "GET":
            from urllib.parse import parse_qs, urlsplit
            query = parse_qs(urlsplit(handler.path).query)
            request_id = query.get("requestId", [None])[0]
            result = load(user["id"], request_id=request_id)
            if query.get("snapshot") != ["1"]:
                result = advance(result)
        elif route.startswith(base + "/") and handler.command == "GET":
            result = advance(load(user["id"], ident=route.removeprefix(base + "/")))
        else:
            raise db.AuthError(405, "Méthode non autorisée.")
        handler._json(200, {"payment": public(result)})
    except db.AuthError as error:
        handler._json(error.status, {"error": error.message})
    except ValueError as error:
        handler._json(400, {"error": str(error)})
    except Exception:
        handler._json(503, {"error": "Suivi temporairement indisponible. Conservez cette demande sans lancer un autre paiement."})
    return True


def reconcile_notification(provider_id, event):
    """A signed notification is only a trigger: credit requires an API receipt."""
    provider_id = identifier(provider_id)
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("SELECT * FROM shineray_saspay_orders WHERE provider_id=%s", (provider_id,))
        order = cur.fetchone()
    if order and order["status"] in FINAL:
        with db.connect() as conn:
            conn.execute("""UPDATE shineray_saspay_orders SET webhook_received_at=now(),webhook_event=%s
                            WHERE id=%s""", (event,order["id"]))
        return True
    receipt = provider.verify(provider_id, timeout=8)
    if not isinstance(receipt, dict) or str(receipt.get("id")) != provider_id:
        raise provider.ProviderError("invalid_response")
    if not order:
        description = receipt.get("description", "")
        # A shared merchant can have webhooks for other applications. Ignore them.
        if not isinstance(description, str) or not description.startswith("EBIKE:"):
            return True
        try:
            local_id = identifier(description[6:])
        except ValueError:
            return True
        with db.connect() as conn, conn.cursor() as cur:
            cur.execute("SELECT * FROM shineray_saspay_orders WHERE id=%s", (local_id,))
            order = cur.fetchone()
        if not order:
            return True
    if (not order["initiated_at"] or provider.fingerprint() != order["key_fingerprint"]
            or provider.environment() != order["environment"]):
        raise provider.ProviderError("credentials")
    if order["provider_id"] and str(order["provider_id"]) != provider_id:
        raise provider.ProviderError("receipt_mismatch")
    candidate = {**order, "provider_id": provider_id}
    if not _matches(candidate, receipt):
        raise provider.ProviderError("receipt_mismatch")
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("SELECT id FROM shineray_users WHERE id=%s FOR NO KEY UPDATE", (order["user_id"],))
        cur.execute("SELECT * FROM shineray_saspay_orders WHERE id=%s FOR UPDATE", (order["id"],))
        current = cur.fetchone()
        if not current:
            return True
        if current["provider_id"] and str(current["provider_id"]) != provider_id:
            raise provider.ProviderError("receipt_mismatch")
        cur.execute("""UPDATE shineray_saspay_orders SET provider_id=%s,webhook_received_at=now(),
                       webhook_event=%s WHERE id=%s""", (provider_id,event,order["id"]))
    current = load(order["user_id"], order["id"])
    _apply_receipt(current, receipt)
    current = load(order["user_id"], order["id"])
    # A terminal notification can precede the API's state update; ask for a retry.
    return current["status"] in FINAL or (event=="transaction.created" and current["status"]=="pending")


def reconcile_once():
    if not provider.configured():
        return
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("""SELECT * FROM shineray_saspay_orders WHERE initiated_at IS NOT NULL
                       AND status IN ('pending','unknown','review') AND credited_at IS NULL
                       AND key_fingerprint=%s AND environment=%s
                       AND (checked_at IS NULL OR checked_at<now()-interval '1 minute')
                       ORDER BY checked_at NULLS FIRST LIMIT 10""", (provider.fingerprint(), provider.environment()))
        orders = cur.fetchall()
    for order in orders:
        try:
            advance(order)
        except Exception:
            pass  # Pending state is durable; the next scan remains read-only.


def start_reconciliation():
    def run():
        import logging
        import time
        while True:
            try:
                reconcile_once()
            except Exception:
                logging.warning("Suivi automatique des paiements temporairement indisponible.")
            time.sleep(60)
    threading.Thread(target=run, name="saspay-reconciliation", daemon=True).start()

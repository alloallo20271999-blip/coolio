"""Idempotent Paynora deposits; only a verified transaction may credit funds."""
import json
import hashlib
import re
import threading
import time
import uuid
from decimal import Decimal, InvalidOperation
from urllib.parse import parse_qs, urlsplit

import auth_backend as db
import paynora_client as provider
from deposit_settlement import settle_approved_deposit
from financial_policy import MIN_DEPOSIT_FCFA

FINAL = {"successful", "failed", "review"}
OPEN = ("new", "pending", "unknown", "review")
_reconcile_lock = threading.Lock()
_reconciler_started = False


def identifier(value):
    try:
        return str(uuid.UUID(str(value)))
    except (ValueError, TypeError, AttributeError):
        raise ValueError("Référence de paiement invalide.") from None


def _prefix_for_country(country):
    return next((prefix for prefix, data in provider.COUNTRIES.items()
                 if data["country"] == country), None)


def public(order):
    prefix = _prefix_for_country(order["country"])
    network = provider.NETWORKS[order["network"]]
    return {
        "id": str(order["id"]),
        "requestId": str(order["request_id"]),
        "provider": "paynora",
        "amount_fcfa": order["amount_fcfa"],
        "currency": order["currency"],
        "countryCode": prefix,
        "operator": {"id": order["network"], **network},
        "phone": order["payer_phone"],
        "status": order["status"],
        "credited": order["credited_at"] is not None,
        "reference": order["reference"],
        "checkoutUrl": order["checkout_url"],
        "nextAction": order["next_action"],
        "instructions": order["instructions"],
        "errorCode": order["error_code"],
        "environment": order["environment"],
        "retryable": (order["status"] in {"new", "pending", "unknown"}
                      and not order["request_snapshot"].get("confirmation_attempted")),
        "created_at": order["created_at"].isoformat(),
    }


def load(user_id, ident=None, request_id=None):
    field, value = ("id", identifier(ident)) if ident is not None else (
        "request_id", identifier(request_id))
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute(f"SELECT * FROM shineray_paynora_orders WHERE user_id=%s AND {field}=%s",
                    (user_id, value))
        order = cur.fetchone()
    if not order:
        raise db.AuthError(404, "Demande de paiement introuvable.")
    return order


def _snapshot(user_id, order_id, prefix, phone, amount, network):
    country = provider.country(prefix)
    if not country or network not in country["networks"]:
        raise ValueError("Ce réseau n’est pas disponible pour votre pays.")
    token = hashlib.sha256(f"paynora-customer:{user_id}".encode()).hexdigest()[:24]
    create = {
        "title": "Dépôt",
        "amount": amount,
        "currency": country["currency"],
        "eligible_countries": [country["country"]],
        "customer_pays_fees": False,
    }
    payer = {
        "country": country["country"],
        "operator": network,
        "phone": phone.removeprefix(prefix),
        "name": f"Client {token[:12]}",
        "email": f"depot-{token}@customer.invalid",
    }
    return {"create": create, "payer": payer, "confirmation_attempted": False}


def prepare(user, body):
    prefix = next((code for code in db.PHONE_LENGTHS if user["phone"].startswith(code)), None)
    country = provider.country(prefix)
    if not country:
        raise db.AuthError(403, "Le paiement automatique n’est pas disponible pour ce pays.")
    if not provider.configured():
        raise db.AuthError(503, "Le paiement automatique est temporairement indisponible.")
    if not isinstance(body, dict) or set(body) - {"requestId", "amount", "operatorId", "phone"}:
        raise ValueError("Données de paiement invalides.")
    request_id = identifier(body.get("requestId"))
    amount = body.get("amount")
    if type(amount) is not int or not MIN_DEPOSIT_FCFA <= amount <= provider.MAX_AMOUNT_FCFA:
        raise ValueError(f"Le dépôt doit être compris entre {MIN_DEPOSIT_FCFA} et {provider.MAX_AMOUNT_FCFA} FCFA.")
    network = body.get("operatorId")
    if not isinstance(network, str) or network not in country["networks"]:
        raise ValueError("Ce réseau n’est pas disponible pour votre pays.")
    phone = db.normalize_phone(prefix, body.get("phone"))
    if len(phone.removeprefix(prefix)) != db.PHONE_LENGTHS[prefix]:
        raise ValueError("Numéro de paiement invalide.")
    environment = "test" if provider.test_mode() else "live"

    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("SELECT * FROM shineray_paynora_orders WHERE user_id=%s AND request_id=%s",
                    (user["id"], request_id))
        previous = cur.fetchone()
        if previous:
            if (previous["amount_fcfa"], previous["country"], previous["network"],
                    previous["payer_phone"]) != (amount, country["country"], network, phone):
                raise db.AuthError(409, "Cette demande existe déjà. Reprenez le suivi sans modifier le paiement.")
            return previous
        import payment_routing
        if not payment_routing.network_routed_to(prefix, "paynora", network, cur):
            raise ValueError("Cet opérateur n’est pas routé sur ce canal actuellement. Actualisez la page Dépôt.")

    order_id = str(uuid.uuid4())
    snapshot = _snapshot(user["id"], order_id, prefix, phone, amount, network)
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("SELECT id FROM shineray_users WHERE id=%s FOR NO KEY UPDATE", (user["id"],))
        cur.execute("SELECT * FROM shineray_paynora_orders WHERE user_id=%s AND request_id=%s",
                    (user["id"], request_id))
        previous = cur.fetchone()
        if previous:
            if (previous["amount_fcfa"], previous["country"], previous["network"],
                    previous["payer_phone"]) != (amount, country["country"], network, phone):
                raise db.AuthError(409, "Cette demande existe déjà. Reprenez le suivi sans modifier le paiement.")
            return previous
        cur.execute("""SELECT count(*) AS n FROM shineray_paynora_orders
            WHERE user_id=%s AND created_at>now()-interval '1 hour'""", (user["id"],))
        if cur.fetchone()["n"] >= 10:
            raise db.AuthError(429, "Trop de demandes. Réessayez plus tard.")
        cur.execute("""INSERT INTO shineray_paynora_orders
            (id,user_id,request_id,amount_fcfa,country,network,currency,payer_phone,
             request_snapshot,key_fingerprint,environment)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,%s) RETURNING *""",
            (order_id, user["id"], request_id, amount, country["country"], network,
             country["currency"], phone, json.dumps(snapshot), provider.fingerprint(), environment))
        return cur.fetchone()


def _update(order_id, **values):
    allowed = {"status", "error_code", "provider_id", "reference", "checkout_url", "next_action",
               "instructions", "receipt", "request_snapshot"}
    if set(values) - allowed:
        raise ValueError("Invalid internal update")
    assignments, params = [], []
    for key, value in values.items():
        if key in {"receipt", "request_snapshot"}:
            assignments.append(f"{key}=%s::jsonb")
            params.append(json.dumps(value))
        else:
            assignments.append(f"{key}=%s")
            params.append(value)
    assignments.append("lease_until=NULL")
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute(f"UPDATE shineray_paynora_orders SET {','.join(assignments)} WHERE id=%s "
                    "AND credited_at IS NULL AND status NOT IN ('successful','failed')",
                    (*params, order_id))


def _mark_unknown(order_id, code):
    _update(order_id, status="unknown", error_code=code)


def _settle(order, verified):
    if not isinstance(verified, dict):
        _update(order["id"], status="review", error_code="verification_mismatch")
        return
    provider_id = order["provider_id"]
    if (verified.get("id") != provider_id
            or verified.get("mode", "live") != "live"
            or order["environment"] != "live"
            or not order["request_snapshot"].get("live")
            or not order["request_snapshot"].get("confirmation_attempted")):
        _update(order["id"], status="review", error_code="verification_mismatch")
        return

    provider_status = verified.get("status")
    payments = verified.get("payments")
    if not isinstance(payments, list) or any(not isinstance(item, dict) for item in payments):
        _update(order["id"], status="review", error_code="verification_mismatch")
        return
    successes = [item for item in payments if str(item.get("status", "")).lower() == "success"]
    receipt = None
    reference = None
    mismatch = False
    if successes:
        mismatch = len(successes) != 1
        if not mismatch:
            candidate = successes[0]
            try:
                paid_amount = Decimal(str(candidate.get("amount")))
                mismatch |= not paid_amount.is_finite() or paid_amount != Decimal(order["amount_fcfa"])
            except (InvalidOperation, ValueError):
                mismatch = True
            raw_reference = candidate.get("reference")
            mismatch |= (candidate.get("currency") != order["currency"]
                         or not isinstance(raw_reference, str)
                         or not 1 <= len(raw_reference.strip()) <= 100
                         or raw_reference != raw_reference.strip()
                         or bool(re.search(r"[\x00-\x1f\x7f]", raw_reference)))
            if not mismatch:
                reference = raw_reference
                receipt = {key: candidate.get(key) for key in ("status", "amount", "currency", "reference")}
    if mismatch:
        _update(order["id"], status="review", error_code="verification_mismatch")
        return
    if not successes:
        normalized = str(provider_status or "").lower()
        if normalized in {"failed", "cancelled"}:
            _update(order["id"], status="failed", error_code=None,
                    receipt={"status": normalized})
        elif normalized in {"not_started", "pending", "processing"}:
            _update(order["id"], status="pending", error_code=None,
                    receipt={"status": normalized})
        else:
            _update(order["id"], status="unknown", error_code="verification_incomplete")
        return

    # Serialize re-use of the same external receipt across concurrent orders.
    external_reference = "paynora:" + reference
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("SELECT id FROM shineray_users WHERE id=%s FOR NO KEY UPDATE",
                    (order["user_id"],))
        cur.execute("SELECT * FROM shineray_paynora_orders WHERE id=%s FOR UPDATE", (order["id"],))
        current = cur.fetchone()
        if not current or current["credited_at"] or current["status"] in FINAL:
            return
        cur.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s,0))", (external_reference,))
        cur.execute("""SELECT id FROM shineray_paynora_orders
            WHERE reference=%s AND id<>%s""", (reference, order["id"]))
        duplicate_order = cur.fetchone()
        cur.execute("""SELECT id,user_id,amount_fcfa FROM shineray_deposit_approvals
            WHERE provider_reference=%s""", (external_reference,))
        duplicate_approval = cur.fetchone()
        if duplicate_order or duplicate_approval:
            cur.execute("""UPDATE shineray_paynora_orders SET status='review',
                error_code='duplicate_reference',receipt=%s::jsonb,lease_until=NULL WHERE id=%s""",
                (json.dumps(receipt), order["id"]))
            return
        cur.execute("""UPDATE shineray_paynora_orders SET reference=%s,receipt=%s::jsonb
            WHERE id=%s""", (reference, json.dumps(receipt), order["id"]))
        try:
            settle_approved_deposit(
                current["user_id"], current["amount_fcfa"], external_reference,
                approval_method="automatic", connection=conn, existing_order_id=current["id"],
                receipt_details={"provider": "paynora",
                                 "channel": provider.NETWORKS[current["network"]]["operatorName"],
                                 "payer_number": current["payer_phone"]},
            )
        except ValueError:
            cur.execute("""UPDATE shineray_paynora_orders SET status='review',
                error_code='settlement_conflict',lease_until=NULL WHERE id=%s""", (order["id"],))
            return
        cur.execute("""UPDATE shineray_paynora_orders SET status='successful',error_code=NULL,
            credited_at=now(),checked_at=now(),lease_until=NULL WHERE id=%s""", (order["id"],))


def advance(order, *, initiate=False):
    if order["status"] in FINAL:
        return order
    if not provider.configured():
        return order
    current_environment = "test" if provider.test_mode() else "live"
    fingerprint_changed = provider.fingerprint() != order["key_fingerprint"]
    if fingerprint_changed and not order["provider_id"]:
        _update(order["id"], status="review", error_code="credentials_changed")
        return load(order["user_id"], ident=order["id"])
    if current_environment != order["environment"]:
        _update(order["id"], status="review", error_code="environment_changed")
        return load(order["user_id"], ident=order["id"])
    if not order["provider_id"] and not initiate:
        # A GET can observe an intent, but never create or confirm it.
        return order
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("""UPDATE shineray_paynora_orders SET lease_until=now()+interval '90 seconds',
            checked_at=now(),initiated_at=CASE WHEN %s AND initiated_at IS NULL THEN now() ELSE initiated_at END
            WHERE id=%s AND credited_at IS NULL AND status NOT IN ('successful','failed')
              AND (lease_until IS NULL OR lease_until<now())
              AND (%s OR checked_at IS NULL OR checked_at<now()-interval '10 seconds')
            RETURNING *""", (initiate, order["id"], initiate))
        claimed = cur.fetchone()
    if not claimed:
        return load(order["user_id"], ident=order["id"])
    try:
        if not claimed["provider_id"]:
            created = provider.request("POST", "/payments/create",
                                       claimed["request_snapshot"]["create"], str(claimed["id"]))
            if not isinstance(created, dict):
                raise provider.ProviderError("provider_schema")
            if created.get("mode") == "test" or created.get("status") == "validated" or current_environment == "test":
                _update(claimed["id"], status="failed", error_code="test_mode")
                return load(claimed["user_id"], ident=claimed["id"])
            provider_id = created.get("id")
            if not provider.valid_provider_id(provider_id) or created.get("mode") != "live":
                raise provider.ProviderError("provider_schema")
            with db.connect() as conn, conn.cursor() as cur:
                cur.execute("""UPDATE shineray_paynora_orders SET provider_id=%s,status='pending',
                    error_code=NULL,lease_until=now()+interval '90 seconds' WHERE id=%s
                    AND status NOT IN ('successful','failed')""", (provider_id, claimed["id"]))
            claimed = load(claimed["user_id"], ident=claimed["id"])

        snapshot = claimed["request_snapshot"]
        if not snapshot.get("confirmation_attempted") and initiate:
            # Persist this before the outgoing POST. If its response is lost, later
            # retries are read-only and can never send a second confirmation.
            snapshot = {**snapshot, "confirmation_attempted": True, "live": True}
            _update(claimed["id"], request_snapshot=snapshot)
            confirmed = provider.request("POST", f"/payments/confirm/{claimed['provider_id']}",
                                         snapshot["payer"])
            if not isinstance(confirmed, dict) or confirmed.get("id", claimed["provider_id"]) != claimed["provider_id"]:
                raise provider.ProviderError("provider_schema")
            action = confirmed.get("next_action")
            checkout_url, instructions, next_action = (
                None, "La demande est en cours de vérification. Ne lancez pas un second paiement.", "other")
            if action == "redirect":
                checkout_url = provider.safe_checkout_url(confirmed.get("redirect_url"))
                instructions = "Continuez sur la page sécurisée de l’opérateur, puis revenez suivre le paiement."
                next_action = "redirect"
            elif action == "confirm_on_phone":
                instructions = "Validez la demande sur votre téléphone. Le dépôt sera crédité après vérification."
                next_action = "phone"
            _update(claimed["id"], checkout_url=checkout_url, next_action=next_action,
                    instructions=instructions)
        elif not snapshot.get("confirmation_attempted"):
            # Background and tracking GETs can verify, but must never send the
            # confirmation POST after the initial page has gone away.
            pass
        verified = provider.request("GET", f"/payments/verify/{claimed['provider_id']}")
        _settle(load(claimed["user_id"], ident=claimed["id"]), verified)
    except provider.ProviderError as error:
        _mark_unknown(claimed["id"], error.code)
    except Exception:
        # A lost response or database issue is not proof of failure or success.
        _mark_unknown(claimed["id"], "verification_unavailable")
    return load(claimed["user_id"], ident=claimed["id"])


def handle(handler, user, route):
    base = "/api/paynora/payments"
    if route != base and not route.startswith(base + "/"):
        return False
    try:
        if route == base and handler.command == "POST":
            body = handler._read_json()
            if body is None:
                return True
            order = prepare(user, body)
            result = advance(order, initiate=True)
        elif route == base and handler.command == "GET":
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
        handler._json(503, {"error": "Le suivi de ce dépôt est temporairement indisponible. Ne lancez pas un second paiement."})
    return True


def reconcile_once():
    if not provider.configured():
        return
    with db.connect() as conn, conn.cursor() as cur:
        cur.execute("""SELECT * FROM shineray_paynora_orders
            WHERE provider_id IS NOT NULL AND credited_at IS NULL
              AND status NOT IN ('failed','review')
              AND key_fingerprint=%s AND environment=%s
              AND (checked_at IS NULL OR checked_at<now()-interval '10 seconds')
            ORDER BY checked_at NULLS FIRST LIMIT 20""",
            (provider.fingerprint(), "test" if provider.test_mode() else "live"))
        orders = cur.fetchall()
    for order in orders:
        try:
            advance(order)
        except Exception:
            pass  # Durable pending rows are retried read-only on the next pass.


def start_reconciliation():
    global _reconciler_started
    with _reconcile_lock:
        if _reconciler_started:
            return
        _reconciler_started = True

    def run():
        while True:
            time.sleep(10)
            try:
                reconcile_once()
            except Exception:
                pass

    threading.Thread(target=run, name="paynora-reconciliation", daemon=True).start()

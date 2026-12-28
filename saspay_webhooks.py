"""Authenticated SasPay notifications; raw bodies and secrets are never logged."""
import hashlib
import hmac
import json
import os
import re
import time

import saspay_payments

EVENTS = frozenset({
    "transaction.created",
    "transaction.success",
    "transaction.failed",
    "transaction.cancelled",
    "webhook.test",
})
MAX_BODY = 65_536


def valid_signature(raw, signature, timestamp, secret, now=None):
    if not secret or not isinstance(timestamp, str) or not re.fullmatch(r"[0-9]{10,12}", timestamp):
        return False
    if abs((time.time() if now is None else now) - int(timestamp)) > 300:
        return False
    if not isinstance(signature, str) or not re.fullmatch(r"[0-9a-fA-F]{64}", signature):
        return False
    expected = hmac.new(
        secret.encode(), timestamp.encode() + b"." + raw, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature.lower())


PING_EVENTS = frozenset({"ping", "webhook.ping", "webhook.verify", "webhook.test"})


def handle(handler):
    if handler.command in {"GET", "HEAD"}:
        handler._json(200, {"ok": True, "status": "ready"})
        return
    if handler.command != "POST":
        handler._json(405, {"error": "Méthode non autorisée."})
        return
    try:
        if handler.headers.get("Transfer-Encoding"):
            raise ValueError
        length = int(handler.headers.get("Content-Length", "0"))
        if not 0 <= length <= MAX_BODY:
            handler._json(413, {"error": "Corps de notification invalide."})
            return
        raw = handler.rfile.read(length) if length else b""
        if len(raw) != length:
            raise ValueError
        # Reachability ping sent by SasPay when registering a webhook URL (before secret sync).
        # Never mutates state or touches payments.
        if not raw.strip():
            handler._json(200, {"ok": True, "received": True})
            return
        try:
            probe = json.loads(raw)
        except (ValueError, UnicodeError):
            probe = None
        if isinstance(probe, dict):
            probe_event = str(probe.get("event") or probe.get("type") or "").strip().lower()
            if probe_event in PING_EVENTS or (probe.get("ping") is True and "data" not in probe):
                handler._json(200, {"ok": True, "received": True})
                return
        secret = os.environ.get("SASPAY_WEBHOOK_SECRET", "")
        if not secret:
            handler._json(503, {"error": "Réception temporairement indisponible."})
            return
        content_type = handler.headers.get("Content-Type", "").split(";")[0].strip().lower()
        if content_type != "application/json":
            handler._json(415, {"error": "Format de notification invalide."})
            return
        if not valid_signature(
            raw,
            handler.headers.get("X-Webhook-Signature"),
            handler.headers.get("X-Webhook-Timestamp"),
            secret,
        ):
            handler._json(403, {"error": "Signature de notification invalide."})
            return
        payload = probe if isinstance(probe, dict) else json.loads(raw)
        if not isinstance(payload, dict) or not isinstance(payload.get("event"), str):
            raise ValueError
        event = payload["event"]
        if handler.headers.get("X-Webhook-Event") != event:
            raise ValueError
        if event not in EVENTS:
            handler._json(200, {"received": True, "ignored": True})
            return
        if event == "webhook.test":
            handler._json(200, {"received": True, "test": True})
            return
        if not isinstance(payload.get("data"), dict):
            raise ValueError
        ident = saspay_payments.identifier(payload["data"].get("id"))
        complete = saspay_payments.reconcile_notification(ident, event)
        handler._json(200 if complete else 503, {"received": complete})
    except (ValueError, UnicodeError):
        handler._json(400, {"error": "Notification invalide."})
    except Exception:
        handler._json(503, {"error": "Vérification temporairement indisponible."})

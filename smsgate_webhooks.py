"""SMSGate observation endpoint. Never imports or calls payment processing."""
import hashlib
import hmac
import json
import os
import re
import socket
import time
from datetime import datetime

MAX_BODY = 65_536
MAX_CLOCK_SKEW = 300


class WebhookError(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message


def signing_configured():
    return bool(os.environ.get("SMSGATE_WEBHOOK_SECRET"))


def verify(raw, timestamp, signature, secret, now=None):
    if not secret:
        raise WebhookError(503, "Réception SMS non configurée.")
    if not isinstance(timestamp, str) or not re.fullmatch(r"[0-9]{10}", timestamp):
        raise WebhookError(401, "Authentification du webhook refusée.")
    if abs((time.time() if now is None else now) - int(timestamp)) > MAX_CLOCK_SKEW:
        raise WebhookError(401, "Authentification du webhook refusée.")
    if not isinstance(signature, str) or not re.fullmatch(r"[a-fA-F0-9]{64}", signature):
        raise WebhookError(401, "Authentification du webhook refusée.")
    # Official SMSGate algorithm: original body bytes + X-Timestamp, no separator.
    expected = hmac.new(secret.encode("utf-8"), raw + timestamp.encode("ascii"),
                        hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, signature.lower()):
        raise WebhookError(401, "Authentification du webhook refusée.")


def _object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("Duplicate JSON key")
        result[key] = value
    return result


def _constant(_value):
    raise ValueError("Non-finite JSON value")


def _text(value, *, required=False, maximum=None):
    if value is None and not required:
        return None
    if not isinstance(value, str) or (required and not value) or "\x00" in value:
        raise ValueError("Invalid text field")
    if maximum and len(value) > maximum:
        raise ValueError("Text field too long")
    return value


def parse(raw):
    """Only normalize documented fields; preserve every additional field verbatim."""
    try:
        original = raw.decode("utf-8")
        envelope = json.loads(original, object_pairs_hook=_object, parse_constant=_constant)
        if not isinstance(envelope, dict) or not isinstance(envelope.get("payload"), dict):
            raise ValueError("Invalid envelope")
        event = _text(envelope.get("event"), required=True, maximum=128)
        result = {
            "event": event,
            "event_id": _text(envelope.get("id"), required=True, maximum=256),
            "device_id": _text(envelope.get("deviceId"), required=True, maximum=256),
            "webhook_id": _text(envelope.get("webhookId"), required=True, maximum=256),
            "message_id": None, "sender": None, "content": None, "recipient": None,
            "sim_number": None, "message_received_at": None,
            "status": "received" if event == "sms:received" else "ignored_event",
            "raw_payload": original, "payload_json": envelope,
        }
        if event == "sms:received":
            payload = envelope["payload"]
            result.update(
                message_id=_text(payload.get("messageId"), required=True, maximum=256),
                sender=_text(payload.get("sender"), maximum=256),
                content=_text(payload.get("message"), required=False),
                recipient=_text(payload.get("recipient"), maximum=256),
            )
            if result["content"] is None:
                raise ValueError("Missing SMS content")
            timestamp = _text(payload.get("receivedAt"), required=True, maximum=100)
            received_at = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
            if received_at.tzinfo is None or received_at.utcoffset() is None:
                raise ValueError("Timezone missing")
            sim_number = payload.get("simNumber")
            if sim_number is not None and (type(sim_number) is not int or not 0 <= sim_number <= 100):
                raise ValueError("Invalid SIM index")
            result.update(message_received_at=received_at, sim_number=sim_number)
        return result
    except (ValueError, TypeError, UnicodeError, RecursionError, OverflowError):
        raise WebhookError(400, "Format JSON SMSGate invalide.") from None


def handle(handler):
    """No cookie or browser CSRF exemption exists outside this exact route."""
    if handler.command != "POST":
        handler._json(405, {"error": "Utilisez POST."})
        return
    try:
        secret = os.environ.get("SMSGATE_WEBHOOK_SECRET", "")
        if not secret:
            raise WebhookError(503, "Réception SMS non configurée.")
        # Reject missing/ambiguous authentication before reading an untrusted body.
        for name in ("X-Timestamp", "X-Signature"):
            if len(handler.headers.get_all(name, [])) != 1:
                raise WebhookError(401, "Authentification du webhook refusée.")
        timestamp, signature = handler.headers.get("X-Timestamp"), handler.headers.get("X-Signature")
        if not re.fullmatch(r"[0-9]{10}", timestamp or "") or not re.fullmatch(r"[a-fA-F0-9]{64}", signature or ""):
            raise WebhookError(401, "Authentification du webhook refusée.")
        if abs(time.time() - int(timestamp)) > MAX_CLOCK_SKEW:
            raise WebhookError(401, "Authentification du webhook refusée.")
        if handler.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
            raise WebhookError(415, "Format JSON requis.")
        if handler.headers.get("Transfer-Encoding"):
            raise WebhookError(400, "Transfert non pris en charge.")
        if len(handler.headers.get_all("Content-Length", [])) != 1:
            raise WebhookError(400, "Taille de requête invalide.")
        try:
            length = int(handler.headers.get("Content-Length", "0"))
        except ValueError:
            raise WebhookError(400, "Taille de requête invalide.") from None
        if length < 1 or length > MAX_BODY:
            raise WebhookError(413 if length > MAX_BODY else 400, "Taille de requête invalide.")
        previous_timeout = handler.connection.gettimeout()
        try:
            handler.connection.settimeout(5)
            raw = handler.rfile.read(length)
        finally:
            handler.connection.settimeout(previous_timeout)
        if len(raw) != length:
            raise WebhookError(400, "Notification incomplète.")
        verify(raw, timestamp, signature, secret)
        event = parse(raw)
        import smsgate_store
        duplicate = smsgate_store.receive(event)
        handler._json(200, {"ok": True, "duplicate": duplicate, "testOnly": True})
    except WebhookError as error:
        handler._json(error.status, {"error": error.message})
    except (BrokenPipeError, ConnectionResetError):
        return
    except (TimeoutError, socket.timeout):
        handler._json(408, {"error": "Notification incomplète."})
    except Exception:
        # Never print exception details, SMS content, headers or secrets.
        handler._json(503, {"error": "Réception temporairement indisponible. Réessayez."})

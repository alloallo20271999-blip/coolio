"""Server-only Paynora transport and the country/network allowlist."""
import hashlib
import json
import os
import re
from urllib.parse import urlsplit
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

API_BASE = "https://paynora.online/api/public/v1"
MAX_AMOUNT_FCFA = 10_000_000
MAX_RESPONSE_SIZE = 131_072

# These are the documented Paynora countries and networks enabled for new
# automatic deposits. Niger is not in Paynora's country catalogue.
COUNTRIES = {
    "+229": {"country": "BJ", "currency": "XOF",
             "networks": ("mtn_momo", "moov_money", "celtiis_cash")},
    "+228": {"country": "TG", "currency": "XOF", "networks": ("moov_money", "togocel")},
    "+226": {"country": "BF", "currency": "XOF", "networks": ("moov_money", "orange_money")},
    "+237": {"country": "CM", "currency": "XAF", "networks": ("mtn_momo", "orange_money")},
    "+225": {"country": "CI", "currency": "XOF",
             "networks": ("mtn_momo", "moov_money", "orange_money")},
    "+221": {"country": "SN", "currency": "XOF",
             "networks": ("wave", "orange_money", "free_money", "expresso")},
}

NETWORKS = {
    "mtn_momo": {"operatorName": "MTN Mobile Money", "logoText": "MTN", "logoColor": "#ffdd00"},
    "moov_money": {"operatorName": "Moov Money", "logoText": "Moov", "logoColor": "#1483bc"},
    "orange_money": {"operatorName": "Orange Money", "logoText": "Orange", "logoColor": "#f97316"},
    "togocel": {"operatorName": "Togocel Money", "logoText": "Togocel", "logoColor": "#26a269"},
    "celtiis_cash": {"operatorName": "Celtiis Cash", "logoText": "Celtiis", "logoColor": "#10b981"},
    "wave": {"operatorName": "Wave", "logoText": "Wave", "logoColor": "#1dc4ff"},
    "free_money": {"operatorName": "Free Money", "logoText": "Free", "logoColor": "#e11d48"},
    "expresso": {"operatorName": "Expresso", "logoText": "Expresso", "logoColor": "#7c3aed"},
}
PROVIDER_ID = re.compile(r"api-[a-f0-9]{40}")


class ProviderError(Exception):
    def __init__(self, code="provider_unavailable"):
        self.code = code
        super().__init__(code)


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def configured():
    return os.getenv("PAYNORA_SECRET_KEY", "").strip().startswith(("sk_live_", "sk_test_"))


def test_mode():
    return os.getenv("PAYNORA_SECRET_KEY", "").strip().startswith("sk_test_")


def fingerprint():
    return hashlib.sha256(os.getenv("PAYNORA_SECRET_KEY", "").strip().encode()).hexdigest()


def country(prefix):
    return COUNTRIES.get(prefix)


def channels(prefix):
    config = country(prefix)
    if not config:
        return []
    return [
        {"id": network, **NETWORKS[network], "provider": "paynora",
         "countryCode": prefix, "currency": config["currency"]}
        for network in config["networks"]
    ]


def valid_provider_id(value):
    return isinstance(value, str) and PROVIDER_ID.fullmatch(value) is not None


def safe_checkout_url(value):
    if not isinstance(value, str) or not 1 <= len(value) <= 2048:
        raise ProviderError("provider_schema")
    try:
        parsed = urlsplit(value)
        if (parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password
                or parsed.port not in (None, 443)
                or not re.fullmatch(r"[A-Za-z0-9.-]+", parsed.hostname)
                or parsed.hostname in {"localhost"}
                or re.fullmatch(r"[0-9.]+", parsed.hostname)
                or parsed.hostname.endswith((".local", ".internal", ".invalid"))):
            raise ValueError
    except ValueError:
        raise ProviderError("provider_schema") from None
    return value


def request(method, path, payload=None, idempotency_key=None, *, timeout=20):
    if not isinstance(path, str) or not path.startswith("/") or path.startswith("//") or "://" in path:
        raise ProviderError("provider_schema")
    key = os.getenv("PAYNORA_SECRET_KEY", "").strip()
    if not key.startswith(("sk_live_", "sk_test_")):
        raise ProviderError("paynora_not_configured")
    headers = {"Authorization": f"Bearer {key}", "Accept": "application/json"}
    if idempotency_key:
        headers["Idempotency-Key"] = str(idempotency_key)
    data = None if payload is None else json.dumps(
        payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    outgoing = Request(API_BASE + path, data=data, headers=headers, method=method)
    opener = build_opener(NoRedirects())
    try:
        with opener.open(outgoing, timeout=timeout) as response:
            status = response.getcode()
            raw = response.read(MAX_RESPONSE_SIZE + 1)
    except HTTPError as error:
        status = error.code
        try:
            raw = error.read(MAX_RESPONSE_SIZE + 1)
        finally:
            error.close()
    except (URLError, TimeoutError, OSError):
        raise ProviderError("network_uncertain") from None
    if len(raw) > MAX_RESPONSE_SIZE:
        raise ProviderError("provider_schema")
    try:
        result = json.loads(raw.decode("utf-8"))
    except (ValueError, UnicodeError):
        raise ProviderError("provider_schema") from None
    if not 200 <= status < 300:
        code = {
            400: "provider_validation", 401: "provider_authentication",
            403: "merchant_not_ready", 404: "payment_not_found",
            409: "provider_conflict", 429: "provider_rate_limited",
        }.get(status, "provider_unavailable")
        # Never return provider messages: they can include private customer data.
        raise ProviderError(code)
    if not isinstance(result, dict):
        raise ProviderError("provider_schema")
    return result

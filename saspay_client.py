"""SasPay server transport. Never log credentials, customer details or OTPs."""
import hashlib
import hmac
import ipaddress
import json
import os
import threading
import time
import uuid
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

COUNTRIES = {
    "+229": "BJ",
    "+225": "CI",
    "+228": "TG",
    "+226": "BF",
    "+237": "CM",
    "+221": "SN",
    "+227": "NE",
}
CURRENCIES = {
    "BJ": "XOF",
    "CI": "XOF",
    "TG": "XOF",
    "BF": "XOF",
    "CM": "XAF",
    "SN": "XOF",
    "NE": "XOF",
}
OPERATORS = {
    "mtn_bj": {"id": "mtn_bj", "country": "BJ", "operatorName": "MTN Mobile Money", "logoText": "MTN", "logoColor": "#ffdd00"},
    "moov_bj": {"id": "moov_bj", "country": "BJ", "operatorName": "Moov Money", "logoText": "Moov", "logoColor": "#1483bc"},
    "celtiis_bj": {"id": "celtiis_bj", "country": "BJ", "operatorName": "Celtiis Cash", "logoText": "Celtiis", "logoColor": "#10b981"},
    "mtn_ci": {"id": "mtn_ci", "country": "CI", "operatorName": "MTN Mobile Money", "logoText": "MTN", "logoColor": "#ffdd00"},
    "moov_ci": {"id": "moov_ci", "country": "CI", "operatorName": "Moov Money", "logoText": "Moov", "logoColor": "#1483bc"},
    "orange_ci": {"id": "orange_ci", "country": "CI", "operatorName": "Orange Money", "logoText": "Orange", "logoColor": "#f97316"},
    "wave_ci": {"id": "wave_ci", "country": "CI", "operatorName": "Wave", "logoText": "Wave", "logoColor": "#1dc4ff"},
    "moov_tg": {"id": "moov_tg", "country": "TG", "operatorName": "Moov Money", "logoText": "Moov", "logoColor": "#1483bc"},
    "togocel": {"id": "togocel", "country": "TG", "operatorName": "Togocel Money", "logoText": "Togocel", "logoColor": "#26a269"},
    "moov_bf": {"id": "moov_bf", "country": "BF", "operatorName": "Moov Money", "logoText": "Moov", "logoColor": "#1483bc"},
    "orange_bf": {"id": "orange_bf", "country": "BF", "operatorName": "Orange Money", "logoText": "Orange", "logoColor": "#f97316"},
    "mtn_cm": {"id": "mtn_cm", "country": "CM", "operatorName": "MTN Mobile Money", "logoText": "MTN", "logoColor": "#ffdd00"},
    "orange_cm": {"id": "orange_cm", "country": "CM", "operatorName": "Orange Money", "logoText": "Orange", "logoColor": "#f97316"},
    "wave_sn": {"id": "wave_sn", "country": "SN", "operatorName": "Wave", "logoText": "Wave", "logoColor": "#1dc4ff"},
    "orange_sn": {"id": "orange_sn", "country": "SN", "operatorName": "Orange Money", "logoText": "Orange", "logoColor": "#f97316"},
    "freemoney_sn": {"id": "freemoney_sn", "country": "SN", "operatorName": "Free Money", "logoText": "Free", "logoColor": "#e11d48"},
    "expresso_sn": {"id": "expresso_sn", "country": "SN", "operatorName": "Expresso", "logoText": "Expresso", "logoColor": "#7c3aed"},
    "airtel_ne": {"id": "airtel_ne", "country": "NE", "operatorName": "Airtel Money", "logoText": "Airtel", "logoColor": "#ef4444"},
}


class ProviderError(Exception):
    def __init__(self, code="unavailable", definitive=False):
        self.code, self.definitive = code, definitive
        super().__init__(code)


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def configured():
    return bool(os.environ.get("SASPAY_API_KEY", "").strip())


def _key():
    key = os.environ.get("SASPAY_API_KEY", "").strip()
    if not key.startswith(("sk_test_", "sk_live_")):
        raise ProviderError("credentials")
    return key


def environment():
    return "sandbox" if _key().startswith("sk_test_") else "live"


def fingerprint():
    return hashlib.sha256(_key().encode()).hexdigest()


def payload_digest(payload):
    return hmac.new(_key().encode(), json.dumps(payload, sort_keys=True, ensure_ascii=False,
                    separators=(",", ":")).encode(), hashlib.sha256).hexdigest()


def request(method, path, payload=None, idempotency_key=None, *, timeout=20):
    if not path.startswith("/") or path.startswith("//"):
        raise ProviderError("invalid_response")
    base = "https://sandbox-api.saspay.me/api/v1" if environment() == "sandbox" else "https://api.saspay.me/api/v1"
    headers = {"Authorization": "Bearer " + _key(), "Accept": "application/json", "User-Agent": "PaymentClient/1.0"}
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload, ensure_ascii=False).encode()
    if idempotency_key:
        headers["Idempotency-Key"] = idempotency_key
    try:
        with build_opener(NoRedirects()).open(Request(base + path, data=data, headers=headers, method=method), timeout=timeout) as response:
            raw = response.read(1_048_577)
    except HTTPError as error:
        try:
            value = json.loads(error.read(131_072))
        except (ValueError, OSError, UnicodeError):
            value = None
        structured = isinstance(value, dict) and value.get("success") is False
        code = "credentials" if error.code in (401, 403) else "unavailable"
        if structured and error.code in (400, 422):
            detail = value.get("error", {})
            code = "otp_required" if isinstance(detail, dict) and detail.get("code") == "prepayment_otp_missing" else "rejected"
        raise ProviderError(code, definitive=structured and error.code in (400, 422)) from None
    except (URLError, TimeoutError, OSError):
        raise ProviderError() from None
    try:
        value = json.loads(raw)
    except (ValueError, UnicodeError):
        raise ProviderError("invalid_response") from None
    if len(raw) > 1_048_576 or not isinstance(value, dict) or value.get("success") is not True or "data" not in value:
        raise ProviderError("invalid_response")
    return value["data"]


def _list(path):
    """Bounded pagination; never follow a provider-supplied arbitrary URL."""
    rows = []
    for page in range(1, 11):
        value = request("GET", f"{path}?page={page}&page_size=100")
        if isinstance(value, list):
            rows.extend(value)
            break
        if not isinstance(value, dict) or not isinstance(value.get("results"), list):
            raise ProviderError("invalid_response")
        rows.extend(value["results"])
        if not value.get("next"):
            break
    else:
        raise ProviderError("invalid_response")
    if any(not isinstance(row, dict) for row in rows):
        raise ProviderError("invalid_response")
    return rows


_catalog_lock = threading.Lock()
_catalog_cache = {}


def catalog():
    """Account-specific availability, including Orange's prepayment OTP rules."""
    key = fingerprint()
    with _catalog_lock:
        cached = _catalog_cache.get(key)
        if cached and cached[0] > time.monotonic():
            if isinstance(cached[1], str):
                raise ProviderError(cached[1])
            return cached[1]
        try:
            countries = {str(row["id"]): row["iso_code"] for row in _list("/countries/")}
            rates = request("GET", "/pricing/my-rates/")
            if not isinstance(rates, list):
                raise ProviderError("invalid_response")
            available = {(r.get("country_code"), r.get("network_code")): r.get("payin", {})
                         for r in rates if isinstance(r, dict)}
            result = {}
            for row in _list("/networks/"):
                code = row.get("code")
                country = countries.get(str(row.get("country")))
                payin = available.get((country, code), {})
                expected_country = OPERATORS[code]["country"] if code in OPERATORS else None
                if (code not in OPERATORS or country != expected_country
                        or row.get("is_active") is not True or payin.get("available") is not True):
                    continue
                result[code] = {**{k: v for k, v in OPERATORS[code].items() if k != "country"},
                    "provider": "saspay",
                    "currency": CURRENCIES.get(country, "XOF"),
                    "countryUuid": str(uuid.UUID(str(row["country"]))),
                    "networkUuid": str(uuid.UUID(str(row["id"]))),
                    "requiresOtp": payin.get("otp_required") is True,
                    "otpInstructions": str(payin.get("otp_instructions", ""))[:600]}
            _catalog_cache.clear()
            _catalog_cache[key] = (time.monotonic() + 60, result)
            return result
        except (ProviderError, ValueError, KeyError, TypeError) as error:
            code = error.code if isinstance(error, ProviderError) else "invalid_response"
            _catalog_cache[key] = (time.monotonic() + 10, code)
            raise ProviderError(code) from None


def new_network_allowed(prefix, code):
    """Check whether a SasPay network belongs to the customer's country."""
    country = COUNTRIES.get(prefix)
    return bool(country and isinstance(code, str) and code in OPERATORS
                and OPERATORS[code]["country"] == country)


def channels(prefix):
    return [{k: v for k, v in row.items() if k not in {"countryUuid", "networkUuid"}}
            for code, row in catalog().items() if new_network_allowed(prefix, code)]


def create(order, otp=None):
    currency = CURRENCIES.get(order["country"], "XOF")
    payload = {"amount": f"{order['amount_fcfa']}.00", "currency": currency, "country": order["country"],
        "network": order["network"], "description": "EBIKE:" + str(order["id"]),
        "customer": {"first_name": order["first_name"], "last_name": order["last_name"],
                     "email": order["email"], "phone": order["payer_phone"]},
        "metadata": {"order_id": str(order["id"])}}
    if otp:
        payload["otp"] = otp
    return request("POST", "/payments/softpay/", payload, "ebike-saspay-" + str(order["id"]))


def verify(ident, *, timeout=20):
    return request("GET", "/payments/" + str(uuid.UUID(str(ident))) + "/verify/", timeout=timeout)


def safe_checkout_url(value):
    if not value:
        return None
    try:
        parsed = urlsplit(value)
        if len(value) > 2048 or parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
            raise ValueError()
        if parsed.hostname.lower() == "localhost" or "." not in parsed.hostname:
            raise ValueError()
        try:
            address = ipaddress.ip_address(parsed.hostname)
        except ValueError:
            address = None
        if address and not address.is_global:
            raise ValueError()
        return value
    except (ValueError, TypeError):
        raise ProviderError("invalid_response") from None


def find_payment(order):
    """Read-only recovery. Absence from this bounded list is never a failure."""
    params = {"page_size": 200, "flow_direction": "INBOUND", "transaction_type": "PAIEMENT",
              "created_at__gte": order["created_at"].isoformat()}
    matches = []
    for _ in range(3):
        value = request("GET", "/transactions/?" + urlencode(params))
        if not isinstance(value, dict) or not isinstance(value.get("results"), list):
            raise ProviderError("invalid_response")
        matches.extend(r for r in value["results"] if isinstance(r, dict)
                       and r.get("description") == "EBIKE:" + str(order["id"]))
        next_url = value.get("next")
        if not next_url:
            break
        from urllib.parse import parse_qs
        cursor = parse_qs(urlsplit(next_url).query).get("cursor", [""])[0]
        if not cursor or len(cursor) > 2048:
            break
        params["cursor"] = cursor
    if len(matches) != 1:
        return None
    return str(uuid.UUID(str(matches[0].get("id"))))

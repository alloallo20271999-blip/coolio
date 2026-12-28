"""Dynamic per-country and per-operator payment aggregator routing (Paynora / SasPay)."""
from psycopg.types.json import Jsonb

import auth_backend as db
import paynora_client
import saspay_client

LOCK_ID = 732684991
RESOURCE_KIND = "payment_routing"
PROVIDERS = ("paynora", "saspay")

# Canonical country -> operators matrix verified against live Paynora and SasPay catalogs.
CATALOG = (
    {
        "prefix": "+229",
        "iso": "BJ",
        "name": "Bénin",
        "currency": "XOF",
        "operators": (
            {"key": "mtn", "label": "MTN Mobile Money", "paynora": "mtn_momo", "saspay": "mtn_bj"},
            {"key": "moov", "label": "Moov Money", "paynora": "moov_money", "saspay": "moov_bj"},
            {"key": "celtiis", "label": "Celtiis Cash", "paynora": "celtiis_cash", "saspay": "celtiis_bj"},
        ),
    },
    {
        "prefix": "+225",
        "iso": "CI",
        "name": "Côte d’Ivoire",
        "currency": "XOF",
        "operators": (
            {"key": "mtn", "label": "MTN Mobile Money", "paynora": "mtn_momo", "saspay": "mtn_ci"},
            {"key": "moov", "label": "Moov Money", "paynora": "moov_money", "saspay": "moov_ci"},
            {"key": "orange", "label": "Orange Money", "paynora": "orange_money", "saspay": "orange_ci"},
            {"key": "wave", "label": "Wave", "paynora": None, "saspay": "wave_ci"},
        ),
    },
    {
        "prefix": "+221",
        "iso": "SN",
        "name": "Sénégal",
        "currency": "XOF",
        "operators": (
            {"key": "wave", "label": "Wave", "paynora": "wave", "saspay": "wave_sn"},
            {"key": "orange", "label": "Orange Money", "paynora": "orange_money", "saspay": "orange_sn"},
            {"key": "free", "label": "Free Money", "paynora": "free_money", "saspay": "freemoney_sn"},
            {"key": "expresso", "label": "Expresso", "paynora": "expresso", "saspay": "expresso_sn"},
        ),
    },
    {
        "prefix": "+228",
        "iso": "TG",
        "name": "Togo",
        "currency": "XOF",
        "operators": (
            {"key": "moov", "label": "Moov Money", "paynora": "moov_money", "saspay": "moov_tg"},
            {"key": "togocel", "label": "Togocel Money", "paynora": "togocel", "saspay": "togocel"},
        ),
    },
    {
        "prefix": "+226",
        "iso": "BF",
        "name": "Burkina Faso",
        "currency": "XOF",
        "operators": (
            {"key": "moov", "label": "Moov Money", "paynora": "moov_money", "saspay": "moov_bf"},
            {"key": "orange", "label": "Orange Money", "paynora": "orange_money", "saspay": "orange_bf"},
        ),
    },
    {
        "prefix": "+237",
        "iso": "CM",
        "name": "Cameroun",
        "currency": "XAF",
        "operators": (
            {"key": "mtn", "label": "MTN Mobile Money", "paynora": "mtn_momo", "saspay": "mtn_cm"},
            {"key": "orange", "label": "Orange Money", "paynora": "orange_money", "saspay": "orange_cm"},
        ),
    },
    {
        "prefix": "+227",
        "iso": "NE",
        "name": "Niger",
        "currency": "XOF",
        "operators": (
            {"key": "airtel", "label": "Airtel Money", "paynora": None, "saspay": "airtel_ne"},
        ),
    },
)

BY_PREFIX = {entry["prefix"]: entry for entry in CATALOG}


def country_display(prefix):
    """Return the account country label used by the customer payment screen."""
    entry = BY_PREFIX.get(prefix)
    if not entry:
        return {"countryCode": None, "countryName": None, "countryIso": None}
    return {
        "countryCode": entry["prefix"],
        "countryName": entry["name"],
        "countryIso": entry["iso"],
    }


def _default_provider(prefix, operator):
    # Niger, Wave CI, and Wave SN default to manual; all other operators default to Paynora.
    if prefix == "+227":
        return "manual"
    if prefix in {"+225", "+221"} and operator["key"] == "wave":
        return "manual"
    if operator.get("paynora"):
        return "paynora"
    if operator.get("saspay"):
        return "saspay"
    return "manual"


def _allowed_providers(prefix, operator):
    choices = []
    if operator.get("paynora"):
        choices.append("paynora")
    if operator.get("saspay"):
        choices.append("saspay")
    if prefix == "+227" or (prefix in {"+225", "+221"} and operator["key"] == "wave"):
        choices.append("manual")
    return tuple(choices)


def _load_overrides(cur):
    cur.execute(
        """SELECT details FROM shineray_admin_audit
           WHERE event_type=%s ORDER BY id DESC LIMIT 1""",
        (RESOURCE_KIND,),
    )
    row = cur.fetchone()
    if not row or not isinstance(row["details"], dict):
        return {}
    raw = row["details"].get("operators")
    return raw if isinstance(raw, dict) else {}


def effective_map(cur=None):
    if cur is None:
        with db.connect() as conn, conn.cursor() as local_cur:
            return effective_map(local_cur)
    overrides = _load_overrides(cur)
    result = {}
    for entry in CATALOG:
        prefix = entry["prefix"]
        saved_country = overrides.get(prefix)
        saved_country = saved_country if isinstance(saved_country, dict) else {}
        ops = {}
        for op in entry["operators"]:
            allowed = _allowed_providers(prefix, op)
            chosen = saved_country.get(op["key"])
            if chosen not in allowed:
                chosen = _default_provider(prefix, op)
            ops[op["key"]] = chosen
        result[prefix] = ops
    return result


def admin_state(cur):
    routing = effective_map(cur)
    countries = []
    for entry in CATALOG:
        prefix = entry["prefix"]
        ops = []
        active_providers = set()
        for op in entry["operators"]:
            provider = routing[prefix][op["key"]]
            allowed = list(_allowed_providers(prefix, op))
            if provider in PROVIDERS:
                active_providers.add(provider)
            ops.append({
                "key": op["key"],
                "label": op["label"],
                "provider": provider,
                "supported": allowed,
                "paynoraId": op["paynora"],
                "saspayId": op["saspay"],
            })
        auto_providers = {o["provider"] for o in ops if o["provider"] in PROVIDERS}
        if len(auto_providers) == 1:
            country_mode = next(iter(auto_providers))
        elif len(auto_providers) > 1:
            country_mode = "mixed"
        else:
            country_mode = "manual"
        countries.append({
            "countryCode": prefix,
            "iso": entry["iso"],
            "name": entry["name"],
            "currency": entry["currency"],
            "mode": country_mode,
            "supportsPaynora": any(op["paynora"] for op in entry["operators"]),
            "supportsSaspay": any(op["saspay"] for op in entry["operators"]),
            "operators": ops,
        })
    import os
    return {
        "providers": {
            "paynora": {
                "configured": paynora_client.configured(),
                "environment": ("test" if paynora_client.test_mode() else "live")
                if paynora_client.configured() else None,
            },
            "saspay": {
                "configured": saspay_client.configured(),
                "apiKeyConfigured": saspay_client.configured(),
                "webhookSecretConfigured": bool(os.environ.get("SASPAY_WEBHOOK_SECRET", "").strip()),
                "webhookPath": "/api/saspay/webhook",
                "webhookEvents": [
                    "transaction.created",
                    "transaction.success",
                    "transaction.failed",
                    "transaction.cancelled",
                    "webhook.test",
                ],
                "environment": saspay_client.environment()
                if saspay_client.configured() else None,
            },
        },
        "countries": countries,
    }


def update(cur, actor, body):
    if not isinstance(body, dict):
        raise ValueError("Paramètres de routage invalides.")
    allowed_keys = {"countryCode", "provider", "operatorKey"}
    if not set(body).issubset(allowed_keys) or "countryCode" not in body or "provider" not in body:
        raise ValueError("Indiquez le pays et l’agrégateur.")
    prefix = str(body.get("countryCode") or "").strip()
    target = str(body.get("provider") or "").strip().lower()
    op_key = body.get("operatorKey")
    entry = BY_PREFIX.get(prefix)
    if not entry:
        raise ValueError("Pays non pris en charge.")

    cur.execute("SELECT pg_advisory_xact_lock(%s)", (LOCK_ID,))
    updated = {
        c_prefix: dict(c_ops)
        for c_prefix, c_ops in effective_map(cur).items()
    }
    country_ops = updated[prefix]

    if op_key is not None:
        op_key = str(op_key).strip()
        op = next((item for item in entry["operators"] if item["key"] == op_key), None)
        if not op:
            raise ValueError("Opérateur introuvable pour ce pays.")
        if target not in _allowed_providers(prefix, op):
            raise ValueError(f"{op['label']} ne prend pas en charge {target}.")
        country_ops[op_key] = target
        audit_details = {"scope": "operator", "countryCode": prefix, "operatorKey": op_key, "provider": target}
    else:
        if target not in {"paynora", "saspay", "manual"}:
            raise ValueError("Choisissez paynora, saspay ou manual pour basculer le pays.")
        changed = 0
        for op in entry["operators"]:
            # Bulk switching a country between Paynora/SasPay preserves Wave CI/SN on manual
            # unless the admin explicitly switches the Wave row individually.
            if target in PROVIDERS and prefix in {"+225", "+221"} and op["key"] == "wave" and country_ops.get("wave") == "manual":
                continue
            if target in _allowed_providers(prefix, op):
                country_ops[op["key"]] = target
                changed += 1
        if changed == 0:
            raise ValueError(f"{entry['name']} n’est pas disponible sur {target}.")
        audit_details = {"scope": "country", "countryCode": prefix, "provider": target, "updatedOperators": changed}

    import admin_api
    admin_api.audit(cur, actor, RESOURCE_KIND, {**audit_details, "operators": updated})
    return {"ok": True, **admin_state(cur)}


def network_routed_to(prefix, provider_name, network_id, cur=None):
    """Return True if (prefix, network_id) is currently routed to provider_name."""
    entry = BY_PREFIX.get(prefix)
    if not entry or provider_name not in PROVIDERS:
        return False
    routing = effective_map(cur)
    country_ops = routing.get(prefix, {})
    for op in entry["operators"]:
        if op.get(provider_name) == network_id:
            return country_ops.get(op["key"]) == provider_name
    return False


def manual_channel_allowed(prefix, operator_name, cur=None):
    """Return True when a configured admin manual channel is allowed under current routing."""
    routing = effective_map(cur)
    country_ops = routing.get(prefix)
    if not country_ops:
        return True
    name = str(operator_name or "").casefold()
    if prefix == "+227":
        return country_ops.get("airtel") == "manual"
    if prefix in {"+225", "+221"} and "wave" in name:
        return country_ops.get("wave") == "manual"
    return False


def resolve_channels(prefix, cur=None):
    """Build the ordered automatic channel list for a customer's country according to live routing."""
    entry = BY_PREFIX.get(prefix)
    if not entry:
        return {
            "channels": [],
            "automaticProvider": None,
            "paymentEnvironment": None,
            "automaticUnavailable": False,
        }
    routing = effective_map(cur)
    country_ops = routing.get(prefix, {})
    needs_paynora = any(country_ops.get(op["key"]) == "paynora" for op in entry["operators"])
    needs_saspay = any(country_ops.get(op["key"]) == "saspay" for op in entry["operators"])

    paynora_ok = paynora_client.configured()
    paynora_by_id = {ch["id"]: ch for ch in paynora_client.channels(prefix)} if (needs_paynora and paynora_ok) else {}

    saspay_by_id = {}
    saspay_unavailable = False
    if needs_saspay:
        if not saspay_client.configured():
            saspay_unavailable = True
        else:
            try:
                saspay_by_id = {
                    code: {k: v for k, v in row.items() if k not in {"countryUuid", "networkUuid"}}
                    for code, row in saspay_client.catalog().items()
                }
            except saspay_client.ProviderError:
                saspay_unavailable = True

    channels = []
    used_providers = set()
    for op in entry["operators"]:
        chosen = country_ops.get(op["key"])
        if chosen == "paynora" and op["paynora"] and op["paynora"] in paynora_by_id:
            channels.append(paynora_by_id[op["paynora"]])
            used_providers.add("paynora")
        elif chosen == "saspay" and op["saspay"] and op["saspay"] in saspay_by_id:
            channels.append(saspay_by_id[op["saspay"]])
            used_providers.add("saspay")

    unavailable = (needs_paynora and not paynora_ok) or saspay_unavailable
    if len(used_providers) == 1:
        auto_provider = next(iter(used_providers))
    elif len(used_providers) > 1:
        auto_provider = "mixed"
    else:
        auto_provider = None

    env = None
    if auto_provider == "paynora" and paynora_ok:
        env = "test" if paynora_client.test_mode() else "live"
    elif auto_provider == "saspay" and saspay_client.configured():
        env = saspay_client.environment()
    elif auto_provider == "mixed":
        env = "live"

    return {
        "channels": channels,
        "automaticProvider": auto_provider,
        "paymentEnvironment": env,
        "automaticUnavailable": unavailable and not channels,
    }

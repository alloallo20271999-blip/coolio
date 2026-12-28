"""Serve original administration assets, never the bundle's server/private files.

Reading the original ZIP avoids reformatting or patching the supplied JavaScript.
The entry point also loads a separate responsive layout adapter.
"""

from functools import lru_cache
import os
import re
from pathlib import Path
from zipfile import ZipFile

ARCHIVE = Path(__file__).resolve().parent / "attached_assets/aeronova-administration-complete_1792229186027.zip"
PREFIX = "aeronova-admin/"
def _path_configuration():
    """Return a route and a safe diagnostic, never echo rejected secret input."""
    value = os.getenv("ADMIN_SECRET_PATH", "").strip().strip("/")
    if not value:
        return "", "Le chemin est absent."
    if "://" in value or "/" in value:
        return "", "Le chemin contient une adresse complète ou un sous-dossier. Saisir uniquement le segment privé."
    if value.casefold() == "omarshark-junior-panam":
        return "", "L’ancien chemin public ne peut pas être réutilisé."
    if not 20 <= len(value) <= 96:
        return "", "Le chemin doit contenir entre 20 et 96 caractères."
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{19,95}", value):
        return "", "Utiliser uniquement des lettres sans accent, chiffres, tirets ou underscores, en commençant par une lettre ou un chiffre."
    return value, None


def configured_path():
    """No public default or alias when the private route is unconfigured."""
    return _path_configuration()[0]


ADMIN_PATH, ADMIN_PATH_ERROR = _path_configuration()
ADMIN_ROUTE = "/" + ADMIN_PATH if ADMIN_PATH else None
ADMIN_SCRIPTS = {
    "general.js": "admin.js",
    "transaction-history.js": "transaction-history.js",
    "user-maintenance.js": "user-maintenance.js",
    "user-search.js": "user-search.js",
    "support-inbox.js": "support-inbox.js",
}
ADMIN_STYLES = {
    "styles.css": "admin.css",
    "runtime.css": "runtime.css",
    "admin-credit.css": "admin-credit.css",
    "history.css": "history.css",
}
COMPAT_LINK = b'<link rel="stylesheet" href="/admin-ui/import-compat.css?v=1">'


@lru_cache(maxsize=100)
def browser_asset(route):
    if route in {"/admin-ui/password-reset.js", "/admin-ui/password-reset.css"}:
        suffix = route.rsplit(".", 1)[1]
        asset = Path(__file__).resolve().parent / ("pages/admin-password-reset." + suffix)
        return asset.read_bytes(), ("text/javascript" if suffix == "js" else "text/css") + "; charset=utf-8"
    if route in {"/admin-ui/payment-routing.js", "/admin-ui/payment-routing.css"}:
        suffix = route.rsplit(".", 1)[1]
        asset = Path(__file__).resolve().parent / ("pages/admin-payment-routing." + suffix)
        return asset.read_bytes(), ("text/javascript" if suffix == "js" else "text/css") + "; charset=utf-8"
    if route in {"/admin-ui/smsgate.js", "/admin-ui/smsgate.css"}:
        suffix = route.rsplit(".", 1)[1]
        asset = Path(__file__).resolve().parent / ("pages/admin-smsgate." + suffix)
        return asset.read_bytes(), ("text/javascript" if suffix == "js" else "text/css") + "; charset=utf-8"
    if route in {"/admin-ui/transaction-trace.js", "/admin-ui/transaction-trace.css"}:
        suffix = route.rsplit(".", 1)[1]
        asset = Path(__file__).resolve().parent / ("pages/admin-transaction-trace." + suffix)
        return asset.read_bytes(), ("text/javascript" if suffix == "js" else "text/css") + "; charset=utf-8"
    if route in {"/admin-ui/customer-reset.js", "/admin-ui/customer-reset.css"}:
        suffix = "js" if route.endswith(".js") else "css"
        asset = Path(__file__).resolve().parent / ("pages/admin-customer-reset." + suffix)
        return asset.read_bytes(), ("text/javascript" if suffix == "js" else "text/css") + "; charset=utf-8"
    if route == "/admin-ui/today-withdrawals.js":
        script = Path(__file__).resolve().parent / "pages/admin-today-withdrawals.js"
        return script.read_bytes(), "text/javascript; charset=utf-8"
    if route == "/admin-ui/copy-receiver.js":
        script = Path(__file__).resolve().parent / "pages/admin-copy-receiver.js"
        return script.read_bytes(), "text/javascript; charset=utf-8"
    if route == "/admin-ui/import-compat.css":
        stylesheet = Path(__file__).resolve().parent / "pages/admin-import-compat.css"
        return stylesheet.read_bytes(), "text/css; charset=utf-8"
    member = None
    content_type = None
    if ADMIN_ROUTE and route in {ADMIN_ROUTE, ADMIN_ROUTE + "/"}:
        member, content_type = "administration/index.html", "text/html; charset=utf-8"
    elif route.startswith("/admin-ui/"):
        name = route.removeprefix("/admin-ui/")
        if name in ADMIN_SCRIPTS:
            member = "administration/" + ADMIN_SCRIPTS[name]
            content_type = "text/javascript; charset=utf-8"
        elif name in ADMIN_STYLES:
            member = "administration/styles/" + ADMIN_STYLES[name]
            content_type = "text/css; charset=utf-8"
    elif route.startswith("/sprite-assets/"):
        name = route.removeprefix("/sprite-assets/")
        suffix = Path(name).suffix
        # The ZIP is a source bundle, not a directory to serve indiscriminately.
        if "/" not in name and "\\" not in name and suffix in {".css", ".svg", ".png", ".webp"}:
            member = "sprite-assets/" + name
            content_type = {
                ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml",
                ".png": "image/png", ".webp": "image/webp",
            }[suffix]
        elif name == "stripe-pay-brand.js":
            member, content_type = "sprite-assets/" + name, "text/javascript; charset=utf-8"
    if not member:
        return None
    with ZipFile(ARCHIVE) as bundle:
        try:
            info = bundle.getinfo(PREFIX + member)
        except KeyError:
            return None
        if info.file_size > 2_000_000:
            return None
        body = bundle.read(info)
        if member == "administration/index.html":
            body = body.replace(b"</head>", b'<link rel="stylesheet" href="/admin-ui/password-reset.css?v=1"></head>', 1)
            body = body.replace(b"</body>", b'<script src="/admin-ui/password-reset.js?v=1" defer></script></body>', 1)
            body = body.replace(b"</head>", b'<link rel="stylesheet" href="/admin-ui/payment-routing.css?v=1"></head>', 1)
            body = body.replace(b"</body>", b'<script src="/admin-ui/payment-routing.js?v=1" defer></script></body>', 1)
            body = body.replace(b"</head>", b'<link rel="stylesheet" href="/admin-ui/smsgate.css?v=1"></head>', 1)
            body = body.replace(b"</body>", b'<script src="/admin-ui/smsgate.js?v=1" defer></script></body>', 1)
            body = body.replace(b"</head>", b'<link rel="stylesheet" href="/admin-ui/transaction-trace.css?v=1"></head>', 1)
            body = body.replace(b"</body>", b'<script src="/admin-ui/transaction-trace.js?v=1" defer></script></body>', 1)
            # Add a separate layout adapter, leaving every original asset intact.
            body = body.replace(b"</head>", COMPAT_LINK + b"</head>", 1)
            body = body.replace(b"</body>", b'<script src="/admin-ui/today-withdrawals.js?v=2"></script></body>', 1)
            body = body.replace(b"</body>", b'<script src="/admin-ui/copy-receiver.js?v=1" defer></script></body>', 1)
            body = body.replace(b"</head>", b'<link rel="stylesheet" href="/admin-ui/customer-reset.css?v=2"></head>', 1)
            body = body.replace(b"</body>", b'<script src="/admin-ui/customer-reset.js?v=1" defer></script></body>', 1)
        return body, content_type

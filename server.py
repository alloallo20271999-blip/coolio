"""Serve the NARKE pages and an authenticated application API."""

import json
import threading
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer as BaseThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

import auth_backend
import admin_assets
import admin_api
import sonarapay_payments
import sonarapay_client
import saspay_client
import saspay_payments
import saspay_webhooks
import paynora_client
import paynora_payments
import manual_deposits
import api_limits
from platform_brand import with_narke_brand

ROOT = Path(__file__).resolve().parent
SESSION_COOKIE = "shineray_session"


class ThreadingHTTPServer(BaseThreadingHTTPServer):
    """Bound socket/thread consumption, including slow unauthenticated clients."""
    request_queue_size = 64

    def __init__(self, *args, **kwargs):
        self._slots = threading.BoundedSemaphore(48)
        super().__init__(*args, **kwargs)

    def process_request(self, request, client_address):
        if not self._slots.acquire(blocking=False):
            try:
                request.settimeout(1)
                request.sendall(b"HTTP/1.1 503 Service Unavailable\r\n"
                                b"Connection: close\r\nContent-Length: 0\r\nRetry-After: 1\r\n\r\n")
            except OSError:
                pass
            finally:
                self.shutdown_request(request)
            return
        try:
            super().process_request(request, client_address)
        except Exception:
            self._slots.release()
            raise

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self._slots.release()


def strict_json_object(pairs):
    value = {}
    for key, item in pairs:
        if key in value:
            raise ValueError("Duplicate JSON field")
        value[key] = item
    return value


def reject_json_constant(_value):
    raise ValueError("Non-finite JSON number")


PAGES = {
    "/": "connexion",
    "/accueil": "page_d_accueil_shineray",
    "/projet": "projet_mes_produits_shineray",
    "/equipe": "quipe_parrainage_shineray",
    "/compte": "mon_compte_le_mien_shineray",
    "/notifications": "notification_de_la_plateforme_shineray",
    "/connexion": "connexion",
    "/inscription": "inscription",
}
MORE_PAGES = {
    "/produits": "produits.html",
    "/missions": "missions.html",
    "/tasks": "missions.html",
    "/missions-vip": "missions-vip.html",
    "/checkin": "checkin.html",
    "/password": "password.html",
    "/administration-depots": "administration-depots.html",
    "/choisir-operateur": "choisir-operateur.html",
    "/paiement-auto": "paynora-checkout.html",
    "/paynora-checkout": "paynora-checkout.html",
    "/confirmation-depot": "confirmation-depot.html",
    "/mon-equipe": "mon-equipe.html",
    "/financement": "financement.html",
    "/recharger": "recharger.html",
    "/retrait": "retrait.html",
    "/historique-recharges": "historique-recharges.html",
    "/historique-retraits": "historique-retraits.html",
    "/gestion-compte-bancaire": "gestion-compte-bancaire.html",
    "/ajouter-compte-retrait": "ajouter-compte-retrait.html",
    "/a-propos": "a-propos.html",
    "/regles": "regles.html",
    "/service-client": "service-client.html",
}
STATIC_FILES = {
    "/pages/assets/wave-logo.png": ("pages/assets/wave-logo.png", "image/png"),
    "/pages/kraken-wave.css": ("pages/kraken-wave.css", "text/css; charset=utf-8"),
    "/pages/kraken-wave.js": ("pages/kraken-wave.js", "text/javascript; charset=utf-8"),
    "/pages/assets/kraken/kw-amount.svg": ("pages/assets/kraken/kw-amount.svg", "image/svg+xml"),
    "/pages/assets/kraken/kw-method.svg": ("pages/assets/kraken/kw-method.svg", "image/svg+xml"),
    "/pages/assets/kraken/kw-field.svg": ("pages/assets/kraken/kw-field.svg", "image/svg+xml"),
    "/pages/assets/kraken/kw-cta.svg": ("pages/assets/kraken/kw-cta.svg", "image/svg+xml"),
    "/pages/assets/kraken/kw-merchant.svg": ("pages/assets/kraken/kw-merchant.svg", "image/svg+xml"),
    "/pages/assets/kraken/kw-info.svg": ("pages/assets/kraken/kw-info.svg", "image/svg+xml"),
    "/pages/assets/kraken/kw-verify.svg": ("pages/assets/kraken/kw-verify.svg", "image/svg+xml"),
    "/pages/assets/kraken/kw-warning.svg": ("pages/assets/kraken/kw-warning.svg", "image/svg+xml"),
    "/pages/assets/kraken/wave-scene-1.jpg": ("pages/assets/kraken/wave-scene-1.jpg", "image/jpeg"),
    "/pages/assets/kraken/wave-scene-2.jpg": ("pages/assets/kraken/wave-scene-2.jpg", "image/jpeg"),
    "/pages/missions-kraken.css": ("pages/missions-kraken.css", "text/css; charset=utf-8"),
    "/pages/assets/kraken/ms-pill.svg": ("pages/assets/kraken/ms-pill.svg", "image/svg+xml"),
    "/pages/assets/kraken/ms-pill-active.svg": ("pages/assets/kraken/ms-pill-active.svg", "image/svg+xml"),
    "/pages/assets/kraken/ms-summary.svg": ("pages/assets/kraken/ms-summary.svg", "image/svg+xml"),
    "/pages/assets/kraken/ms-card.svg": ("pages/assets/kraken/ms-card.svg", "image/svg+xml"),
    "/pages/depot.css": ("pages/depot.css", "text/css; charset=utf-8"),
    "/pages/assets/kraken/depot-scene.jpg": ("pages/assets/kraken/depot-scene.jpg", "image/jpeg"),
    **{
        f"/pages/assets/btl-montserrat-{weight}.ttf":
            (f"pages/assets/btl-montserrat-{weight}.ttf", "font/ttf")
        for weight in (400, 500, 600, 700, 800, 900)
    },
    "/pages/assets/btl-logo.svg": ("pages/assets/btl-logo.svg", "image/svg+xml"),
    "/pages/assets/lumen-logo.svg": ("pages/assets/lumen-logo.svg", "image/svg+xml"),
    "/pages/assets/lumen-favicon.ico": ("pages/assets/lumen-favicon.ico", "image/x-icon"),
    "/pages/assets/lumen-favicon.png": ("pages/assets/lumen-favicon.png", "image/png"),
    "/pages/assets/lumen-icon-180.png": ("pages/assets/lumen-icon-180.png", "image/png"),
    "/pages/assets/lumen-icon-192.png": ("pages/assets/lumen-icon-192.png", "image/png"),
    "/pages/assets/lumen-icon-512.png": ("pages/assets/lumen-icon-512.png", "image/png"),
    "/pages/assets/kraken-logo.svg": ("pages/assets/kraken-logo.svg", "image/svg+xml"),
    "/pages/assets/kraken-favicon.png": ("pages/assets/kraken-favicon.png", "image/png"),
    "/pages/assets/kraken-icon-180.png": ("pages/assets/kraken-icon-180.png", "image/png"),
    "/pages/assets/kraken-icon-192.png": ("pages/assets/kraken-icon-192.png", "image/png"),
    "/pages/assets/kraken-icon-512.png": ("pages/assets/kraken-icon-512.png", "image/png"),
    **{
        f"/pages/assets/kraken/{name}": (f"pages/assets/kraken/{name}", "image/png")
        for name in (
            "octopus-auth-top.png", "octopus-auth-bottom.png", "octopus-accueil.png",
            "bg-caustic-nacre.png", "shell-pointage-3d.png", "shell-scallop-3d.png",
            "accueil-bg-aquatic.png", "accueil-balance-glass.png", "accueil-drones-glass.png",
            "accueil-pointage-glass.png", "accueil-aide-glass.png", "accueil-member-glass.png",
            "accueil-wing-left.png", "accueil-wing-right.png", "accueil-orb-crystal.png",
            "produits-card-a-glass.png", "produits-card-b-glass.png",
            "moi-balance-shell.png", "moi-details-bar.png", "moi-missions-card.png",
            "moi-shell-scallop.png", "moi-account-card.png", "moi-nav-wave.png",
            "equipe-hero-sculpt.png", "equipe-invite-shell.png", "equipe-lotus-crystal.png",
            "equipe-filleuls-shell.png", "equipe-avatar-orb.png",
            "pointage-hero-monumental.png", "pointage-seabed-bottom.png", "pointage-pointer-btn.png",
            "ocean-scene-clean.png", "pointage-shell-wings.png", "pointage-canvas-clean.png",
            "auth-signup-canvas.png", "auth-login-canvas.png",
            "country-sheet-canvas.png", "country-sheet-glass-cutout.png",
            "buy-modal-canvas.png", "buy-modal-glass-cutout.png",
            "depot-canvas-clean.png", "retrait-canvas-clean.png",
            "depot-drone-wallet-cutout.png", "retrait-drone-wallet-cutout.png",
            "drone-pointage.png", "compass-art.png",
            "pearl-3d.png", "icon-3d-coins.png", "auth-scene-3d.png", "sheet-glass-3d.png",
            "octopus-corner.png", "octopus-team.png", "drone-accueil.png",
            "drone-horizon.png", "drone-patio.png", "drone-mes-produits.png",
            "drone-horizon-cutout.png", "drone-patio-cutout.png", "drone-mes-produits-cutout.png",
            "drone-accueil-cutout.png", "drone-headset-cutout.png", "drone-coins-cutout.png",
            "drone-smartphone-cutout.png",
            "drone-envelope.png", "drone-headset.png", "drone-coins.png",
            "drone-smartphone.png", "hero-depot-art.png", "hero-retrait-art.png",
            "scene-pointage-top.png", "empty-shell-drone.png", "compass-missions.png",
            "corals-bottom.png", "icon-3d-calendar.png", "icon-3d-headset.png",
            "icon-3d-people.png", "icon-3d-wallet.png", "icon-3d-giftbox.png",
            "icon-3d-shield.png", "nav-orb.png",
        )
    },
    "/pages/assets/sct-logo.svg": ("pages/assets/sct-logo.svg", "image/svg+xml"),
    "/pages/assets/scooter-auth-hero.png": ("pages/assets/scooter-auth-hero.png", "image/png"),
    "/pages/assets/scooter-auth-cutout.png": ("pages/assets/scooter-auth-cutout.png", "image/png"),
    "/pages/assets/sct-orange-scooter.png": ("pages/assets/sct-orange-scooter.png", "image/png"),
    "/pages/assets/sct-orange-rider.png": ("pages/assets/sct-orange-rider.png", "image/png"),
    "/pages/assets/sct-night-skyline.png": ("pages/assets/sct-night-skyline.png", "image/png"),
    "/pages/assets/sct-black-maxi.png": ("pages/assets/sct-black-maxi.png", "image/png"),
    "/pages/assets/sct-orange-scooter.webp": ("pages/assets/sct-orange-scooter.webp", "image/webp"),
    "/pages/assets/sct-orange-rider.webp": ("pages/assets/sct-orange-rider.webp", "image/webp"),
    "/pages/assets/sct-night-skyline.webp": ("pages/assets/sct-night-skyline.webp", "image/webp"),
    "/pages/assets/sct-black-maxi.webp": ("pages/assets/sct-black-maxi.webp", "image/webp"),
    "/pages/assets/lumen-villa-auth.webp": ("pages/assets/lumen-villa-auth.webp", "image/webp"),
    "/pages/assets/lumen-villa-pointage.webp": ("pages/assets/lumen-villa-pointage.webp", "image/webp"),
    "/pages/assets/lumen-villa-accueil.webp": ("pages/assets/lumen-villa-accueil.webp", "image/webp"),
    "/pages/assets/lumen-villa-horizon.webp": ("pages/assets/lumen-villa-horizon.webp", "image/webp"),
    "/pages/assets/lumen-villa-patio.webp": ("pages/assets/lumen-villa-patio.webp", "image/webp"),
    "/pages/assets/lumen-villa-modal.webp": ("pages/assets/lumen-villa-modal.webp", "image/webp"),
    "/pages/assets/lumen-villa-espace.webp": ("pages/assets/lumen-villa-espace.webp", "image/webp"),
    "/pages/assets/lumen-villa-missions.webp": ("pages/assets/lumen-villa-missions.webp", "image/webp"),
    "/pages/assets/lumen-service-reception.webp": ("pages/assets/lumen-service-reception.webp", "image/webp"),
    "/pages/assets/lumen-history-arch.webp": ("pages/assets/lumen-history-arch.webp", "image/webp"),
    "/pages/assets/lumen-retrait-pillar.webp": ("pages/assets/lumen-retrait-pillar.webp", "image/webp"),
    "/pages/assets/lumen-retrait-villa.webp": ("pages/assets/lumen-retrait-villa.webp", "image/webp"),
    "/pages/assets/lumen-depot-villa.webp": ("pages/assets/lumen-depot-villa.webp", "image/webp"),
    "/pages/assets/lumen-solde-villa.webp": ("pages/assets/lumen-solde-villa.webp", "image/webp"),
    "/pages/assets/lumen-wave-villa.webp": ("pages/assets/lumen-wave-villa.webp", "image/webp"),
    "/pages/btl.css": ("pages/btl.css", "text/css; charset=utf-8"),
    "/pages/lumen-theme.css": ("pages/lumen-theme.css", "text/css; charset=utf-8"),
    "/pages/kraken-theme.css": ("pages/kraken-theme.css", "text/css; charset=utf-8"),
    "/pages/sct-theme.css": ("pages/sct-theme.css", "text/css; charset=utf-8"),
    "/pages/sct-screens.css": ("pages/sct-screens.css", "text/css; charset=utf-8"),
    "/pages/btl-auth.css": ("pages/btl-auth.css", "text/css; charset=utf-8"),
    "/pages/btl-notice.css": ("pages/btl-notice.css", "text/css; charset=utf-8"),
    "/pages/btl-finance.css": ("pages/btl-finance.css", "text/css; charset=utf-8"),
    "/pages/btl-ui.js": ("pages/btl-ui.js", "text/javascript; charset=utf-8"),
    "/pages/narke-suite.css": ("pages/narke-suite.css", "text/css; charset=utf-8"),
    "/pages/narke-wallet-form.css": ("pages/narke-wallet-form.css", "text/css; charset=utf-8"),
    "/pages/narke-suite.js": ("pages/narke-suite.js", "text/javascript; charset=utf-8"),
    "/pages/missions.js": ("pages/missions.js", "text/javascript; charset=utf-8"),
    "/pages/missions.css": ("pages/missions.css", "text/css; charset=utf-8"),
    "/pages/checkin.css": ("pages/checkin.css", "text/css; charset=utf-8"),
    "/pages/checkin.js": ("pages/checkin.js", "text/javascript; charset=utf-8"),
    "/favicon.ico": ("pages/assets/kraken-favicon.png", "image/png"),
    "/favicon.png": ("pages/assets/kraken-favicon.png", "image/png"),
    "/apple-touch-icon.png": ("pages/assets/kraken-icon-180.png", "image/png"),
    "/apple-touch-icon-precomposed.png": ("pages/assets/kraken-icon-180.png", "image/png"),
    "/admin-favicon.ico": ("pages/assets/narke-favicon.ico", "image/x-icon"),
    "/admin-apple-touch-icon.png": ("pages/assets/narke-apple-touch-icon.png", "image/png"),
    "/manifest.webmanifest": ("pages/manifest.webmanifest", "application/manifest+json"),
    "/pages/narke-brand.js": ("pages/narke-brand.js", "text/javascript; charset=utf-8"),
    "/pages/iveco-brand.js": ("pages/narke-brand.js", "text/javascript; charset=utf-8"),
    "/pages/narke-admin.css": ("pages/narke-admin.css", "text/css; charset=utf-8"),
    "/pages/gift-codes.js": ("pages/gift-codes.js", "text/javascript; charset=utf-8"),
    "/pages/gift-codes.css": ("pages/gift-codes.css", "text/css; charset=utf-8"),
    "/pages/form-controls.css": ("pages/form-controls.css", "text/css; charset=utf-8"),
    "/pages/admin-deposits.js": ("pages/admin-deposits.js", "text/javascript; charset=utf-8"),
    "/pages/deposit-flow.css": ("pages/deposit-flow.css", "text/css; charset=utf-8"),
    "/pages/iveco-payment.css": ("pages/iveco-payment.css", "text/css; charset=utf-8"),
    "/pages/iveco-confirmation.css": ("pages/iveco-confirmation.css", "text/css; charset=utf-8"),
    "/pages/deposit-flow.js": ("pages/deposit-flow.js", "text/javascript; charset=utf-8"),
    "/pages/payment-clipboard.js": ("pages/payment-clipboard.js", "text/javascript; charset=utf-8"),
    "/pages/togo-merchant.js": ("pages/togo-merchant.js", "text/javascript; charset=utf-8"),
    "/pages/togo-merchant.css": ("pages/togo-merchant.css", "text/css; charset=utf-8"),
    "/pages/merchant-reference.css": ("pages/merchant-reference.css", "text/css; charset=utf-8"),
    "/pages/sonarapay.js": ("pages/sonarapay.js", "text/javascript; charset=utf-8"),
    "/pages/saspay.js": ("pages/saspay.js", "text/javascript; charset=utf-8"),
    "/pages/saspay.css": ("pages/saspay.css", "text/css; charset=utf-8"),
    "/pages/paynora.js": ("pages/paynora.js", "text/javascript; charset=utf-8"),
    "/pages/paynora.css": ("pages/paynora.css", "text/css; charset=utf-8"),
    "/pages/paynora-checkout.css": ("pages/paynora-checkout.css", "text/css; charset=utf-8"),
    "/pages/paynora-checkout.js": ("pages/paynora-checkout.js", "text/javascript; charset=utf-8"),
    "/pages/deposit-i18n.js": ("pages/deposit-i18n.js", "text/javascript; charset=utf-8"),
    "/pages/records-reference.css": ("pages/records-reference.css", "text/css; charset=utf-8"),
    "/pages/narke-project.css": ("pages/narke-project.css", "text/css; charset=utf-8"),
    "/pages/records-reference.js": ("pages/records-reference.js", "text/javascript; charset=utf-8"),
    "/pages/payment-display-number.js": ("pages/payment-display-number.js", "text/javascript; charset=utf-8"),
    "/pages/auth-progress.js": ("pages/auth-progress.js", "text/javascript; charset=utf-8"),
    "/pages/member-reference.css": ("pages/member-reference.css", "text/css; charset=utf-8"),
    "/pages/member-pages-fixes.css": ("pages/member-pages-fixes.css", "text/css; charset=utf-8"),
    "/pages/password.js": ("pages/password.js", "text/javascript; charset=utf-8"),
    "/pages/iveco-about.css": ("pages/iveco-about.css", "text/css; charset=utf-8"),
    "/pages/team-reference.css": ("pages/team-reference.css", "text/css; charset=utf-8"),
    "/pages/home-reference.css": ("pages/home-reference.css", "text/css; charset=utf-8"),
    "/pages/home-reference.js": ("pages/home-reference.js", "text/javascript; charset=utf-8"),
    "/pages/account-kraken.js": ("pages/account-kraken.js", "text/javascript; charset=utf-8"),
    "/pages/home-ticker.js": ("pages/home-ticker.js", "text/javascript; charset=utf-8"),
    "/pages/payment-reference.css": ("pages/payment-reference.css", "text/css; charset=utf-8"),
    "/pages/narke-recharge.css": ("pages/narke-recharge.css", "text/css; charset=utf-8"),
    "/pages/narke-payment.css": ("pages/narke-payment.css", "text/css; charset=utf-8"),
    "/pages/narke-info.css": ("pages/narke-info.css", "text/css; charset=utf-8"),
    "/pages/narke-investments.js": ("pages/narke-investments.js", "text/javascript; charset=utf-8"),
    "/pages/payment-reference.js": ("pages/payment-reference.js", "text/javascript; charset=utf-8"),
    "/pages/account.css": ("pages/account.css", "text/css; charset=utf-8"),
    "/pages/notification.css": ("pages/notification.css", "text/css; charset=utf-8"),
    "/pages/country-picker.js": ("pages/country-picker.js", "text/javascript; charset=utf-8"),
    "/connexion/auth-panels.css": ("connexion/auth-panels.css", "text/css; charset=utf-8"),
    "/pages/pages.css": ("pages/pages.css", "text/css; charset=utf-8"),
    "/pages/pages.js": ("pages/pages.js", "text/javascript; charset=utf-8"),
    "/pages/notification.js": ("pages/notification.js", "text/javascript; charset=utf-8"),
    "/pages/team.js": ("pages/team.js", "text/javascript; charset=utf-8"),
}
PUBLIC_AUTH_PAGES = {"/", "/connexion", "/inscription"}

def with_form_controls(body, content_type):
    """Apply the same field behavior to every HTML route, including admin."""
    if content_type.startswith("text/html"):
        return body.replace(
            b"</head>",
            b'<link rel="stylesheet" href="/pages/form-controls.css?v=3"></head>',
            1,
        )
    return body


class Handler(BaseHTTPRequestHandler):
    server_version = "NARKE"
    sys_version = ""

    def setup(self):
        super().setup()
        self.connection.settimeout(15)

    def end_headers(self):
        self.send_header("Content-Security-Policy",
                         "base-uri 'self'; object-src 'none'; form-action 'self'; "
                         "frame-ancestors 'self' https://replit.com https://*.replit.com")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        self.send_header("Strict-Transport-Security", "max-age=31536000")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def do_HEAD(self):
        if urlsplit(self.path).path in {"/api/saspay/webhook", "/api/webhooks/saspay"}:
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return
        self.respond(send_body=False)

    def log_message(self, format, *args):
        # A private console address must not be copied into access logs.
        message = format % args
        if admin_assets.ADMIN_PATH:
            raw_path = getattr(self, "path", "")
            if raw_path and admin_assets.ADMIN_PATH in unquote(raw_path):
                message = message.replace(raw_path, "/[administration]")
            message = message.replace(admin_assets.ADMIN_PATH, "[administration]")
        super().log_message("%s", message)

    def do_GET(self):
        if urlsplit(self.path).path.startswith("/api/"):
            self.handle_api()
        else:
            self.respond()

    def do_POST(self):
        self.handle_api()

    def do_DELETE(self):
        self.handle_api()

    def do_PATCH(self):
        self.handle_api()

    def respond(self, send_body=True):
        route = unquote(urlsplit(self.path).path)
        imported = admin_assets.browser_asset(route)
        if imported:
            body, content_type = imported
            body = with_form_controls(body, content_type)
            body = with_narke_brand(body, content_type)
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Robots-Tag", "noindex, nofollow, noarchive")
            self.send_header("Referrer-Policy", "no-referrer")
            self.end_headers()
            if send_body:
                self.wfile.write(body)
            return
        file_path, content_type = self.resolve_file(route)
        if file_path is None or not file_path.is_file():
            self.send_error(404)
            return

        if route == "/administration-depots":
            try:
                with auth_backend.connect() as conn, conn.cursor() as cur:
                    admin_api.require_admin(cur, self)
            except auth_backend.AuthError:
                # Do not disclose the private address through a public alias.
                self._json(401, {"error": "Connexion administrateur requise."})
                return
            except Exception:
                self._json(503, {"error": "Vérification administrateur temporairement indisponible."})
                return
        elif route in PAGES or route in MORE_PAGES:
            try:
                user = auth_backend.get_user_for_session(self._session_token())
            except Exception:
                self._json(503, {"error": "Le service est temporairement indisponible."})
                return
            if route in PUBLIC_AUTH_PAGES and user:
                self._redirect("/accueil")
                return
            if route not in PUBLIC_AUTH_PAGES and not user:
                self._redirect("/connexion")
                return
            if route == "/" and user:
                self._redirect("/accueil")
                return

        try:
            body = file_path.read_bytes()
        except OSError:
            self.send_error(404)
            return
        body = with_form_controls(body, content_type)
        body = with_narke_brand(body, content_type)
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        self.end_headers()
        if send_body:
            self.wfile.write(body)

    def resolve_file(self, route):
        directory = PAGES.get(route)
        if directory:
            return ROOT / directory / "code.html", "text/html; charset=utf-8"
        if route in MORE_PAGES:
            return ROOT / "pages" / MORE_PAGES[route], "text/html; charset=utf-8"
        if route in STATIC_FILES:
            relative_path, content_type = STATIC_FILES[route]
            return ROOT / relative_path, content_type
        if route.startswith("/pages/assets/"):
            candidate = (ROOT / route.lstrip("/")).resolve()
            if candidate.is_relative_to(ROOT / "pages" / "assets") and candidate.name in {"empty-records.svg", "team-avatar.svg"}:
                return candidate, "image/svg+xml"
            if candidate.is_relative_to(ROOT / "pages" / "assets") and candidate.suffix in {".jpg", ".jpeg", ".png", ".webp"}:
                return candidate, {".png": "image/png", ".webp": "image/webp"}.get(candidate.suffix, "image/jpeg")
        if route == "/pages/reference.css":
            return ROOT / "pages/reference.css", "text/css; charset=utf-8"
        for folder in set(PAGES.values()):
            allowed_files = {
                "screen.png": "image/png",
            }
            if folder == "page_d_accueil_shineray":
                allowed_files["modern-suv-hero.jpg"] = "image/jpeg"
            if folder in {"connexion", "inscription"}:
                allowed_files.update({
                    "auth.css": "text/css; charset=utf-8",
                    "auth.js": "text/javascript; charset=utf-8",
                })
            if folder == "connexion":
                allowed_files["login.css"] = "text/css; charset=utf-8"
            for filename, media_type in allowed_files.items():
                if route == f"/{folder}/{filename}":
                    return ROOT / folder / filename, media_type
        return None, None

    def handle_api(self):
        route = unquote(urlsplit(self.path).path)
        if not route.startswith("/api/"):
            self._json(404, {"error": "Page introuvable."})
            return
        if route in {"/api/saspay/webhook", "/api/webhooks/saspay"}:
            # Provider authentication replaces browser cookies/CSRF on this route only.
            saspay_webhooks.handle(self)
            return
        if route == "/api/webhooks/smsgate":
            import smsgate_webhooks
            smsgate_webhooks.handle(self)
            return

        if route in {"/api/country-picker/config", "/api/countries"}:
            if self.command != "GET":
                self._json(405, {"error": "Méthode non autorisée."})
            elif route.endswith("/config"):
                self._json(200, {"countries_url": "/api/countries"})
            else:
                self._json(200, {"countries": [
                    {"code": code, "name": name, "phone_length": auth_backend.PHONE_LENGTHS[code]}
                    for code, name in auth_backend.COUNTRY_NAMES.items()
                ]})
            return

        if self.command not in {"GET", "HEAD"}:
            if not self._is_same_origin():
                self._json(403, {"error": "Requête refusée."})
                return

        if route in {"/api/auth/register", "/api/auth/login"}:
            if self.command != "POST":
                self._json(405, {"error": "Méthode non autorisée."})
                return
            payload = self._read_json()
            if payload is None:
                return
            allowed = {"country_code", "phone", "password"}
            allowed.add("referral_code" if route.endswith("/register") else "remember")
            if set(payload) - allowed:
                self._json(400, {"error": "Champs de requête inattendus."})
                return
            try:
                # The peer is the actual socket peer, never spoofable forwarded headers.
                api_limits.consume("register" if route.endswith("/register") else "login-peer",
                                   self.client_address[0],
                                   limit=120 if route.endswith("/register") else 180, seconds=900)
                if route.endswith("/register"):
                    token, user, session_days = auth_backend.register(
                        payload.get("country_code"),
                        payload.get("phone"),
                        payload.get("password"),
                        payload.get("referral_code", ""),
                    )
                    status = 201
                else:
                    token, user, session_days = auth_backend.login(
                        payload.get("country_code"),
                        payload.get("phone"),
                        payload.get("password"),
                        remember=payload.get("remember") is True,
                    )
                    status = 200
                self._json(
                    status,
                    {"user": user},
                    cookie=self._session_cookie(token, session_days),
                )
            except auth_backend.PhoneAlreadyRegistered:
                self._json(409, {"error": "Ce numéro possède déjà un compte."})
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
            except ValueError as exc:
                self._json(400, {"error": str(exc)})
            except Exception:
                self._json(503, {"error": "Impossible de créer la session pour le moment."})
            return

        if route == "/api/auth/logout":
            if self.command != "POST":
                self._json(405, {"error": "Méthode non autorisée."})
                return
            try:
                auth_backend.revoke_session(self._session_token())
                self._json(
                    200,
                    {"ok": True},
                    cookie=f"{SESSION_COOKIE}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax",
                )
            except Exception:
                self._json(503, {"error": "Impossible de fermer la session pour le moment."})
            return

        # Console authentication is independent of customer login and flags.
        if route.startswith("/api/admin/"):
            admin_api.handle(self, None, route)
            return

        try:
            user = auth_backend.get_user_for_session(self._session_token())
        except Exception:
            self._json(503, {"error": "Le service est temporairement indisponible."})
            return
        if not user:
            self._json(401, {"error": "Connexion requise."})
            return

        if self.command not in {"GET", "HEAD"}:
            try:
                api_limits.consume("member-write", user["id"], limit=60, seconds=60)
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
                return
            except Exception:
                self._json(503, {"error": "Vérification de sécurité temporairement indisponible."})
                return
        elif route.startswith(("/api/sonarapay/", "/api/saspay/")):
            try:
                api_limits.consume("payment-read", user["id"], limit=120, seconds=60)
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
                return
            except Exception:
                self._json(503, {"error": "Suivi temporairement indisponible."})
                return

        if route == "/api/me" and self.command == "GET":
            try:
                self._json(200, auth_backend.account_summary(user["id"]))
            except Exception:
                self._json(503, {"error": "Impossible de charger le compte."})
            return

        if route == "/api/checkin":
            if self.command not in {"GET", "POST"}:
                self._json(405, {"error": "Méthode non autorisée."})
                return
            try:
                import checkins
                result = (checkins.summary(user["id"]) if self.command == "GET"
                          else checkins.perform(user["id"]))
                self._json(200, result)
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
            except Exception:
                self._json(503, {"error": "Pointage temporairement indisponible. Réessayez sans risque de double crédit."})
            return

        if route in {"/api/missions", "/api/missions/claim"}:
            expected = "GET" if route == "/api/missions" else "POST"
            if self.command != expected:
                self._json(405, {"error": "Méthode non autorisée."})
                return
            body = self._read_json() if expected == "POST" else None
            if expected == "POST" and body is None:
                return
            try:
                import missions
                result = (missions.summary(user["id"]) if expected == "GET"
                          else missions.claim(user["id"], body))
                self._json(200, result)
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
            except Exception:
                self._json(503, {"error": "Missions indisponibles. Réessayez la même mission sans risque de double crédit."})
            return

        if route == "/api/gift-codes/redeem":
            if self.command != "POST":
                self._json(405, {"error": "Méthode non autorisée."})
                return
            body = self._read_json()
            if body is None:
                return
            try:
                import gift_codes
                self._json(200, gift_codes.redeem(user["id"], body))
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
            except Exception:
                self._json(503, {"error": "Impossible de valider le code pour le moment. Vous pouvez réessayer sans double crédit."})
            return

        if route == "/api/payment-channels/me":
            if self.command != "GET":
                self._json(405, {"error": "Méthode non autorisée."})
                return
            try:
                prefix = next((code for code in auth_backend.PHONE_LENGTHS
                               if user["phone"].startswith(code)), None)
                import payment_routing
                with auth_backend.connect() as connection, connection.cursor() as cursor:
                    routed = payment_routing.resolve_channels(prefix, cursor)
                    automatic_channels = routed["channels"]
                    automatic_provider = routed["automaticProvider"]
                    payment_environment = routed["paymentEnvironment"]
                    automatic_unavailable = routed["automaticUnavailable"]
                    cursor.execute("""SELECT id FROM shineray_sonarapay_orders
                        WHERE user_id=%s AND status NOT IN ('successful','failed')
                        AND credited_at IS NULL ORDER BY created_at LIMIT 1""", (user["id"],))
                    previous_order = cursor.fetchone()
                    pending_automatic = str(previous_order["id"]) if previous_order else None
                    cursor.execute("""SELECT id FROM shineray_saspay_orders WHERE user_id=%s
                        AND status IN ('new','pending','unknown','review') AND credited_at IS NULL
                        ORDER BY created_at LIMIT 1""", (user["id"],))
                    pending_saspay = cursor.fetchone()
                    cursor.execute("""SELECT id FROM shineray_paynora_orders WHERE user_id=%s
                        AND status IN ('new','pending','unknown','review') AND credited_at IS NULL
                        ORDER BY created_at LIMIT 1""", (user["id"],))
                    pending_paynora = cursor.fetchone()
                    cursor.execute(
                        """SELECT id,value FROM shineray_admin_resources
                           WHERE kind='channel' AND value->>'countryCode'=%s
                           AND value->'isActive'='true'::jsonb
                           ORDER BY COALESCE((value->>'sortOrder')::int,0),id""", (prefix,))
                    channels = [{
                        "id": row["id"],
                        **{key: row["value"].get(key, "") for key in
                           ("operatorName", "receiverNumber", "receiverName", "ussdTemplate",
                            "logoColor", "logoText", "logoUrl")},
                    } for row in cursor.fetchall()]
                    manual_channels = [
                        {**channel, "provider": "manual"} for channel in channels
                        if sonarapay_client.merchant_channel_enabled(prefix, channel["operatorName"])
                        and str(channel.get("receiverNumber") or "").strip()
                        and str(channel.get("receiverName") or "").strip()
                        and payment_routing.manual_channel_allowed(prefix, channel["operatorName"], cursor)
                    ]
                response_provider = ("mixed" if automatic_channels and manual_channels
                                     else automatic_provider or "manual")
                self._json(200, {**payment_routing.country_display(prefix),
                                 "phoneLength": auth_backend.PHONE_LENGTHS.get(prefix),
                                 "pendingAutomaticPaymentId": pending_automatic,
                                 "pendingSaspayPaymentId": str(pending_saspay["id"]) if pending_saspay else None,
                                  "pendingPaynoraPaymentId": str(pending_paynora["id"]) if pending_paynora else None,
                                 "automaticUnavailable": automatic_unavailable,
                                 "paymentEnvironment": payment_environment,
                                  "automaticProvider": automatic_provider,
                                  "provider": response_provider,
                                  "channels": automatic_channels + manual_channels})
            except Exception:
                self._json(503, {"error": "Impossible de charger les moyens de paiement."})
            return

        if route == "/api/withdrawals":
            if self.command != "POST":
                self._json(405, {"error": "Méthode non autorisée."})
                return
            body = self._read_json()
            if body is None:
                return
            import withdrawals
            try:
                self._json(201, {"withdrawal": withdrawals.submit(user["id"], body)})
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
            except ValueError as exc:
                self._json(400, {"error": str(exc)})
            except Exception:
                self._json(503, {"error": "Enregistrement non confirmé. Réessayez la même demande ou vérifiez votre historique."})
            return

        if route == "/api/manual-deposits":
            if self.command != "POST":
                self._json(405, {"error": "Méthode non autorisée."})
                return
            body = self._read_json()
            if body is None:
                return
            try:
                self._json(201, {"deposit": manual_deposits.submit(user, body)})
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
            except ValueError as exc:
                self._json(400, {"error": str(exc)})
            except Exception:
                self._json(503, {"error": "Enregistrement non confirmé. Réessayez la même demande, sans refaire le transfert."})
            return

        if paynora_payments.handle(self, user, route):
            return
        if saspay_payments.handle(self, user, route):
            return
        if sonarapay_payments.handle(self, user, route):
            return

        if route == "/api/team" and self.command == "GET":
            try:
                self._json(200, auth_backend.get_team(user["id"]))
            except Exception:
                self._json(503, {"error": "Impossible de charger l’équipe."})
            return

        if route == "/api/wallets":
            try:
                if self.command == "GET":
                    self._json(200, {"wallets": auth_backend.get_wallets(user["id"])})
                elif self.command == "POST":
                    payload = self._read_json()
                    if payload is not None:
                        self._json(201, {"wallet": auth_backend.add_wallet(
                            user["id"], payload.get("provider"), payload.get("phone"), payload.get("holder_name"))})
                else:
                    self._json(405, {"error": "Méthode non autorisée."})
            except ValueError as exc:
                self._json(400, {"error": str(exc)})
            except Exception:
                self._json(503, {"error": "Impossible de charger ou enregistrer le compte de retrait."})
            return

        if route.startswith("/api/wallets/") and self.command == "DELETE":
            try:
                deleted = auth_backend.delete_wallet(user["id"], int(route.rsplit("/", 1)[1]))
                self._json(200 if deleted else 404, {"ok": deleted})
            except ValueError:
                self._json(400, {"error": "Compte invalide."})
            except Exception:
                self._json(503, {"error": "Suppression impossible."})
            return

        if route == "/api/activity" and self.command == "GET":
            kind = parse_qs(urlsplit(self.path).query).get("kind", [None])[0]
            try:
                activities = auth_backend.get_activity(user["id"], kind)
                self._json(200, {"activities": activities[:100], "has_more": len(activities) > 100})
            except ValueError as exc:
                self._json(400, {"error": str(exc)})
            except Exception:
                self._json(503, {"error": "Impossible de charger l’historique pour le moment."})
            return

        if route == "/api/platform-ticker" and self.command == "GET":
            try:
                items = auth_backend.get_recent_platform_transactions(25)
                self._json(200, {"items": items})
            except Exception:
                self._json(503, {"error": "Fil des transactions indisponible."})
            return

        if route == "/api/products" and self.command == "GET":
            try:
                self._json(200, auth_backend.get_products(user["id"]))
            except Exception:
                self._json(503, {"error": "Impossible de charger vos produits pour le moment."})
            return

        if route == "/api/products/likes":
            import product_likes
            try:
                if self.command == "GET":
                    self._json(200, product_likes.get(user["id"]))
                elif self.command == "POST":
                    body = self._read_json()
                    if body is None:
                        return
                    self._json(200, product_likes.set_like(user["id"], body))
                else:
                    self._json(405, {"error": "Méthode non autorisée."})
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
            except ValueError as exc:
                self._json(400, {"error": str(exc)})
            except Exception:
                self._json(503, {"error": "Les J’aime sont temporairement indisponibles."})
            return

        if route == "/api/products/catalog" and self.command == "GET":
            import vip_purchases
            try:
                self._json(200, vip_purchases.available())
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
            except Exception:
                self._json(503, {"error": "Catalogue indisponible pour le moment."})
            return

        if route == "/api/products/purchase" and self.command == "POST":
            import vip_purchases
            body = self._read_json()
            if body is None:
                return
            try:
                self._json(200, vip_purchases.purchase(user["id"], body))
            except auth_backend.AuthError as exc:
                self._json(exc.status, {"error": exc.message})
            except ValueError as exc:
                self._json(400, {"error": str(exc)})
            except Exception:
                self._json(503, {"error": "Réponse d’achat indisponible. Vérifiez vos produits ou réessayez la même demande, sans créer un nouvel achat."})
            return

        if route in {"/api/demo-activity", "/api/payments"} and self.command == "POST":
            self._json(503, {"error": "Paiements indisponibles : aucun prestataire de paiement n’est connecté. Aucun montant n’a été débité ou crédité."})
            return

        self._json(404, {"error": "Page introuvable."})

    def _read_json(self):
        content_type = self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower()
        if content_type != "application/json":
            self._json(415, {"error": "Format de requête non pris en charge."})
            return None
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._json(400, {"error": "Requête invalide."})
            return None
        if length < 1 or length > 16_384:
            self._json(413 if length > 16_384 else 400, {"error": "Taille de requête invalide."})
            return None
        try:
            payload = json.loads(self.rfile.read(length), object_pairs_hook=strict_json_object,
                                 parse_constant=reject_json_constant)
        except (ValueError, UnicodeDecodeError, RecursionError):
            self._json(400, {"error": "Requête invalide."})
            return None
        if not isinstance(payload, dict):
            self._json(400, {"error": "Requête invalide."})
            return None
        return payload

    def _is_same_origin(self):
        origin = self.headers.get("Origin")
        host = self.headers.get("Host", "").lower()
        if not origin or not host:
            return False
        parsed = urlsplit(origin)
        return parsed.scheme in {"http", "https"} and parsed.netloc.lower() == host

    def _session_token(self):
        cookie = SimpleCookie()
        try:
            cookie.load(self.headers.get("Cookie", ""))
            morsel = cookie.get(SESSION_COOKIE)
            return morsel.value if morsel else None
        except Exception:
            return None

    @staticmethod
    def _session_cookie(token, session_days):
        max_age = session_days * 24 * 60 * 60
        return f"{SESSION_COOKIE}={token}; Max-Age={max_age}; Path=/; HttpOnly; Secure; SameSite=Lax"

    def _json(self, status, payload, cookie=None):
        body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(body)

    def _redirect(self, target):
        self.send_response(302)
        self.send_header("Location", target)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()


if __name__ == "__main__":
    auth_backend.ensure_country_constraints()
    sonarapay_payments.start_reconciliation()
    saspay_payments.start_reconciliation()
    paynora_payments.start_reconciliation()
    import product_income
    product_income.start()
    print("Scooter listening on 0.0.0.0:5000", flush=True)
    ThreadingHTTPServer(("0.0.0.0", 5000), Handler).serve_forever()

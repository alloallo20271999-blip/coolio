"""Scooter member presentation; administration and financial contracts stay intact."""

from html import escape
from html.parser import HTMLParser
import re

BRAND_SCRIPT = b'<script src="/pages/narke-brand.js?v=kraken-1" defer></script>'
LUMEN_FONTS = (
    b'<link rel="preconnect" href="https://fonts.googleapis.com">'
    b'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    b'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500&display=swap">'
)
MEMBER_PRESENTATION = (
    LUMEN_FONTS
    + b'<link rel="stylesheet" href="/pages/lumen-theme.css?v=lumen-14">'
    + b'<link rel="stylesheet" href="/pages/kraken-theme.css?v=kraken-18">'
    + b'<script src="/pages/btl-ui.js?v=kraken-1" defer></script>'
)
LEGACY_MEMBER_PRESENTATION = (
    b'<link rel="stylesheet" href="/pages/btl.css?v=sct-1">'
    b'<link rel="stylesheet" href="/pages/sct-theme.css?v=sct-7">'
    b'<link rel="stylesheet" href="/pages/sct-screens.css?v=sct-17">'
    b'<script src="/pages/btl-ui.js?v=kraken-1" defer></script>'
)
FAVICON_LINKS = (
    b'<link rel="icon" type="image/png" sizes="64x64" href="/pages/assets/kraken-favicon.png?v=kraken-2">'
    b'<link rel="shortcut icon" type="image/png" href="/pages/assets/kraken-favicon.png?v=kraken-2">'
    b'<link rel="apple-touch-icon" sizes="180x180" href="/pages/assets/kraken-icon-180.png?v=kraken-2">'
)
ADMIN_FAVICON_LINKS = (
    b'<link rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48 64x64" href="/admin-favicon.ico?v=ebike-logo-2">'
    b'<link rel="icon" type="image/png" sizes="64x64" href="/pages/assets/narke-favicon.png?v=ebike-logo-2">'
    b'<link rel="apple-touch-icon" sizes="180x180" href="/admin-apple-touch-icon.png?v=ebike-logo-2">'
)
BRAND_META = (
    b'<meta name="theme-color" content="#580974">'
    b'<meta name="application-name" content="KRAKEN">'
    b'<meta name="apple-mobile-web-app-title" content="KRAKEN">'
    b'<meta property="og:site_name" content="KRAKEN">'
    b'<meta property="og:type" content="website">'
    b'<link rel="manifest" href="/manifest.webmanifest?v=kraken1">'
)
LEGACY_BRAND = re.compile(r"\b(?:LUMEN(?:\s+Immobilier)?|E[\s-]*BIKE(?:\s+PRO)?|NARKE(?:\s+Industries?)?|IVECO|SHINERAY|SWM|Sprite|AERONOVA|Valhalla|SCT\s+Scooter|Scooter)\b", re.I)
MEMBER_BRAND = "KRAKEN"
LOGOS = {
    "/pages/assets/iveco-auth-logo.png": "/pages/assets/kraken-logo.svg",
    "/pages/assets/iveco-logo.png": "/pages/assets/kraken-logo.svg",
    "/pages/assets/lumen-logo.svg": "/pages/assets/kraken-logo.svg",
}


def brand_text(value, brand=MEMBER_BRAND):
    value = re.sub(r"\b(?:iveco|narke)\s*pay\b", "Paiement " + brand, value, flags=re.I)
    if brand == MEMBER_BRAND:
        value = re.sub(r"\bBTL\b", brand, value, flags=re.I)
    value = LEGACY_BRAND.sub(brand, value)
    return re.sub(re.escape(brand) + r"(?:\s*[—–·|]\s*" + re.escape(brand) + ")+",
                  brand, value, flags=re.I)


class BrandHTML(HTMLParser):
    """Only transform presentation, not identifiers, input values or embedded code."""

    def __init__(self, brand=MEMBER_BRAND):
        super().__init__(convert_charrefs=False)
        self.parts = []
        self.excluded = []
        self.in_title = False
        self.title = []
        self.description = None
        self.brand = brand

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "script" and values.get("src", "").split("?")[0] in {
            "/pages/iveco-brand.js", "/pages/narke-brand.js", "/pages/btl-ui.js",
        }:
            self.excluded.append("brand-script")
            return
        if tag == "link" and values.get("rel", "").lower() in {
            "icon", "shortcut icon", "apple-touch-icon", "apple-touch-icon-precomposed", "manifest",
        }:
            return
        if tag == "link" and (values.get("href") or "").split("?")[0] == "/pages/narke-admin.css":
            return
        if tag == "link" and (values.get("href") or "").split("?")[0] == "/pages/btl.css":
            return
        if tag == "meta":
            name = values.get("name", "").lower()
            prop = values.get("property", "").lower()
            if name in {"theme-color", "application-name", "apple-mobile-web-app-title"} or prop in {
                "og:site_name", "og:type", "og:title", "og:description",
            }:
                return
            if name == "description":
                self.description = brand_text(values.get("content", ""), self.brand)
                return
        raw = self.get_starttag_text()
        if tag == "html" and values.get("data-platform-theme"):
            # The archived presentation package scopes its obsolete silver
            # theme to this attribute. Switch only its presentation namespace.
            raw = re.sub(r'(\bdata-platform-theme\s*=\s*)(["\'])(.*?)\2',
                         lambda m: m[1] + m[2] + "narke" + m[2], raw, count=1, flags=re.I)
        # Attribute names are deliberately restricted. In particular: no href,
        # value, name, ID, data attributes, contact URLs or storage keys.
        for name, value in attrs:
            if value is None:
                continue
            replacement = None
            if name in {"alt", "title", "aria-label", "placeholder"}:
                replacement = brand_text(value, self.brand)
            elif tag == "meta" and name == "content" and values.get("name", "").lower() in {
                "description", "twitter:title", "twitter:description",
            }:
                replacement = brand_text(value, self.brand)
            elif tag == "img" and name == "src":
                replacement = LOGOS.get(value) if self.brand == MEMBER_BRAND else None
            if replacement is not None and replacement != value:
                pattern = rf'(\b{re.escape(name)}\s*=\s*)(["\'])(.*?)\2'
                raw = re.sub(pattern, lambda m: m[1] + m[2] + escape(replacement, quote=True) + m[2],
                             raw, count=1, flags=re.I | re.S)
        self.parts.append(raw)
        if tag in {"script", "style", "noscript", "textarea", "code", "pre"}:
            self.excluded.append(tag)
        if tag == "title":
            self.in_title = True

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if tag == "script" and self.excluded and self.excluded[-1] == "brand-script":
            self.excluded.pop()
            return
        if self.excluded and tag == self.excluded[-1]:
            self.excluded.pop()
        if tag == "title":
            self.in_title = False
        self.parts.append(f"</{tag}>")

    def handle_data(self, data):
        if self.excluded and self.excluded[-1] == "brand-script":
            return
        rendered = data if self.excluded else brand_text(data, self.brand)
        if self.in_title:
            self.title.append(rendered)
        self.parts.append(rendered)

    def handle_entityref(self, name):
        self.parts.append(f"&{name};")

    def handle_charref(self, name):
        self.parts.append(f"&#{name};")

    def handle_comment(self, data):
        self.parts.append(f"<!--{data}-->")

    def handle_decl(self, decl):
        self.parts.append(f"<!{decl}>")


def with_narke_brand(body, content_type):
    if not content_type.startswith("text/html"):
        return body
    is_payment_checkout = b"paynora-checkout-page" in body
    is_admin = any(marker in body for marker in (
        b'id="admin-root"', b"admin-login-page", b"admin-login-brand",
        b"data-admin-deposit-form",
    ))
    brand = "E-BIKE Pro" if is_admin else MEMBER_BRAND
    parser = BrandHTML(brand)
    parser.feed(body.decode("utf-8"))
    parser.close()
    html = "".join(parser.parts)
    title = "".join(parser.title).strip()
    if brand.upper() not in title.upper():
        title = (title + " — " + brand).strip(" —")
        html = re.sub(r"<title>.*?</title>", lambda _: "<title>" + escape(title) + "</title>",
                      html, count=1, flags=re.I | re.S)
    description = parser.description or (
        brand + " : catalogue VIP numérique, espace membre et suivi de vos opérations."
    )
    is_lumen_screen = b"lumen-auth-body" in body or b"lumen-app-body" in body
    if is_admin:
        metadata = (
            BRAND_META
            .replace(b'content="KRAKEN"', b'content="E-BIKE Pro"')
            .replace(b"#580974", b"#103b78")
            .replace(b"kraken1", b"ebike4")
        )
        additions = BRAND_SCRIPT + ADMIN_FAVICON_LINKS + metadata
    elif is_payment_checkout:
        # The provider-style checkout has its own reference-matched colors and
        # must not inherit the member shell or its global presentation script.
        additions = FAVICON_LINKS + BRAND_META.replace(b"#580974", b"#568be4")
    elif is_lumen_screen:
        additions = BRAND_SCRIPT + FAVICON_LINKS + BRAND_META + MEMBER_PRESENTATION
    else:
        additions = BRAND_SCRIPT + FAVICON_LINKS + BRAND_META + LEGACY_MEMBER_PRESENTATION
    additions += ('<meta name="description" content="' + escape(description, quote=True) + '">').encode()
    additions += (
        '<meta property="og:title" content="' + escape(title, quote=True) + '">'
        '<meta property="og:description" content="' + escape(description, quote=True) + '">'
    ).encode()
    if 'id="admin-root"' in html or "data-admin-deposit-form" in html:
        additions += b'<link rel="stylesheet" href="/pages/narke-admin.css?v=metadata3">'
    return html.replace("</head>", additions.decode() + "</head>", 1).encode()


# Historical import compatibility, never a second branding policy.
with_iveco_brand = with_narke_brand

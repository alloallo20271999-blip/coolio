/* Scooter member presentation. Stored values and the existing admin presentation stay intact. */
(() => {
  "use strict";
  const isAdmin = Boolean(document.querySelector("#admin-root,.admin-login-page,.admin-login-brand"));
  const isLumen = !isAdmin && Boolean(document.body.classList.contains("lumen-app-body") || document.body.classList.contains("lumen-auth-body"));
  const isAuth = document.body.classList.contains("login-page") || document.body.classList.contains("lumen-auth-body");
  const brand = isAdmin ? "E-BIKE Pro" : "KRAKEN";
  const themeColor = isAdmin ? "#103b78" : "#580974";
  const logo = isAdmin ? "/pages/assets/ebike-logo.png" : "/pages/assets/kraken-logo.svg";
  const scooterImage = index =>
    `/pages/assets/sct-scooter-${String(((index - 1) % 12) + 1).padStart(2, "0")}.webp`;
  const bikeProductName = value => {
    if (isLumen) return null;
    const match = /^VIP\s*(\d+)$/i.exec(value.trim());
    const level = match ? Number(match[1]) : 0;
    return Number.isSafeInteger(level) && level > 0
      ? `Scooter VIP${level}` : null;
  };
  function nameProductTitle(node) {
    if (isAdmin || !node.parentElement?.closest(".product-title-row h3,#dialog-title,.owned-product-title")) return;
    const model = bikeProductName(node.data);
    if (!model) return;
    node.data = model;
    const card = node.parentElement.closest(".product-card");
    if (!card) return;
    // Presentation only: keep the administrator name and purchase code intact.
    card.dataset.model = model;
    for (const element of [card, ...card.querySelectorAll("[aria-label],img[alt]")]) {
      for (const attribute of ["aria-label", "alt"]) {
        const label = element.getAttribute(attribute);
        if (label) element.setAttribute(attribute, label.replace(/\bVIP\s*\d+\b/gi,
          code => bikeProductName(code) || code));
      }
    }
  }
  const legacyBrand = isAdmin
    ? /\b(?:E[\s-]*BIKE(?:\s+PRO)?|NARKE(?:\s+Industries?)?|IVECO|SHINERAY|SWM|Sprite|AERONOVA|Valhalla)\b/gi
    : /\b(?:LUMEN(?:\s+Immobilier)?|BTL|E[\s-]*BIKE(?:\s+PRO)?|NARKE(?:\s+Industries?)?|IVECO|SHINERAY|SWM|Sprite|AERONOVA|Valhalla)\b/gi;
  const excluded = "script,style,noscript,textarea,input,code,pre,[contenteditable],[data-catalog-information]";
  const attributes = ["title", "alt", "aria-label", "placeholder"];
  const replace = value => value.replace(/\b(?:iveco|narke)\s*pay\b/gi, "Paiement " + brand)
    .replace(legacyBrand, brand)
    .replace(isAdmin ? /E-BIKE Pro(?:\s*[—·|]\s*E-BIKE Pro)+/gi : /Scooter(?:\s*[—·|]\s*Scooter)+/gi, brand)
    .replace(/\bsonara[\s-]*pay\b/gi, "service de paiement")
    .replace(/10 h à 00 h \(minuit\), heure de l’Algérie/g, "09 h à 18 h, heure du Maroc");
  function labels(element) {
    if (element.closest("[data-catalog-information]")) return;
    for (const name of attributes) {
      const value = element.getAttribute(name);
      if (value !== null && replace(value) !== value) element.setAttribute(name, replace(value));
    }
    if (element.tagName === "META") {
      const field = element.getAttribute("name") || element.getAttribute("property") || "";
      if (field === "theme-color") {
        if (element.content !== themeColor) element.content = themeColor;
      } else if (/^(?:description|application-name|apple-mobile-web-app-title|og:|twitter:)/.test(field)) {
        const next = replace(element.content);
        if (next !== element.content) element.content = next;
      }
    }
    if (element.tagName === "IMG") {
      const source = element.getAttribute("src") || "";
      let next = source;
      if (/\/pages\/assets\/(?:iveco-(?:auth-)?logo|narke-(?:home|project)-logo|btl-logo|ebike-logo)\.(?:png|svg)(?:\?|$)/.test(source)) {
        next = logo;
      } else if (/\/pages\/assets\/narke-(?:model-\d+|vip-(?:gold|blue)|mission-(?:blue|gold|red))\.(?:png|jpg|webp)(?:\?|$)/.test(source)) {
        const model = source.match(/model-(\d+)/);
        next = isAdmin
          ? (/(?:gold|model-[13])/.test(source) ? "/pages/assets/e-bike-product-black.jpg" : "/pages/assets/e-bike-product-white.jpg")
          : scooterImage(model ? Number(model[1]) + 1 : 2);
      } else if (!isAdmin && /\/pages\/assets\/(?:e-bike-product-(?:black|white)|ebike-(?:signature|precision|factory|workshop|fleet|hero|showroom|atelier|collective))\.(?:png|jpg|webp)(?:\?|$)/.test(source)) {
        next = /(?:fleet|showroom|collective)/.test(source) ? scooterImage(12) : scooterImage(1);
      } else if (!isAdmin && /\/pages\/assets\/btl-(?:hero|vip\d+)\.jpg(?:\?|$)/.test(source)) {
        const vip = source.match(/vip(\d+)/);
        next = vip ? scooterImage(Number(vip[1]) + 1) : scooterImage(1);
      }
      if (next !== source) element.setAttribute("src", next);
      if (next === logo && element.alt !== brand) {
        element.alt = brand;
      }
    }
  }
  const isHome = Boolean(document.querySelector(".home-hero"));
  if (!isAuth && !isHome && !isLumen) {
    document.body.classList.add(isAdmin ? "ebike-admin" : "btl-interface");
    document.body.dataset.ebikePage = location.pathname.replace(/^\/|\/$/g, "") || "accueil";
    const stylePath = isAdmin ? "/pages/narke-admin.css" : "/pages/btl.css";
    if (![...document.querySelectorAll("link[rel=stylesheet]")].some(link => new URL(link.href).pathname === stylePath)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = stylePath;
      document.head.append(link);
    }
  }
  // The historical manifest endpoint remains untouched: the installed app uses
  // this presentation-only manifest and the rebranded, backwards-compatible icons.
  const manifest = {
    id: `${location.origin}/`, name: brand, short_name: isAdmin ? brand : "KRAKEN", lang: "fr",
    start_url: `${location.origin}/`, scope: `${location.origin}/`, display: "standalone",
    background_color: isAdmin ? "#f2f5fb" : "#e7d8ff", theme_color: themeColor,
    icons: [192, 512].map(size => ({
      src: isAdmin ? `${location.origin}/pages/assets/narke-icon-${size}.png?v=ebike-logo-2`
        : `${location.origin}/pages/assets/kraken-icon-${size}.png?v=kraken-1`,
      sizes: `${size}x${size}`, type: "image/png", purpose: "any",
    })),
  };
  document.querySelectorAll('link[rel="manifest"]').forEach(link => {
    link.href = "data:application/manifest+json," + encodeURIComponent(JSON.stringify(manifest));
  });
  document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(link => {
    const url = new URL(link.href);
    if (url.origin === location.origin) {
       url.searchParams.set("v", isAdmin ? "ebike-logo-2" : "kraken-1");
      link.href = url.href;
    }
  });
  function rewrite(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      nameProductTitle(root);
      if (root.parentElement && !root.parentElement.closest(excluded)) {
        const value = replace(root.data);
        if (value !== root.data) root.data = value;
      }
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE ||
        root.closest("script,style,noscript,textarea,code,pre,[contenteditable]")) return;
    labels(root);
    for (const element of root.querySelectorAll("[title],[alt],[aria-label],[placeholder],img")) {
      if (!element.closest("script,style,noscript,[contenteditable]")) labels(element);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) rewrite(walker.currentNode);
  }
  rewrite(document.documentElement);
  const adminBrand = document.querySelector(".admin-login-brand");
  if (adminBrand) {
    const image = document.createElement("img");
    image.src = "/pages/assets/ebike-logo.png";
    image.alt = "E-BIKE Pro";
    image.width = 142;
    image.height = 58;
    adminBrand.replaceChildren(image);
  }
  new MutationObserver(records => {
    const changed = new Set();
    for (const record of records) {
      if (record.type === "attributes") labels(record.target);
      else if (record.type === "characterData") changed.add(record.target);
      else for (const node of record.addedNodes) changed.add(node);
    }
    for (const node of changed) rewrite(node);
  }).observe(document.documentElement, {
    subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: [...attributes, "src", "content"]
  });
})();

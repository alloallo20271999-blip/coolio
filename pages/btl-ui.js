(() => {
  "use strict";
  document.querySelector("[data-auth-back]")?.addEventListener("click", event => {
    if (history.length > 1) { event.preventDefault(); history.back(); }
  });
  const channelPicker = document.querySelector(".btl-channel-picker");
  if (channelPicker) {
    channelPicker.querySelectorAll("[data-channel-choice]").forEach(button => {
      button.addEventListener("click", () => { channelPicker.open = false; });
    });
    channelPicker.addEventListener("keydown", event => {
      if (event.key === "Escape") { channelPicker.open = false; channelPicker.querySelector("summary").focus(); }
    });
    fetch("/api/me", {credentials:"include",cache:"no-store"}).then(async response => {
      if (!response.ok) return;
      const account = await response.json();
      const regions = {"+229":"BJ","+228":"TG","+225":"CI","+226":"BF","+237":"CM","+227":"NE","+221":"SN"};
      const callingCode = account.country_code || Object.keys(regions).find(code =>
        String(account.phone || "").replace(/\D/g,"").startsWith(code.slice(1)));
      const iso = regions[callingCode];
      if (iso) channelPicker.querySelector("[data-payment-country]").textContent =
        new Intl.DisplayNames(["fr"], {type:"region"}).of(iso);
    }).catch(() => { /* The generic selector label remains actionable; payment checks stay server-side. */ });
  }
  const nav = document.querySelector(".btl-bottom-nav,.owned-bottom-nav,.team-bottom-nav,.bottom-navigation,.narke-suite-bottom");
  if (nav && !nav.classList.contains("btl-bottom-nav")) {
    const icons = [
      '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V10Z"/>',
      '<path d="M3 3h2l2.5 12h11l2-8H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
      '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 21v-2a7 7 0 0 1 14 0v2H2Zm14-6a5 5 0 0 1 6 5v1h-4"/>',
      '<circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2h-15Z"/>',
    ];
    const entries = [
      ["/accueil", "Accueil"], ["/produits", "Produit"],
      ["/equipe", "Équipe"], ["/compte", "Moi"],
    ];
    nav.className = "btl-bottom-nav";
    nav.replaceChildren();
    entries.forEach(([href, label], index) => {
      const link = document.createElement("a");
      link.href = href;
      if (location.pathname === href || (href === "/produits" && location.pathname === "/produits"))
        link.setAttribute("aria-current", "page");
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = icons[index];
      const text = document.createElement("span");
      text.textContent = label;
      link.append(icon, text);
      nav.append(link);
    });
    const center = document.createElement("a");
    center.className = "btl-nav-center";
    center.href = "/projet";
    center.setAttribute("aria-label", "Mes produits");
    const mark = document.createElement("span");
    mark.textContent = "SCT";
    const label = document.createElement("small");
    label.textContent = "Mes produits";
    center.append(mark, label);
    nav.insertBefore(center, nav.children[2]);
  }
  nav?.querySelectorAll("a[href]").forEach(link => {
    if (new URL(link.href).pathname === location.pathname) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const logout = document.querySelector("[data-logout]");
  const accountHeading = document.querySelector(".account-workbench-heading");
  if (logout && accountHeading) {
    logout.setAttribute("aria-label", "Se déconnecter");
    logout.setAttribute("title", "Se déconnecter");
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("width", "26");
    icon.setAttribute("height", "26");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "1.8");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = '<path d="M9 4H4v16h5M14 8l4 4-4 4M8 12h13"/>';
    logout.replaceChildren(icon);
    accountHeading.append(logout);
  }
  const money = value => Number.isSafeInteger(value)
    ? `${new Intl.NumberFormat("fr-FR").format(value).replace(/\u202f/g, " ")} FCFA` : "—";
  const balance = document.querySelector("[data-btl-balance]");
  const income = document.querySelector("[data-btl-income]");
  if (!balance && !income) return;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 12000);
  Promise.all([
    fetch("/api/me", { credentials: "include", cache: "no-store", signal: controller.signal }),
    fetch("/api/products", { credentials: "include", cache: "no-store", signal: controller.signal }),
  ]).then(async ([accountResponse, productResponse]) => {
    if (accountResponse.status === 401 || productResponse.status === 401) {
      location.replace("/connexion");
      return;
    }
    const [account, products] = await Promise.all([
      accountResponse.ok ? accountResponse.json() : Promise.reject(new Error("Compte indisponible")),
      productResponse.ok ? productResponse.json() : Promise.reject(new Error("Revenus indisponibles")),
    ]);
    if (balance) balance.textContent = money(account.balance_fcfa);
    if (income) income.textContent = money(products.income_fcfa);
  }).catch(() => {
    if (balance) balance.textContent = "Indisponible";
    if (income) income.textContent = "Indisponible";
  }).finally(() => window.clearTimeout(timer));

  const tickerText = document.querySelector(".sct-ticker-text");
  if (tickerText) {
    const tickerLink = tickerText.closest(".sct-ticker");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    fetch("/api/platform-ticker", { credentials: "include", cache: "no-store" })
      .then(r => (r.ok ? r.json() : null))
      .then(payload => {
        const items = Array.isArray(payload?.items)
          ? payload.items.map(it => String(it?.text || "").trim()).filter(Boolean).slice(0, 5)
          : [];
        if (!items.length) return;
        let idx = 0;
        let paused = false;
        tickerText.textContent = items[0];
        if (items.length <= 1) return;
        tickerLink?.addEventListener("mouseenter", () => { paused = true; });
        tickerLink?.addEventListener("mouseleave", () => { paused = false; });
        tickerLink?.addEventListener("focusin", () => { paused = true; });
        tickerLink?.addEventListener("focusout", () => { paused = false; });
        window.setInterval(() => {
          if (paused || document.hidden) return;
          idx = (idx + 1) % items.length;
          if (reducedMotion) {
            tickerText.textContent = items[idx];
            return;
          }
          tickerText.classList.add("is-leaving");
          window.setTimeout(() => {
            tickerText.textContent = items[idx];
            tickerText.classList.remove("is-leaving");
            tickerText.classList.add("is-entering");
            window.requestAnimationFrame(() => {
              window.requestAnimationFrame(() => {
                tickerText.classList.remove("is-entering");
              });
            });
          }, 240);
        }, 3800);
      })
      .catch(() => { /* Keep default ticker copy on network failure. */ });
  }
})();

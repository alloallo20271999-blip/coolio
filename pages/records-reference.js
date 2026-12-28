(() => {
  const money = new Intl.NumberFormat("en-US");
  const formatMoney = (value) => Number.isSafeInteger(value) ? `FCFA ${money.format(value)}` : "—";
  const formatLumenMoney = (value) => Number.isSafeInteger(value)
    ? `${new Intl.NumberFormat("fr-FR").format(value).replace(/\u202f/g, " ")} FCFA` : "—";
  const displayDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? "—" : date.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  };
  const displayDayKey = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? "—" : date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
  };
  const displayTimeOnly = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? "—" : date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  };
  const getJson = async (url) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(url, { credentials: "include", headers: { Accept: "application/json" }, signal: controller.signal });
      if (response.status === 401 || response.redirected) {
        location.replace("/connexion");
        throw new Error("Votre session a expiré. Reconnectez-vous.");
      }
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Chargement impossible. Réessayez plus tard.");
      return payload;
    } catch (error) {
      if (error.name === "AbortError") throw new Error("Le chargement prend trop de temps. Vérifiez votre connexion et réessayez.");
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  };
  const row = (label, value, className = "") => {
    const line = document.createElement("div");
    line.className = "reference-activity-row";
    const name = document.createElement("span");
    name.className = "reference-activity-label";
    name.textContent = label;
    const content = document.createElement("span");
    content.className = `reference-activity-value ${className}`.trim();
    content.textContent = value;
    line.append(name, content);
    return line;
  };
  const activityRoot = document.querySelector("[data-activity-list][data-activity-kind]");
  if (activityRoot) {
    const kind = activityRoot.dataset.activityKind;
    const empty = document.querySelector("[data-activity-empty]");
    const error = document.querySelector("[data-activity-error]");
    const retry = document.querySelector("[data-activity-retry]");
    const validated = async (url, key) => {
      const payload = await getJson(url);
      if (!Array.isArray(payload[key]) || payload[key].some(item => !item || typeof item !== "object")) {
        throw new Error("Les données de l’historique sont indisponibles.");
      }
      return payload;
    };
    let loading = false;
    const loadActivities = async () => {
    if (loading) return;
    loading = true;
    if (empty) empty.hidden = true;
    if (error) { error.hidden = true; error.textContent = ""; }
    if (retry) retry.hidden = true;
    activityRoot.setAttribute("aria-busy", "true");
    activityRoot.setAttribute("aria-label", "Chargement des opérations");
    activityRoot.replaceChildren();
    const activities = validated(`/api/activity?kind=${encodeURIComponent(kind)}`, "activities");
    // Pending requests are shown separately from settled ledger entries.
    const requests = kind === "recharge" ? validated("/api/sonarapay/payments", "payments") : Promise.resolve({ payments: [] });
    try {
      const results = await Promise.allSettled([activities, requests]);
      const incomplete = results.some(result => result.status === "rejected");
      if (results.every(result => result.status === "rejected") ||
          (kind !== "recharge" && results[0].status === "rejected")) {
        throw results.find(result => result.status === "rejected").reason;
      }
      const payload = results[0].status === "fulfilled" ? results[0].value : { activities: [] };
      const pending = results[1].status === "fulfilled" ? results[1].value : { payments: [] };
      const entries = [...payload.activities, ...pending.payments.filter(payment => !payment.credited).map(payment => ({
        id: payment.id, amount_fcfa: payment.amount_fcfa, reference: payment.reference || payment.id,
        channel: payment.operator?.operatorName, created_at: payment.created_at,
        status: payment.status === "successful" ? "settling" : payment.status || "unknown", payment_id: payment.id,
      }))];
      entries.sort((a, b) => (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0));
      activityRoot.replaceChildren();
      const isLumenHistory = document.body.classList.contains("lumen-history-page");
      let lastDayHeading = null;
      entries.forEach((item) => {
        const card = document.createElement("article");
        card.className = "reference-activity-card";
        card.dataset.activityId = String(item.id);
        const state = String(item.status || "unknown");
        const stateLabel = {
          succeeded: "Succès", pending: kind === "recharge" ? "Recharge en cours" : "Retrait en cours",
          processing: "Paiement en cours", settling: "Validation du crédit en cours",
          otp_required: "Code de confirmation requis", review: "Vérification en cours",
          failed: "Échec", cancelled: "Annulé", unknown: item.payment_id ? "État à vérifier" : "Non renseigné",
        }[state] || "État à vérifier";
        if (isLumenHistory) {
          const day = displayDayKey(item.created_at);
          if (day !== lastDayHeading) {
            const h2 = document.createElement("h2");
            h2.className = "lumen-history-date";
            h2.textContent = day;
            activityRoot.append(h2);
            lastDayHeading = day;
          }
          card.className = "lumen-history-card";
          const displayCode = window.paymentDisplayNumber
            ? window.paymentDisplayNumber(item.reference || item.id)
            : String(item.reference || item.id);
          const channelTitle = kind === "recharge"
            ? (item.channel || "Mobile Money")
            : (item.channel || "Retrait Mobile Money");
          const amountText = formatLumenMoney(item.amount_fcfa);
          const timeText = displayTimeOnly(item.created_at);
          const isDeposit = kind === "recharge";
          const icoSvg = isDeposit
            ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#460b35" stroke-width="1.8" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M12 2v8m-3-3 3 3 3-3M16.5 13h2"/></svg>'
            : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#460b35" stroke-width="1.8" aria-hidden="true"><path d="M12 15V4m-4 4 4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>';
          card.className = "k-hist-row";
          card.innerHTML = `
            <span class="k-hist-pearl" aria-hidden="true"></span>
            <div class="k-hist-pill">
              <div class="k-hist-top">
                <span class="k-hist-ico">${icoSvg}</span>
                <span class="k-hist-div" aria-hidden="true"></span>
                <div class="k-hist-meta">
                  <strong class="k-hist-channel"></strong>
                  <span class="k-hist-ref"></span>
                  <span class="k-hist-time"></span>
                </div>
                <div class="k-hist-amt-col">
                  <strong class="k-hist-amount"></strong>
                  <span class="k-hist-status" data-status="">
                    <i class="k-hist-dot" aria-hidden="true"></i>
                    <span></span>
                  </span>
                </div>
              </div>
              <div class="k-hist-foot"></div>
            </div>
          `;
          card.querySelector(".k-hist-channel").textContent = channelTitle;
          card.querySelector(".k-hist-ref").textContent = displayCode;
          card.querySelector(".k-hist-time").textContent = timeText;
          card.querySelector(".k-hist-amount").textContent = amountText;
          const stNode = card.querySelector(".k-hist-status");
          stNode.dataset.status = state;
          stNode.querySelector("span").textContent = stateLabel;
          if (item.payment_id) {
            const follow = document.createElement("a");
            follow.href = "/confirmation-depot?payment=" + encodeURIComponent(item.payment_id);
            follow.textContent = "Suivre ce paiement →";
            follow.className = "k-hist-follow";
            card.querySelector(".k-hist-foot").append(follow);
          } else {
            card.querySelector(".k-hist-foot").remove();
          }
          activityRoot.append(card);
          return;
        }
        if (document.body.classList.contains("btl-history-page")) {
          card.classList.add("btl-history-record");
          const heading = document.createElement("div");
          heading.className = "btl-history-record-head";
          const display = document.createElement("span");
          display.className = "btl-history-display-number";
          display.textContent = window.paymentDisplayNumber(item.reference || item.id);
          display.title = "Numéro de présentation, pas une référence opérateur.";
          const stateNode = document.createElement("span");
          stateNode.className = "btl-history-state";
          stateNode.dataset.status = state;
          stateNode.textContent = stateLabel;
          heading.append(display, stateNode);
          card.append(heading);
          card.append(row("Montant", formatMoney(item.amount_fcfa)));
          if (kind === "recharge") {
            card.append(row("Canal", item.channel || "Non renseigné"));
          } else {
            card.append(row(state === "succeeded" ? "Reçu" : "Net prévu", formatMoney(item.net_amount_fcfa)));
          }
          card.append(row("Date", displayDate(item.created_at)));
        } else {
          const title = document.createElement("div");
          title.className = "reference-activity-title";
          const heading = document.createElement("span");
          const ledgerIcon = document.createElement("span");
          ledgerIcon.className = "reference-activity-icon";
          ledgerIcon.setAttribute("aria-hidden", "true");
          ledgerIcon.innerHTML = '<svg viewBox="0 0 24 24" focusable="false"><rect x="3" y="5" width="18" height="15" rx="2"></rect><path d="M3 9h18m-6 5h3"></path></svg>';
          heading.append(ledgerIcon, document.createTextNode(kind === "recharge" ? "Ordre de dépôt" : "Ordre de retrait"));
          const amount = document.createElement("strong");
          amount.textContent = formatMoney(item.amount_fcfa);
          title.append(heading, amount);
          card.append(title);
          const display = row("N° d’affichage", window.paymentDisplayNumber(item.reference || item.id), "payment-display-number");
          display.title = "Numéro de présentation uniquement, pas une référence opérateur.";
          card.append(display);
          if (kind === "recharge") card.append(row("Canal", item.channel || "Non renseigné"));
          else card.append(row(state === "succeeded" ? "Montant reçu" : "Montant net prévu", formatMoney(item.net_amount_fcfa)));
          card.append(row("État", stateLabel, "reference-status"));
          card.lastElementChild.querySelector(".reference-activity-value").dataset.status = state;
          card.append(row("Date et heure", displayDate(item.created_at)));
        }
        if (item.payment_id) {
          const follow = document.createElement("a");
          follow.href = "/confirmation-depot?payment=" + encodeURIComponent(item.payment_id);
          follow.textContent = "Suivre ce paiement";
          follow.className = "wallet-link";
          card.append(follow);
        }
        activityRoot.append(card);
      });
      if (empty) empty.hidden = entries.length !== 0 || incomplete;
      if (incomplete) {
        if (error) {
          error.hidden = false;
          error.textContent = results[0].status === "rejected"
            ? "Historique incomplet : les opérations enregistrées n’ont pas pu être chargées. Les demandes de paiement disponibles restent affichées."
            : "Historique incomplet : les demandes de paiement automatique n’ont pas pu être chargées. Les opérations enregistrées restent affichées.";
        }
        if (retry) retry.hidden = false;
      } else if (entries.length && payload.has_more === false) {
        if (isLumenHistory) {
          const end = document.createElement("div");
          end.className = "lumen-history-end";
          end.innerHTML = '<span>Plus de données</span>';
          activityRoot.append(end);
        } else {
          const end = document.createElement("p");
          end.className = "records-end";
          end.textContent = document.body.classList.contains("btl-history-page")
            ? "Plus de données"
            : "Fin des opérations disponibles.";
          const lastHistoryCard = document.body.classList.contains("btl-history-page")
            ? activityRoot.querySelector(".btl-history-record:last-of-type")
            : null;
          (lastHistoryCard || activityRoot).append(end);
        }
      } else if (entries.length && payload.has_more === true) {
        const notice = document.createElement("p");
        notice.className = "records-more";
        notice.textContent = "Les 100 opérations enregistrées les plus récentes sont affichées, avec les demandes de paiement disponibles.";
        activityRoot.append(notice);
      }
    } catch (failure) {
      activityRoot.replaceChildren();
      if (empty) empty.hidden = true;
      if (error) { error.hidden = false; error.textContent = failure.message || "Chargement impossible."; }
      if (retry) retry.hidden = false;
    } finally {
      activityRoot.setAttribute("aria-busy", "false");
      activityRoot.setAttribute("aria-label", "Historique des opérations");
      loading = false;
    }
    };
    retry?.addEventListener("click", loadActivities);
    loadActivities();
  }

  const productRoot = document.querySelector("[data-products-list]");
  if (!productRoot) return;
  const empty = document.querySelector("[data-products-empty]");
  const error = document.querySelector("[data-products-error]");
  const quantity = document.querySelector("[data-purchase-count]");
  const income = document.querySelector("[data-purchase-total]");
  const iconPaths = {
    daily: '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="4"/>',
    total: '<path d="M4 19V9m5 10V5m5 14v-7m5 7V3"/>',
    validity: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bought: '<path d="M3 4h2l2.2 11h10.9l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    paid: '<path d="M5 7h14v13H5zM7 7V5a2 2 0 0 1 2-2h9"/><path d="M8 12h8m-8 4h5"/>',
    next: '<path d="M4 5h16v15H4zM8 3v4m8-4v4M4 10h16"/><path d="m9 15 2 2 4-4"/>'
  };
  const field = (label, value, iconKey) => {
    const line = document.createElement("div");
    line.className = "owned-product-row";
    const icon = document.createElement("span");
    icon.className = "owned-product-row-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = `<svg viewBox="0 0 24 24" focusable="false">${iconPaths[iconKey]}</svg>`;
    const name = document.createElement("span");
    name.className = "owned-product-row-label";
    name.textContent = label;
    const valueNode = document.createElement("strong");
    valueNode.className = "owned-product-row-value";
    valueNode.textContent = value;
    line.append(icon, name, valueNode);
    return line;
  };
  const setLoading = () => {
    productRoot.setAttribute("aria-busy", "true");
    productRoot.innerHTML = '<div class="project-skeleton" aria-hidden="true"></div><div class="project-skeleton" aria-hidden="true"></div>';
    if (empty) empty.hidden = true;
    if (error) error.hidden = true;
  };
  const loadProducts = () => {
    setLoading();
    getJson("/api/products").then((payload) => {
      if (!Array.isArray(payload.products) || !Number.isSafeInteger(payload.quantity)) throw new Error("Les données de vos produits sont indisponibles.");
      if (quantity) quantity.textContent = String(payload.quantity);
      if (income) income.textContent = formatLumenMoney(payload.income_fcfa);
      productRoot.replaceChildren();
      payload.products.forEach((product, index) => {
        const isGrant = product.source === "admin_grant";
        const article = document.createElement("article");
        article.className = "owned-product";
        article.dataset.productId = String(product.id);
        article.style.setProperty("--card-order", String(index));

        const lumenOwnedCatalog = [
          { title: "Horizon", image: "/pages/assets/kraken/drone-horizon.png" },
          { title: "Patio", image: "/pages/assets/kraken/drone-patio.png" },
          { title: "Nautilus", image: "/pages/assets/kraken/drone-mes-produits.png" },
          { title: "Abysse", image: "/pages/assets/kraken/drone-accueil.png" },
          { title: "Calypso", image: "/pages/assets/kraken/drone-headset.png" },
          { title: "Corail", image: "/pages/assets/kraken/drone-coins.png" },
          { title: "Neptune", image: "/pages/assets/kraken/drone-smartphone.png" },
          { title: "Trident", image: "/pages/assets/kraken/drone-horizon.png" },
          { title: "Siren", image: "/pages/assets/kraken/drone-patio.png" },
          { title: "Poséidon", image: "/pages/assets/kraken/drone-mes-produits.png" },
        ];
        const vip = Number(product.vip);
        const vipNum = Number.isFinite(vip) && vip > 0 ? vip : index + 1;
        const media = lumenOwnedCatalog[(vipNum - 1) % lumenOwnedCatalog.length];

        const rawProdName = String(product.name || "Horizon");
        const cleanTitle = /scooter|btl|shineray|iveco|narke|villa|bien/i.test(rawProdName) || /^VIP\s*\d+$/i.test(rawProdName)
          ? media.title
          : rawProdName;
        const totalGoal = Number(product.total_income_fcfa) || 0;
        const earned = Number(product.income_fcfa) || 0;
        const pct = totalGoal > 0 ? Math.min(100, Math.max(0, Math.round((earned / totalGoal) * 100))) : 0;
        const dailyText = formatLumenMoney(product.daily_income_fcfa);
        const totalText = formatLumenMoney(product.total_income_fcfa);
        const validityText = Number.isSafeInteger(product.validity_days) ? `${product.validity_days} jours` : "—";
        const paidText = formatLumenMoney(product.income_fcfa);
        const boughtText = displayDate(product.created_at);
        const nextText = product.next_income_at
          ? displayDate(product.next_income_at)
          : product.automatic_income_enabled ? "Cycle terminé" : "Configuration en attente";

        article.className = "owned-product-card k-owned-block";
        article.style.cssText = "background:transparent;border:0;box-shadow:none;padding:0;margin-bottom:18px;";

        // 1. Wide nacre drone hero card
        const hero = document.createElement("div");
        hero.className = "k-owned-hero-card k-nacre-card";
        const heroImg = document.createElement("img");
        heroImg.src = media.image;
        heroImg.alt = `Drone sous-marin KRAKEN — ${cleanTitle}`;
        heroImg.loading = index < 2 ? "eager" : "lazy";
        const heroLeft = document.createElement("div");
        heroLeft.style.cssText = "position:relative;z-index:2;max-width:52%;";
        const vipBadge = document.createElement("span");
        vipBadge.className = "k-nacre-pill";
        vipBadge.style.cssText = "display:inline-block;padding:3px 14px;border-radius:999px;font-family:var(--k-serif);font-size:13px;font-weight:700;color:#460b35;margin-bottom:6px;";
        vipBadge.textContent = `VIP ${vipNum}`;
        const h2 = document.createElement("h2");
        h2.className = "owned-product-title k-serif";
        h2.style.cssText = "font-size:28px;margin:2px 0 6px;color:#460b35;";
        h2.textContent = cleanTitle;
        const priceEl = document.createElement("strong");
        priceEl.className = "owned-product-price k-serif";
        priceEl.style.cssText = "display:block;font-size:18px;color:#460b35;";
        priceEl.textContent = formatLumenMoney(product.amount_fcfa);
        heroLeft.append(vipBadge, h2, priceEl);
        hero.append(heroImg, heroLeft);

        // 2. Signature KRAKEN Butterfly / Shell Winged Card with Central Luminous Pearl
        const butterfly = document.createElement("div");
        butterfly.className = "k-butterfly-wrap";
        butterfly.innerHTML = `
          <svg class="k-butterfly-bg" viewBox="0 0 362 132" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 10 66 C 14 26, 56 18, 108 24 C 132 10, 156 4, 181 4 C 206 4, 230 10, 254 24 C 306 18, 348 26, 352 66 C 348 106, 306 114, 254 108 C 230 122, 206 128, 181 128 C 156 128, 132 122, 108 108 C 56 114, 14 106, 10 66 Z" fill="rgba(248,239,255,0.78)" stroke="rgba(255,255,255,0.96)" stroke-width="2"/>
          </svg>
          <div style="position:relative;z-index:2;padding-left:6px;">
            <span style="display:block;font-size:10.5px;color:#5c2752;line-height:1.2;">Revenu<br>quotidien</span>
            <strong class="k-serif" style="display:block;font-size:16.5px;margin-top:4px;color:#460b35;">${dailyText}</strong>
          </div>
          <div class="k-butterfly-pearl">
            <strong class="k-serif" style="font-size:26px;line-height:1;color:#460b35;">${pct} %</strong>
            <span style="font-size:9.5px;font-weight:600;color:#5c2752;line-height:1.15;margin-top:3px;">Rendement<br>encaissé</span>
            <span class="k-pearl" style="position:absolute;bottom:-9px;width:15px;height:15px;" aria-hidden="true"></span>
          </div>
          <div style="position:relative;z-index:2;text-align:right;padding-right:6px;">
            <span style="display:block;font-size:10.5px;color:#5c2752;line-height:1.2;">Revenu<br>total</span>
            <strong class="k-serif" style="display:block;font-size:16px;margin-top:4px;color:#460b35;">${totalText}</strong>
          </div>
        `;

        // 3. Dual nacre pills: Validité & Déjà versé
        const dual = document.createElement("div");
        dual.className = "k-owned-dual";
        dual.innerHTML = `
          <div class="k-nacre-pill" style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:999px;">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#460b35" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>
            <div><span style="display:block;font-size:10.5px;color:#5c2752;">Validité</span><strong class="k-serif" style="font-size:15px;color:#460b35;">${validityText}</strong></div>
          </div>
          <div class="k-nacre-pill" style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:999px;">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#460b35" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.2"/><path d="M16 12h3"/></svg>
            <div><span style="display:block;font-size:10.5px;color:#5c2752;">Déjà versé</span><strong class="k-serif" style="font-size:15px;color:#460b35;">${paidText}</strong></div>
          </div>
        `;

        // 4. Pearl-ended timeline pill: Acheté le — Prochain crédit
        const timeline = document.createElement("div");
        timeline.className = "k-owned-timeline k-nacre-pill";
        timeline.innerHTML = `
          <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#5c2752;margin-bottom:6px;">
            <span>Acheté le</span><span>Prochain crédit</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
            <span class="k-pearl" style="width:11px;height:11px;" aria-hidden="true"></span>
            <span style="flex:1;height:2px;background:linear-gradient(90deg,#72009d,#c47eff);border-radius:99px;" aria-hidden="true"></span>
            <span class="k-pearl" style="width:11px;height:11px;" aria-hidden="true"></span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#460b35;">
            <span>${boughtText}</span><span>${nextText}</span>
          </div>
        `;

        article.append(hero, butterfly, dual, timeline);
        productRoot.append(article);
      });
      if (empty) empty.hidden = payload.products.length !== 0;
      if (payload.has_more === true && payload.products.length) {
        const notice = document.createElement("p");
        notice.className = "records-more";
        notice.textContent = "Les 100 produits les plus récents sont affichés.";
        productRoot.append(notice);
      }
    }).catch((failure) => {
      productRoot.replaceChildren();
      if (empty) empty.hidden = true;
      if (quantity) quantity.textContent = "—";
      if (income) income.textContent = "—";
      if (error) {
        error.replaceChildren();
        const message = document.createElement("span");
        message.textContent = failure.message || "Chargement impossible.";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "project-retry";
        retry.textContent = "Réessayer";
        retry.addEventListener("click", loadProducts, { once: true });
        error.append(message, retry);
        error.hidden = false;
      }
    }).finally(() => productRoot.setAttribute("aria-busy", "false"));
  };
  loadProducts();
})();

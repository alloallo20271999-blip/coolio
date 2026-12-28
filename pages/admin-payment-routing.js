/* Console adapter for dynamic per-country & per-operator payment routing (Paynora / SasPay / Manuel). */
(() => {
  "use strict";
  const nav = document.querySelector("#general-admin-nav");
  const original = document.querySelector("#admin-content");
  const dashboard = document.querySelector("#dashboard-view");
  if (!nav || !original || !dashboard) return;

  const tabBtn = document.createElement("button");
  tabBtn.type = "button";
  tabBtn.dataset.paymentRoutingTab = "";
  tabBtn.textContent = "Routage Paiements";
  nav.append(tabBtn);

  const panel = document.createElement("section");
  panel.className = "pr-panel";
  panel.hidden = true;
  panel.innerHTML = `
    <header class="pr-header">
      <div>
        <p class="pr-eyebrow">AGRÉGATEURS DE PAIEMENT</p>
        <h2>Routage Paynora &amp; SasPay</h2>
        <p class="pr-subtitle">Basculez un pays entier ou assignez chaque opérateur à l’agrégateur de votre choix en temps réel.</p>
      </div>
      <div class="pr-health" data-pr-health></div>
    </header>
    <div class="pr-saspay-box" data-pr-saspay-box></div>
    <p class="pr-notice" data-pr-notice role="status" aria-live="polite"></p>
    <div class="pr-grid" data-pr-grid></div>
  `;
  original.after(panel);

  const healthEl = panel.querySelector("[data-pr-health]");
  const saspayBoxEl = panel.querySelector("[data-pr-saspay-box]");
  const noticeEl = panel.querySelector("[data-pr-notice]");
  const gridEl = panel.querySelector("[data-pr-grid]");

  const MODE_LABELS = { paynora: "Paynora", saspay: "SasPay", mixed: "Mixte", manual: "Manuel" };
  const PROV_LABELS = { paynora: "Paynora", saspay: "SasPay", manual: "Manuel" };
  let selected = false;
  let busy = false;
  let previousTab = null;

  const setNotice = (msg, state = "") => {
    noticeEl.textContent = msg || "";
    if (state) noticeEl.dataset.state = state;
    else delete noticeEl.dataset.state;
  };

  const api = async (method, body) => {
    const opts = {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json" },
    };
    if (body !== undefined) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    const res = await fetch("/api/admin/payment-routing", opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || (res.status === 401 ? "Session administrateur expirée." : "Erreur de routage."));
    }
    return data;
  };

  const renderHealth = (providers) => {
    healthEl.replaceChildren();
    [
      ["Paynora", providers?.paynora],
      ["SasPay", providers?.saspay],
    ].forEach(([name, info]) => {
      const pill = document.createElement("span");
      pill.className = "pr-health-pill";
      const dot = document.createElement("i");
      dot.className = "pr-dot" + (info?.configured ? " is-ok" : "");
      const label = document.createElement("span");
      label.textContent = info?.configured
        ? `${name} · ${info.environment === "live" ? "Live" : info.environment || "Actif"}`
        : `${name} · Non configuré`;
      pill.append(dot, label);
      healthEl.append(pill);
    });
  };

  const saveRouting = async (payload, description) => {
    if (busy) return;
    busy = true;
    setNotice("Enregistrement du routage…");
    panel.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    try {
      const state = await api("POST", payload);
      render(state);
      setNotice(`${description} — actif immédiatement pour les nouveaux dépôts.`, "success");
    } catch (err) {
      setNotice(err.message || "Impossible de mettre à jour le routage.", "error");
      await load();
    } finally {
      busy = false;
    }
  };

  const renderSaspayBox = (saspay) => {
    saspayBoxEl.replaceChildren();
    if (!saspay) return;
    const webhookUrl = `${location.origin}${saspay.webhookPath || "/api/saspay/webhook"}`;
    const head = document.createElement("div");
    head.className = "pr-saspay-head";
    const title = document.createElement("strong");
    title.textContent = "Configuration SasPay (Clé API · Webhook · Secret)";
    const badges = document.createElement("div");
    badges.className = "pr-saspay-badges";
    [
      ["Clé API", saspay.apiKeyConfigured],
      ["Secret Webhook", saspay.webhookSecretConfigured],
    ].forEach(([label, ok]) => {
      const b = document.createElement("span");
      b.className = "pr-key-badge" + (ok ? " is-ok" : " is-missing");
      b.textContent = `${label} : ${ok ? "Configurée" : "Manquante"}`;
      badges.append(b);
    });
    head.append(title, badges);

    const urlRow = document.createElement("div");
    urlRow.className = "pr-webhook-row";
    const code = document.createElement("code");
    code.textContent = webhookUrl;
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "pr-copy-btn";
    copyBtn.textContent = "Copier l’URL";
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(webhookUrl);
        copyBtn.textContent = "Copié ✓";
        setTimeout(() => { copyBtn.textContent = "Copier l’URL"; }, 1800);
      } catch {
        setNotice(`URL Webhook : ${webhookUrl}`);
      }
    });
    urlRow.append(code, copyBtn);

    const help = document.createElement("p");
    help.className = "pr-saspay-help";
    help.textContent = "Variables Replit Secrets : SASPAY_API_KEY et SASPAY_WEBHOOK_SECRET · Événements : transaction.created, transaction.success, transaction.failed, transaction.cancelled.";
    saspayBoxEl.append(head, urlRow, help);
  };

  const render = (state) => {
    renderHealth(state.providers);
    renderSaspayBox(state.providers?.saspay);
    gridEl.replaceChildren();
    (state.countries || []).forEach((country) => {
      const card = document.createElement("article");
      card.className = "pr-card";

      const head = document.createElement("div");
      head.className = "pr-card-head";
      const meta = document.createElement("div");
      meta.className = "pr-country-meta";
      const title = document.createElement("strong");
      title.textContent = `${country.name} (${country.countryCode})`;
      const sub = document.createElement("span");
      sub.textContent = `${country.iso} · ${country.currency}`;
      meta.append(title, sub);

      const badge = document.createElement("span");
      badge.className = "pr-mode-badge";
      badge.dataset.mode = country.mode;
      badge.textContent = MODE_LABELS[country.mode] || country.mode;
      head.append(meta, badge);
      card.append(head);

      const switchBar = document.createElement("div");
      switchBar.className = "pr-country-switch";
      const bulkTargets = [];
      if (country.supportsPaynora) bulkTargets.push(["paynora", "Tout Paynora"]);
      if (country.supportsSaspay) bulkTargets.push(["saspay", "Tout SasPay"]);
      if (country.countryCode === "+227") bulkTargets.push(["manual", "Manuel"]);
      bulkTargets.forEach(([target, label]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pr-bulk-btn" + (country.mode === target ? " is-active" : "");
        btn.dataset.target = target;
        btn.textContent = label;
        btn.addEventListener("click", () =>
          saveRouting({ countryCode: country.countryCode, provider: target }, `${country.name} → ${PROV_LABELS[target]}`)
        );
        switchBar.append(btn);
      });
      card.append(switchBar);

      const opsBox = document.createElement("div");
      opsBox.className = "pr-ops";
      (country.operators || []).forEach((op) => {
        const row = document.createElement("div");
        row.className = "pr-op-row";
        const name = document.createElement("span");
        name.className = "pr-op-name";
        name.textContent = op.label;

        const pills = document.createElement("div");
        pills.className = "pr-op-pills";
        (op.supported || []).forEach((prov) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "pr-op-btn" + (op.provider === prov ? " is-active" : "");
          btn.dataset.provider = prov;
          btn.textContent = PROV_LABELS[prov] || prov;
          btn.addEventListener("click", () =>
            saveRouting(
              { countryCode: country.countryCode, operatorKey: op.key, provider: prov },
              `${country.name} · ${op.label} → ${PROV_LABELS[prov]}`
            )
          );
          pills.append(btn);
        });

        row.append(name, pills);
        opsBox.append(row);
      });
      card.append(opsBox);
      gridEl.append(card);
    });
  };

  const load = async () => {
    if (!selected || dashboard.hidden) return;
    setNotice("Chargement de la configuration…");
    try {
      const state = await api("GET");
      render(state);
      setNotice("Routage actif chargé.");
    } catch (err) {
      setNotice(err.message || "Impossible de charger le routage.", "error");
    }
  };

  const hide = () => {
    if (!selected) return;
    selected = false;
    tabBtn.classList.remove("active");
    panel.hidden = true;
  };

  tabBtn.addEventListener("click", () => {
    previousTab = nav.querySelector("button.active:not([data-payment-routing-tab])") || previousTab;
    nav.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === tabBtn));
    original.hidden = true;
    document.querySelectorAll(".smsgate-panel, .trace-panel, .reset-panel, .password-reset-panel").forEach((el) => {
      el.hidden = true;
    });
    panel.hidden = false;
    selected = true;
    load();
  });

  nav.addEventListener("click", (event) => {
    const clicked = event.target.closest("button");
    if (!clicked || clicked === tabBtn) return;
    hide();
    if (!clicked.dataset.smsgateTab && !clicked.dataset.traceTab && !clicked.dataset.customerResetTab && !clicked.dataset.passwordResetTab) {
      original.hidden = false;
    }
  });
})();

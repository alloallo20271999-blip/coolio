/* Manual instructions elsewhere; enabled countries use authenticated server Payin. */
(() => {
  const key = "shineray-deposit-draft";
  const content = document.querySelector("[data-deposit-content]");
  const missing = document.querySelector("[data-deposit-missing]");
  const status = document.querySelector("[data-deposit-status]");
  const form = document.querySelector("#deposit-operator-form");
  const operators = {};
  const copyValues = {};
  const { t, set } = window.depositI18n;
  const notify = (key, params) => set(status, key, params);
  const money = value => `FCFA ${new Intl.NumberFormat("en-US").format(value)}`;
  const updateTitle = () => {
    document.title = document.documentElement.lang === "en"
      ? `Scooter — ${form ? "Choose an operator" : "Payment status"}`
      : `Scooter — ${form ? "Choisir un opérateur" : "Suivi du paiement"}`;
  };
  updateTitle();
  document.addEventListener("deposit-language-change", updateTitle);
  const operatorBrand = channel => {
    const name = `${channel.operatorName || ""} ${channel.logoText || ""}`.toLowerCase();
    if (name.includes("mtn")) return "mtn";
    if (name.includes("moov")) return "moov";
    if (name.includes("orange")) return "orange";
    if (name.includes("telecel")) return "telecel";
    if (name.includes("tmoney") || name.includes("t-money") || name.includes("mixx")) return "mixx";
    if (name.includes("wave")) return "wave";
    return "other";
  };
  function fallbackLogo(node, channel, brand) {
    const label = document.createElement("span");
    label.className = "operator-logo-fallback";
    label.textContent = String(channel.logoText || channel.operatorName || "").trim().slice(0, 12);
    node.dataset.brand = brand;
    node.append(label);
  }
  function populateLogo(logo, channel, brand) {
    logo.dataset.brand = brand;
    const configured = String(channel.logoUrl || "").trim();
    const brandAssets = {
      mtn: document.body.classList.contains("merchant-reference-page")
        ? (logo.matches("[data-confirmation-logo]") ? "/pages/assets/merchant-momo-header-reference.png"
          : "/pages/assets/merchant-momo-reference.png") : "/pages/assets/mtn-logo.png",
      moov: "/pages/assets/moov-africa-logo.png",
      orange: document.body.classList.contains("merchant-reference-page")
        ? "/pages/assets/merchant-orange-money-reference.png" : "/pages/assets/orange-logo.png",
      telecel: "/pages/assets/telecel-logo.png",
      mixx: "/pages/assets/mixx-logo.png", wave: "/pages/assets/wave-logo.png",
    };
    const source = configured || brandAssets[brand] || "";
    if (!source) { fallbackLogo(logo, channel, brand); return; }
    try {
      const parsed = new URL(source, location.origin);
      if (!["http:", "https:"].includes(parsed.protocol) ||
          (parsed.origin !== location.origin && parsed.protocol !== "https:")) {
        fallbackLogo(logo, channel, brand);
        return;
      }
      const image = document.createElement("img");
      image.src = parsed.href;
      image.alt = "";
      image.addEventListener("error", () => {
        image.remove();
        fallbackLogo(logo, channel, brand);
      }, { once: true });
      logo.append(image);
    } catch { fallbackLogo(logo, channel, brand); }
  }
  const flagMarkup = prefix => {
    const flags = {
      "+229": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#008751" d="M0 0h12v20H0z"/><path fill="#fcd116" d="M12 0h18v10H12z"/><path fill="#e8112d" d="M12 10h18v10H12z"/></svg>',
      "+227": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#e05206" d="M0 0h30v6.67H0z"/><path fill="#fff" d="M0 6.67h30v6.66H0z"/><path fill="#0db02b" d="M0 13.33h30V20H0z"/><circle cx="15" cy="10" r="2.6" fill="#e05206"/></svg>',
      "+228": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#006a4e" d="M0 0h30v20H0z"/><path fill="#ffce00" d="M0 0h30v4H0zM0 8h30v4H0zM0 16h30v4H0z"/><path fill="#d21034" d="M0 0h12v10H0z"/><path fill="#fff" d="m6 1.8 1.3 2.5 2.8.4-2 2 .5 2.8L6 8.2l-2.6 1.3.5-2.8-2-2 2.8-.4z"/></svg>',
      "+225": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#f77f00" d="M0 0h10v20H0z"/><path fill="#fff" d="M10 0h10v20H10z"/><path fill="#009e60" d="M20 0h10v20H20z"/></svg>',
      "+226": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#ef2b2d" d="M0 0h30v10H0z"/><path fill="#009e49" d="M0 10h30v10H0z"/><path fill="#fcd116" d="m15 5 1.2 3.6H20l-3.1 2.2 1.2 3.6-3.1-2.2-3.1 2.2 1.2-3.6L10 8.6h3.8z"/></svg>',
      "+221": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#00853f" d="M0 0h10v20H0z"/><path fill="#fdef42" d="M10 0h10v20H10z"/><path fill="#e31b23" d="M20 0h10v20H20z"/><path fill="#00853f" d="m15 5 1.1 3.3h3.5l-2.8 2 1.1 3.3-2.9-2-2.9 2 1.1-3.3-2.8-2h3.5z"/></svg>',
      "+223": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#14b53a" d="M0 0h10v20H0z"/><path fill="#fcd116" d="M10 0h10v20H10z"/><path fill="#ce1126" d="M20 0h10v20H20z"/></svg>',
      "+224": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#ce1126" d="M0 0h10v20H0z"/><path fill="#fcd116" d="M10 0h10v20H10z"/><path fill="#009460" d="M20 0h10v20H20z"/></svg>',
      "+234": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#008751" d="M0 0h10v20H0z"/><path fill="#fff" d="M10 0h10v20H10z"/><path fill="#008751" d="M20 0h10v20H20z"/></svg>',
      "+233": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#ce1126" d="M0 0h30v7H0z"/><path fill="#fcd116" d="M0 7h30v6H0z"/><path fill="#006b3f" d="M0 13h30v7H0z"/><path fill="#111" d="m15 8 1 2.2h2.4l-1.9 1.4.7 2.3-2.2-1.4-2.2 1.4.7-2.3-1.9-1.4h2.4z"/></svg>',
      "+237": '<svg viewBox="0 0 30 20" role="presentation"><path fill="#007a5e" d="M0 0h10v20H0z"/><path fill="#ce1126" d="M10 0h10v20H10z"/><path fill="#fcd116" d="M20 0h10v20H20z"/><path fill="#fcd116" d="m15 6 1 2.5h2.6l-2.1 1.5.8 2.5-2.3-1.5-2.3 1.5.8-2.5-2.1-1.5H14z"/></svg>'
    };
    return flags[prefix] || '<svg viewBox="0 0 30 20" role="presentation"><rect width="30" height="20" fill="#e8edf1"/><path d="M0 0h30v6H0z" fill="#cbd4dc"/><path d="M0 14h30v6H0z" fill="#cbd4dc"/></svg>';
  };
  let draft;
  const requestedPayment = new URL(location.href).searchParams.get("payment");
  // Keep saved/external old links usable, but remove provider branding from the address bar.
  const trackingLocation = new URL(location.href);
  let migratedTrackingLink = false;
  for (const [oldKey, currentKey] of [
    ["saspay", "automaticPayment"], ["saspayRequest", "automaticRequest"],
  ]) {
    if (!trackingLocation.searchParams.has(oldKey)) continue;
    if (!trackingLocation.searchParams.has(currentKey))
      trackingLocation.searchParams.set(currentKey, trackingLocation.searchParams.get(oldKey));
    trackingLocation.searchParams.delete(oldKey);
    migratedTrackingLink = true;
  }
  if (migratedTrackingLink) history.replaceState(history.state, "", trackingLocation.href);
  const requestedSasPay = trackingLocation.searchParams.get("automaticPayment");
  const requestedSasRequest = trackingLocation.searchParams.get("automaticRequest");
  const requestedNetworkPayment = trackingLocation.searchParams.get("networkPayment");
  const requestedNetworkRequest = trackingLocation.searchParams.get("networkRequest");
  if (!form && (requestedNetworkPayment || requestedNetworkRequest)) {
    const ident = requestedNetworkPayment || requestedNetworkRequest;
    if (/^[0-9a-f-]{36}$/i.test(ident))
      window.payNora.mount(ident, !requestedNetworkPayment);
    else showMissing();
    return;
  }
  if (!form && (requestedSasPay || requestedSasRequest)) {
    const ident=requestedSasPay || requestedSasRequest;
    if (/^[0-9a-f-]{36}$/i.test(ident)) window.sasPay.mount(ident, !requestedSasPay);
    else showMissing();
    return;
  }
  if (!form && requestedPayment) {
    if (/^[0-9a-f-]{36}$/i.test(requestedPayment)) {
      window.sonaraPay.mount(requestedPayment, populateLogo, operatorBrand);
    } else showMissing();
    return;
  }
  function save() {
    try { sessionStorage.setItem(key, JSON.stringify(draft)); return true; }
    catch { notify("storage"); return false; }
  }
  function go(path) {
    const link = document.createElement("a");
    link.href = path;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
  }
  function revealPaymentRoute() {
    document.documentElement.classList.remove("payment-route-checking", "kw-pending");
  }
  function showMissing(reason = "missing") {
    if (reason === "missing") {
      location.replace("/recharger");
      return;
    }
    revealPaymentRoute();
    content.hidden = true;
    missing.hidden = false;
    set(missing.querySelector("p"), reason);
  }
  try { draft = JSON.parse(sessionStorage.getItem(key)); } catch { draft = null; }
  // A reopened page or a new embedded-browser context may lose sessionStorage.
  // Recover only the selected amount/channel, never a phone, OTP or paid status.
  if (form && (!draft || !Number.isSafeInteger(draft.amount_fcfa) ||
      draft.amount_fcfa < 3000 || ![1, 2].includes(draft.channel) ||
      !Number.isFinite(draft.created_at))) {
    const selection = new URL(location.href).searchParams;
    const amount = selection.get("amount") || "";
    const channel = selection.get("channel") || "";
    if (/^\d{3,9}$/.test(amount) && Number(amount) >= 3000 &&
        Number(amount) <= 500000000 && /^[12]$/.test(channel)) {
      draft = { amount_fcfa: Number(amount), channel: Number(channel), created_at: Date.now() };
      if (!save()) { revealPaymentRoute(); return; }
    }
  }
  if (form && (draft?.saspay_payment_id || draft?.saspay_request_id)) {
    go(window.sasPay.trackingUrl(draft.saspay_payment_id||draft.saspay_request_id,
      !draft.saspay_payment_id));
    return;
  }
  if (!form && (draft?.saspay_payment_id || draft?.saspay_request_id)) {
    window.sasPay.mount(draft.saspay_payment_id || draft.saspay_request_id, !draft.saspay_payment_id);
    return;
  }
  if (draft?.paynora_payment_id || draft?.paynora_request_id) {
    if (form) {
      go(window.payNora.trackingUrl(draft.paynora_payment_id || draft.paynora_request_id,
        !draft.paynora_payment_id));
      return;
    }
    window.payNora.mount(draft.paynora_payment_id || draft.paynora_request_id,
      !draft.paynora_payment_id);
    return;
  }
  if (!form && draft?.payment_id) {
    window.sonaraPay.mount(draft.payment_id, populateLogo, operatorBrand);
    return;
  }
  if (!draft || !Number.isSafeInteger(draft.amount_fcfa) || draft.amount_fcfa < 3000 ||
      ![1, 2].includes(draft.channel) || !Number.isFinite(draft.created_at) ||
      Date.now() - draft.created_at < 0) {
    showMissing();
    return;
  }
  const confirmation = !form;
  content.setAttribute("aria-busy", "true");
  const submit = form?.querySelector('[type="submit"]');
  const deadline = draft.created_at + 20 * 60 * 1000;
  let timer;
  function expired() {
    if (Date.now() < deadline) return false;
    clearInterval(timer);
    content.querySelectorAll("button, input").forEach(node => { node.disabled = true; });
    showMissing("expired");
    return true;
  }
  function tick() {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    document.querySelectorAll(".deposit-timer").forEach(node => {
      node.textContent = time;
      node.setAttribute("aria-label", t("remaining", { time }));
    });
    expired();
  }
  tick();
  if (expired()) return;
  timer = setInterval(tick, 1000);
  document.addEventListener("visibilitychange", tick);
  document.addEventListener("deposit-language-change", tick);
  window.addEventListener("pageshow", tick);
  if (submit) submit.disabled = true;
  document.querySelectorAll("[data-deposit-amount]").forEach(node => { node.textContent = money(draft.amount_fcfa); });
  fetch("/api/me", { credentials: "include", cache: "no-store" }).then(async response => {
    if (response.status === 401) { location.replace("/connexion"); throw new Error("signIn"); }
    if (!response.ok) throw new Error("accountError");
    const account = await response.json();
    if (expired()) return;
    if (draft.account_id && draft.account_id !== account.id) {
      sessionStorage.removeItem(key);
      showMissing();
      return;
    }
    const channelResponse = await fetch("/api/payment-channels/me", { credentials: "include", cache: "no-store" });
    if (!channelResponse.ok) throw new Error("accountError");
    const configuration = await channelResponse.json();
    if (expired()) return;
    const prefix = configuration.countryCode;
    if (!prefix) throw new Error("countryError");
    const length = configuration.phoneLength;
    const allChannels = Array.isArray(configuration.channels) ? configuration.channels : [];
    const manualOnly = new URL(location.href).searchParams.get("mode") === "manual";
    const channels = manualOnly
      ? allChannels.filter(channel => channel.provider === "manual")
      : allChannels;
    const isAutomatic = channel => ["sonarapay","saspay","paynora"].includes(channel?.provider || configuration.provider);
    const merchantFlow = !channels.some(channel => ["sonarapay","paynora"].includes(channel.provider));
    if (form && (draft.saspay_request_id || draft.paynora_request_id)) {
      draft.account_id = account.id;
      draft.country_code = prefix;
      if (save()) go("/paiement-auto");
      else revealPaymentRoute();
      return;
    }
    if (form && configuration.pendingAutomaticPaymentId) {
      go("/confirmation-depot?payment=" + encodeURIComponent(configuration.pendingAutomaticPaymentId));
      return;
    }
    if (form && (draft.request_uncertain || draft.request_id)) {
      revealPaymentRoute();
      submit && (submit.disabled = true);
      notify("sonaraRecoverNotice");
      try {
        const payment = await window.sonaraPay.recover(draft);
        draft.payment_id = payment.id;
        if (save()) go("/confirmation-depot?payment=" + encodeURIComponent(payment.id));
      } catch { notify("sonaraUnknown"); }
      return;
    }
    const autoChannels = allChannels.filter(channel => ["paynora", "saspay"].includes(channel.provider));
    if (form && !manualOnly && autoChannels.length > 0) {
      draft.account_id = account.id;
      draft.country_code = prefix;
      if (save()) go("/paiement-auto");
      else revealPaymentRoute();
      return;
    }
    revealPaymentRoute();
    if (prefix !== "+228" && merchantFlow) {
      document.body.classList.add("merchant-reference-page");
      set(document.querySelector("#deposit-phone-warning"), "merchantPhoneWarning", { length });
      const phoneInput = document.querySelector("#deposit-phone");
      if (phoneInput) phoneInput.dataset.i18nPlaceholder = "merchantPhonePlaceholder";
      const currency = prefix === "+237" ? "XAF" : "XOF";
      document.querySelectorAll("[data-deposit-amount]").forEach(node => {
        node.textContent = `${form ? currency + " " : ""}${new Intl.NumberFormat("fr-FR").format(draft.amount_fcfa)}`;
      });
      const payerLabel = document.querySelector(".deposit-payer-label");
      set(payerLabel, "merchantVerifyPhone");
      window.depositI18n.refresh();
    }
    if (prefix === "+228" && !channels.some(isAutomatic)) {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      document.removeEventListener("deposit-language-change", tick);
      window.removeEventListener("pageshow", tick);
      await window.togoMerchant.mount({
        draft, account, channels, confirmation, save,
        deadline, key, pendingAutomaticPaymentId: configuration.pendingAutomaticPaymentId,
      });
      return;
    }
    channels.forEach(channel => { operators[String(channel.id)] = channel.operatorName; });
    if (draft.country_code && draft.country_code !== prefix) {
      delete draft.phone;
      delete draft.operator;
    }
    draft.account_id = account.id;
    draft.country_code = prefix;
    if (!save()) return;
    document.querySelectorAll("[data-deposit-prefix]").forEach(node => { node.textContent = prefix; });
    document.querySelectorAll("[data-deposit-flag]").forEach(node => { node.innerHTML = flagMarkup(prefix); });
    if (!channels.length) {
      revealPaymentRoute();
      if (confirmation) showMissing(configuration.automaticUnavailable ? "sasUnavailable" : "channelUnavailable");
      else notify(configuration.automaticUnavailable ? "sasUnavailable" : "noChannels");
      return;
    }
    // Habillage KRAKEN du seul parcours manuel ; aucune règle de paiement ici.
    const kraken = !channels.some(isAutomatic) ? window.krakenWave : null;
    kraken?.apply({ amount: draft.amount_fcfa, prefix, length, form });
    const displayValue = (selector, value) => {
      const node = document.querySelector(selector);
      if (!node || !value) return;
      node.removeAttribute("data-i18n");
      node.textContent = value;
    };
    document.querySelector(".deposit-notice strong")?.setAttribute("hidden", "");
    const notice = document.querySelector("[data-notice-body]");
    if (notice) set(notice, "manualDetails");
    if (confirmation) {
      set(document.querySelector(".lumen-wc-payer-note"), "merchantPhoneLengthNote", { length });
      const channel = channels.find(item => String(item.id) === String(draft.operator));
      if (!channel || !String(channel.receiverName || "").trim() ||
          !String(channel.receiverNumber || "").trim()) { showMissing("channelUnavailable"); return; }
      if (isAutomatic(channel)) { showMissing("channelUnavailable"); return; }
      notice?.closest(".deposit-notice")?.remove();
      const confirmationLogo = document.querySelector("[data-confirmation-logo]");
      if (confirmationLogo) populateLogo(confirmationLogo, channel, operatorBrand(channel));
      if (!new RegExp(`^\\d{${length}}$`).test(draft.phone || "")) {
        showMissing();
        return;
      }
      displayValue("[data-merchant-name]", channel.receiverName);
      displayValue("[data-merchant-account]", channel.receiverNumber);
      if (merchantFlow) {
        document.querySelector("[data-merchant-account]")?.closest(".deposit-detail-card")
          ?.classList.add("wave-merchant-account");
      }
      copyValues.merchant_name = channel.receiverName;
      copyValues.merchant_account = channel.receiverNumber;
      // Imported administration templates also use bare account/amount tokens.
      // Replace recognized whole tokens only; never guess an operator's code.
      const ussdValues = {
        amount: String(draft.amount_fcfa),
        account: channel.receiverNumber,
        number: channel.receiverNumber,
        receivernumber: channel.receiverNumber,
        phone: draft.phone,
      };
      const ussd = String(channel.ussdTemplate || "").trim().replace(
        /\{(amount|account|number|receiverNumber|phone)\}|\b(amount|account|number|receiverNumber|phone)\b/gi,
        (_match, braced, bare) => String(ussdValues[(braced || bare).toLowerCase()] || ""),
      );
      const validUssd = /^[*#\d+]{3,100}$/.test(ussd);
      const isWaveChannel = operatorBrand(channel) === "wave";
      const waveWithoutCode = merchantFlow && !validUssd;
      if (validUssd) {
        displayValue("[data-ussd-code]", ussd);
        if (merchantFlow) set(document.querySelector("[data-ussd-code]"), "merchantCode", { code: ussd });
        copyValues.ussd = ussd;
        const dial = document.querySelector("[data-deposit-dial]");
        dial.href = `tel:${encodeURIComponent(ussd)}`;
        dial.removeAttribute("aria-disabled");
      } else {
        const card = document.querySelector(".deposit-ussd-card");
        card.classList.add("manual-transfer-highlight");
        card.querySelectorAll(".signature-code-wrap,.deposit-ussd-actions,.deposit-ussd-instructions:not([data-manual-transfer])").forEach(node => {
          node.hidden = true;
          node.style.display = "none";
        });
        const instructions = card.querySelector("[data-manual-transfer]");
        instructions.hidden = false;
        set(
          instructions,
          isWaveChannel
            ? (prefix === "+221" ? "waveInternationalTransferInstructions" : "waveTransferInstructions")
            : "manualTransferInstructions"
        );
        if (waveWithoutCode) {
          card.classList.add("wave-transfer-info");
          card.setAttribute("role","note");
          const heading = card.querySelector("[data-ussd-heading]");
          if (!heading.id) heading.id = "wave-transfer-info-title";
          card.setAttribute("aria-labelledby",heading.id);
          const icon = document.createElement("span");
          icon.className = "wave-info-icon";
          icon.setAttribute("aria-hidden","true");
          icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/></svg>';
          card.prepend(icon);
        }
      }
      for (const name of ["merchant_name", "merchant_account", "ussd"]) {
        document.querySelectorAll(`[data-copy="${name}"]`).forEach(button => {
          button.disabled = !copyValues[name];
        });
      }
      document.querySelector("[data-selected-operator]").textContent = operators[draft.operator];
      set(document.querySelector("[data-ussd-heading]"), "ussdHeading", { operator: operators[draft.operator] });
      if (!copyValues.ussd) set(document.querySelector("[data-ussd-heading]"),
        waveWithoutCode ? "waveTransferHeading" : "manualTransferHeading");
      document.querySelector("[data-deposit-phone]").textContent = `${prefix} ${draft.phone}`;
      kraken?.confirm({ channel, brand: operatorBrand(channel), ussd: copyValues.ussd, prefix });
      if (merchantFlow) {
        const instructions = document.createElement("div");
        instructions.className = "merchant-reference-instructions";
        for (const translation of ["merchantReferenceStep", "merchantPinStep"]) {
          const line = document.createElement("p");
          set(line, translation);
          instructions.append(line);
        }
        if (!waveWithoutCode) document.querySelector(".deposit-ussd-card").append(instructions);
        const help = document.createElement("p");
        help.dataset.merchantResultHelp = "";
        set(help, "merchantResultHelp");
        document.querySelector(".deposit-validation").prepend(help);
        if (!document.querySelector(".lumen-wc-payer-note")) {
          const phoneWarning = document.createElement("p");
          phoneWarning.className = "merchant-phone-warning";
          set(phoneWarning, "merchantPhoneWarning", { length });
          document.querySelector(".deposit-payer-card").append(phoneWarning);
        }
        set(document.querySelector("[data-deposit-dial]"), "merchantDial");
        set(document.querySelector(".deposit-action[data-copy='ussd']"), "copy");
      }
      set(document.querySelector("[data-deposit-validation]"), "manualDetails");
      const amountCopyButton = document.querySelector('[data-copy="amount"]');
      if (amountCopyButton) amountCopyButton.disabled = false;
      document.querySelector("[data-deposit-result]").disabled = false;
      const resultButton = document.querySelector("[data-deposit-result]");
      const lockTransfer = () => {
        const edit = document.querySelector("[data-deposit-modify]");
        edit.setAttribute("aria-disabled", "true");
        edit.addEventListener("click", event => {
          event.preventDefault();
          notify("manualError");
        });
        const dial = document.querySelector("[data-deposit-dial]");
        dial.removeAttribute("href");
        dial.setAttribute("aria-disabled", "true");
        delete copyValues.ussd;
        document.querySelectorAll('[data-copy="ussd"]').forEach(button => { button.disabled = true; });
      };
      if (draft.manual_request_id) lockTransfer();
      let recording = false;
      resultButton.addEventListener("click", async () => {
        if (recording || expired()) return;
        if (!draft.manual_request_id) draft.manual_request_id = crypto.randomUUID();
        if (!save()) return;
        lockTransfer();
        recording = true;
        resultButton.disabled = true;
        resultButton.classList.add("manual-deposit-busy");
        resultButton.setAttribute("aria-busy", "true");
        set(resultButton, "manualSending");
        notify("manualSending");
        try {
          const response = await fetch("/api/manual-deposits", {
            method: "POST", credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ request_id: draft.manual_request_id,
              channel_id: Number(channel.id), amount_fcfa: draft.amount_fcfa, phone: draft.phone }),
          });
          const payload = await response.json();
          if (!response.ok) throw new Error(payload.error || t("manualError"));
          if (!payload.deposit?.reference) throw new Error(t("manualError"));
          clearInterval(timer);
          displayValue("[data-manual-display-number]", window.paymentDisplayNumber(payload.deposit.reference));
          document.querySelector("[data-manual-display-row]").hidden = false;
          document.removeEventListener("visibilitychange", tick);
          document.removeEventListener("deposit-language-change", tick);
          window.removeEventListener("pageshow", tick);
          set(document.querySelector("[data-deposit-validation]"), "manualRecorded");
          set(notice, "manualRecorded");
          set(resultButton, "manualRecordedShort");
          resultButton.classList.remove("manual-deposit-busy");
          resultButton.removeAttribute("aria-busy");
          let seconds = 20;
          notify("manualRedirect", { seconds });
          const redirectTimer = setInterval(() => {
            seconds -= 1;
            notify("manualRedirect", { seconds });
            if (seconds <= 0) {
              clearInterval(redirectTimer);
              // Remove only this completed draft, never a newer request from another page.
              try {
                const current = JSON.parse(sessionStorage.getItem(key));
                if (current?.manual_request_id === draft.manual_request_id) sessionStorage.removeItem(key);
              } catch {}
              location.replace("/accueil");
            }
          }, 1000);
        } catch (error) {
          status.removeAttribute("data-i18n");
          status.textContent = error.message === "Failed to fetch" || error instanceof TypeError
            ? t("manualError") : error.message;
          resultButton.classList.remove("manual-deposit-busy");
          resultButton.removeAttribute("aria-busy");
          set(resultButton, "result");
          resultButton.disabled = false;
          recording = false;
        }
      });
      return;
    }
    const input = document.querySelector("#deposit-phone");
    const sasFields = window.sasPay.fields(form, configuration.paymentEnvironment);
    if (channels.some(channel => channel.provider === "saspay")) document.body.classList.add("saspay-active");
    input.value = draft.phone || "";
    input.maxLength = 24;
    const options = document.querySelector(".deposit-operator-options");
    channels.forEach(channel => {
      const id = String(channel.id);
      const brand = operatorBrand(channel);
      const logo = document.createElement("span");
      logo.className = `operator-logo${brand === "other" ? "" : ` operator-logo--${brand}`}`;
      populateLogo(logo, channel, brand);
      if (/^#[0-9a-f]{6}$/i.test(channel.logoColor)) logo.style.backgroundColor = channel.logoColor;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "deposit-operator";
      button.dataset.operator = id;
      button.dataset.brand = brand;
      const name = document.createElement("span");
      name.className = "deposit-operator-name";
      name.textContent = channel.operatorName;
      const check = document.createElement("span");
      check.className = "deposit-check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";
      button.append(logo, name, check);
      const choice = document.createElement("div");
      choice.className = "deposit-operator-choice";
      choice.append(button);
      options.append(choice);
    });
    const choose = operator => {
      draft.operator = operator;
      const automatic = isAutomatic(channels.find(channel => String(channel.id) === operator));
      const selectedSasChannel = channels.find(channel=>String(channel.id)===operator);
      sasFields.select(selectedSasChannel);
      const otpArea = document.querySelector("[data-orange-otp]");
      const otpInput = document.querySelector("#deposit-orange-otp");
      otpArea.hidden = !automatic || operator !== "orange_bf";
      otpInput.disabled = otpArea.hidden;
      otpInput.value = "";
      set(otpArea.querySelector("[data-i18n='orangeOtpHelp']"), "orangeOtpHelp",
        { ussd: `*144*4*6*${draft.amount_fcfa}#` });
      if (notice) set(notice, selectedSasChannel?.provider==="saspay" ? "sasFees" : automatic ? "sonaraConsent" : "manualDetails");
      set(submit.querySelector("[data-submit-label]"), automatic ? "sonaraStart" : "submit");
      document.querySelectorAll("[data-operator]").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.operator === operator));
      });
      const selected = channels.find(channel => String(channel.id) === operator);
      submit.disabled = !automatic && (!String(selected?.receiverName || "").trim() ||
        !String(selected?.receiverNumber || "").trim());
      kraken?.operator(selected, length);
      if (submit.disabled) notify("channelUnavailable");
      else if (!draft.manual_request_id) status.textContent = "";
    };
    choose(operators[draft.operator] ? String(draft.operator) : String(channels[0].id));
    document.querySelectorAll("[data-operator]").forEach(button => {
      button.addEventListener("click", () => choose(button.dataset.operator));
    });
    if (draft.manual_request_id) notify("manualError");
    const trackPayment = async (recoverOnly, otp) => {
      if (!draft.request_id) draft.request_id = crypto.randomUUID();
      draft.request_uncertain = true;
      if (!save()) return;
      submit.disabled = true;
      notify("sonaraCreating");
      try {
        const payment = await (recoverOnly
          ? window.sonaraPay.recover(draft) : window.sonaraPay.create(draft, otp));
        draft.payment_id = payment.id;
        delete draft.request_uncertain;
        save();
        go("/confirmation-depot?payment=" + encodeURIComponent(payment.id));
      } catch (error) {
        if (!recoverOnly && !error.uncertain) {
          delete draft.request_uncertain;
          save();
        }
        status.removeAttribute("data-i18n");
        status.textContent = error.message || t("sonaraUnavailable");
        if (draft.request_uncertain) {
          set(submit, "sonaraRecover");
          status.textContent += ` ${t("sonaraRecoverNotice")}`;
        }
        document.body.classList.toggle("narke-recovery", Boolean(draft.request_uncertain));
      } finally { submit.disabled = false; }
    };
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const automatic = isAutomatic(channels.find(channel => String(channel.id) === String(draft.operator)));
      const selectedChannel=channels.find(channel=>String(channel.id)===String(draft.operator));
      if (selectedChannel?.provider==="saspay" && draft.saspay_request_id) {
        await window.sasPay.start({draft,save,button:submit,status,fields:sasFields});
        return;
      }
      if (selectedChannel?.provider==="paynora" && draft.paynora_request_id) {
        await window.payNora.start({draft,save,button:submit,status});
        return;
      }
      if (automatic && draft.request_uncertain) {
        await trackPayment(true);
        return;
      }
      if (expired()) return;
      let phone = input.value.replace(/\D/g, "");
      if (phone.startsWith(prefix.slice(1)) && phone.length === length + 3) phone = phone.slice(3);
      if (!new RegExp(`^\\d{${length}}$`).test(phone)) {
        notify("phoneError", { length, prefix });
        input.focus();
        return;
      }
      draft.phone = phone;
      if (!automatic && draft.manual_request_id) {
        notify("manualError");
        return;
      }
      if (selectedChannel?.provider==="saspay") {
        const customer=sasFields.read();
        if(!customer) return;
        await window.sasPay.start({draft,customer,save,button:submit,status,fields:sasFields});
        return;
      }
      if (selectedChannel?.provider==="paynora") {
        await window.payNora.start({draft,save,button:submit,status});
        return;
      }
      if (automatic) {
        const otpInput = document.querySelector("#deposit-orange-otp");
        const otp = draft.operator === "orange_bf" ? otpInput.value.trim() : "";
        otpInput.value = "";
        if (otp && !/^\d{4,12}$/.test(otp)) {
          notify("sonaraOtpInvalid");
          otpInput.focus();
          return;
        }
        await trackPayment(false, otp || undefined);
        return;
      }
      if (save()) go("/confirmation-depot?mode=manual");
    });
    if (draft.request_uncertain && isAutomatic(channels.find(channel => String(channel.id) === String(draft.operator)))) await trackPayment(true);
    if (configuration.automaticUnavailable) notify("sasUnavailable");
  }).catch(error => {
    if (error.message !== "signIn") {
      revealPaymentRoute();
      if (!expired()) notify(["accountError", "countryError"].includes(error.message) ? error.message : "accountError");
    }
  }).finally(() => {
    document.documentElement.classList.remove("kw-pending");
    content.setAttribute("aria-busy", "false");
  });

  document.querySelectorAll("[data-copy]").forEach(button => {
    if (button.dataset.copy !== "amount") button.disabled = true;
    button.addEventListener("click", async () => {
      if (expired()) return;
      try {
        const value = button.dataset.copy === "amount" ? String(draft.amount_fcfa) : copyValues[button.dataset.copy];
        if (!value) return;
        const selector = {merchant_account:"[data-merchant-account]",merchant_name:"[data-merchant-name]",
          amount:"[data-deposit-amount]",ussd:"[data-ussd-code]"}[button.dataset.copy];
        const result = await window.paymentClipboard.copy(value, document.querySelector(selector));
        if (!expired()) notify(result === "copied" ? "copied" : result === "selected" ? "copySelected" : "copyError");
        if (result === "copied") setTimeout(() => {
          if (status.dataset.i18n === "copied") { status.removeAttribute("data-i18n"); status.textContent = ""; }
        }, 3000);
      } catch { if (!expired()) notify("copyError"); }
    });
  });
  document.querySelector("[data-deposit-dial]")?.addEventListener("click", event => {
    if (copyValues.ussd && !expired()) return;
    event.preventDefault();
    if (!expired()) notify("dialError");
  });
})();

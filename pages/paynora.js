/* Customer-facing payment copy stays neutral; provider credentials remain server-side. */
(() => {
  const base = "/api/paynora/payments";
  const storageKey = "shineray-deposit-draft";
  const { t, set } = window.depositI18n;
  let activeId = null;
  let activeRequestId = null;
  let timer = null;
  let lastPayment = null;

  const trackingUrl = (id, byRequest = false) =>
    "/confirmation-depot?" + (byRequest ? "networkRequest" : "networkPayment") +
    "=" + encodeURIComponent(id);

  function saveDraft(draft) {
    try { sessionStorage.setItem(storageKey, JSON.stringify(draft)); return true; }
    catch { return false; }
  }
  function loadDraft() {
    try { return JSON.parse(sessionStorage.getItem(storageKey)); }
    catch { return null; }
  }
  function go(url) {
    const link = document.createElement("a");
    link.href = url;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
  }
  function money(payment) {
    return `${payment.currency || "FCFA"} ${new Intl.NumberFormat("fr-FR")
      .format(Number(payment.amount_fcfa) || 0)}`;
  }
  function statusText(payment) {
    if (payment.status === "successful") return t("sonaraSuccessful");
    if (payment.status === "failed") return t("sonaraFailed");
    if (payment.status === "review") return t("sonaraReview");
    if (payment.status === "unknown") return t("sonaraUnknown");
    return t("sonaraPending");
  }
  function showPanel() {
    const panel = document.querySelector("[data-paynora-panel]");
    if (!panel) return null;
    document.body.classList.add("paynora-active");
    document.querySelectorAll(
      ".deposit-details,.deposit-ussd-card,.deposit-validation,.deposit-payer-card,.deposit-notice"
    ).forEach(node => { node.hidden = true; });
    panel.hidden = false;
    return panel;
  }
  function render(payment) {
    const panel = showPanel();
    if (!panel) return;
    panel.dataset.paymentStatus = payment.status || "unknown";
    panel.setAttribute("aria-busy", "false");
    const operator = payment.operator?.operatorName || "";
    const status = panel.querySelector("[data-paynora-status]");
    const amount = panel.querySelectorAll("[data-paynora-amount]");
    const instructions = panel.querySelector("[data-paynora-instructions]");
    const checkout = panel.querySelector("[data-paynora-checkout]");
    const reference = panel.querySelector("[data-paynora-reference]");
    panel.querySelector("[data-paynora-operator]").textContent = operator;
    panel.querySelector("[data-paynora-phone]").textContent = payment.phone || "";
    panel.querySelector("[data-paynora-title]").textContent = payment.status === "successful"
      ? t("successTitle") : payment.status === "failed" ? t("sonaraFailedTitle") : t("sasTitle");
    status.textContent = statusText(payment);
    amount.forEach(node => { node.textContent = money(payment); });
    instructions.textContent = payment.nextAction === "phone" ? t("paynoraPhoneInstructions")
      : payment.nextAction === "redirect" ? t("paynoraRedirectInstructions")
        : t("paynoraVerifyInstructions");
    const displayRef = payment.reference || payment.id || "";
    reference.textContent = displayRef && typeof window.paymentDisplayNumber === "function"
      ? window.paymentDisplayNumber(displayRef)
      : displayRef;
    reference.closest("p").hidden = !displayRef;
    checkout.hidden = !payment.checkoutUrl;
    if (payment.checkoutUrl) {
      checkout.href = payment.checkoutUrl;
      checkout.rel = "noopener noreferrer";
      checkout.referrerPolicy = "no-referrer";
    }
    checkout.textContent = t("sasContinue");
    panel.querySelector("[data-paynora-test]").hidden = payment.environment !== "test";
    panel.querySelector("[data-paynora-check]").disabled =
      ["successful", "failed"].includes(payment.status);
    const localDraft = loadDraft();
    const canResume = localDraft?.paynora_request_id === payment.requestId && payment.retryable === true;
    panel.querySelector("[data-paynora-retry]").hidden = !canResume;
    if (payment.status === "successful" && localDraft?.paynora_request_id === payment.requestId) {
      delete localDraft.paynora_request_id;
      delete localDraft.paynora_payment_id;
      saveDraft(localDraft);
    }
    activeId = payment.id || null;
    activeRequestId = payment.requestId || activeRequestId;
    lastPayment = payment;
  }

  async function api(path, payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(base + path, {
        method: payload ? "POST" : "GET",
        credentials: "include",
        cache: "no-store",
        signal: controller.signal,
        keepalive: Boolean(payload),
        headers: payload ? {"Content-Type": "application/json"} : {},
        ...(payload ? {body: JSON.stringify(payload)} : {}),
      });
      if (response.status === 401) {
        location.replace("/connexion");
        const error = new Error(t("signIn"));
        error.auth = true;
        throw error;
      }
      const data = await response.json();
      if (!response.ok || !data.payment) {
        const error = new Error(data.error || t("sonaraUnavailable"));
        error.definitive = [400, 403, 409, 422].includes(response.status);
        error.status = response.status;
        throw error;
      }
      return data.payment;
    } finally {
      clearTimeout(timeout);
    }
  }

  async function start({draft, save, button, status, resume = false}) {
    if (draft.paynora_payment_id && !resume) {
      go(trackingUrl(draft.paynora_payment_id));
      return;
    }
    if (!draft.paynora_request_id) draft.paynora_request_id = crypto.randomUUID();
    if (!draft.currency) draft.currency = draft.country_code === "+237" ? "XAF" : "FCFA";
    if (!save()) {
      status.textContent = t("storage");
      return;
    }
    button.disabled = true;
    status.textContent = t("sonaraCreating");
    try {
      const payment = await api("", {
        requestId: draft.paynora_request_id,
        amount: draft.amount_fcfa,
        operatorId: String(draft.operator),
        phone: draft.phone,
      });
      draft.paynora_payment_id = payment.id;
      save();
      go(trackingUrl(payment.id));
    } catch (error) {
      if (error.auth) return;
      if (error.definitive) {
        delete draft.paynora_request_id;
        delete draft.paynora_payment_id;
        save();
        status.textContent = error.message;
        button.disabled = false;
        return;
      }
      // The first POST may have reached the server; recover the same request only.
      go(trackingUrl(draft.paynora_request_id, true));
    }
  }

  async function refresh(panel) {
    if (panel.getAttribute("aria-busy") === "true") return;
    panel.setAttribute("aria-busy", "true");
    const path = activeId
      ? "/" + encodeURIComponent(activeId)
      : "?requestId=" + encodeURIComponent(activeRequestId || "");
    try {
      render(await api(path));
    } catch (error) {
      panel.setAttribute("aria-busy", "false");
      panel.querySelector("[data-paynora-status]").textContent =
        error.auth ? "" : t("sonaraUnknown");
      const draft = loadDraft();
      const retry = panel.querySelector("[data-paynora-retry]");
      retry.hidden = !(activeRequestId && draft?.paynora_request_id === activeRequestId);
    }
  }

  function mount(ident, byRequest = false) {
    const panel = showPanel();
    if (!panel) return;
    activeId = byRequest ? null : ident;
    activeRequestId = byRequest ? ident : null;
    const amount = panel.querySelectorAll("[data-paynora-amount]");
    const draft = loadDraft();
    if (draft?.paynora_request_id === ident) {
      amount.forEach(node => {
        node.textContent = `${draft.currency || "FCFA"} ${new Intl.NumberFormat("fr-FR")
          .format(Number(draft.amount_fcfa) || 0)}`;
      });
    }
    panel.querySelector("[data-paynora-check]").addEventListener("click", () => refresh(panel));
    panel.querySelector("[data-paynora-retry]").addEventListener("click", async event => {
      const button = event.currentTarget;
      const current = loadDraft();
      if (!current || current.paynora_request_id !== activeRequestId) return;
      button.disabled = true;
      await start({draft: current, save: () => saveDraft(current), button,
        status: panel.querySelector("[data-paynora-status]"), resume: true});
    });
    refresh(panel);
    clearInterval(timer);
    timer = setInterval(() => {
      if (!document.hidden) refresh(panel);
    }, 12000);
  }

  document.addEventListener("deposit-language-change", () => {
    if (lastPayment) render(lastPayment);
  });
  window.payNora = {start, mount, trackingUrl};
})();

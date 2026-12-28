/* Unified automatic checkout UI (Paynora & SasPay); provider calls are server-side and success is credit-verified. */
(() => {
  "use strict";

  const page = document.querySelector("[data-checkout]");
  if (!page) return;
  if (location.pathname === "/paynora-checkout") {
    history.replaceState(history.state, "", "/paiement-auto" + location.search + location.hash);
  }

  const storageKey = "shineray-deposit-draft";
  const panels = [...page.querySelectorAll("[data-state-panel]")];
  const networkList = page.querySelector("[data-network-list]");
  const loadStatus = page.querySelector("[data-load-status]");
  const manualLink = page.querySelector("[data-manual-link]");
  const phoneForm = page.querySelector('[data-form="phone"]');
  const confirmForm = page.querySelector('[data-form="confirm"]');
  const phoneInput = page.querySelector("#mobile-number");
  const phoneError = page.querySelector("[data-validation]");
  const otpBlock = page.querySelector("[data-otp-field]");
  const otpInput = page.querySelector("#payment-otp");
  const otpInstructions = page.querySelector("[data-otp-instructions]");
  const pendingStatus = page.querySelector("[data-pending-status]");
  const pendingInstructions = page.querySelector("[data-pending-instructions]");
  const checkoutLink = page.querySelector("[data-checkout-link]");
  const pendingReference = page.querySelector("[data-pending-reference]");
  const pendingReferenceValue = page.querySelector("[data-payment-reference]");
  const verifyButton = page.querySelector('[data-action="verify"]');
  const retrySameButton = page.querySelector('[data-action="retry-same"]');
  const failureReference = page.querySelector("[data-failure-reference]");
  const testModeCopy = page.querySelector("[data-test-mode-copy]");
  const successReference = page.querySelector("[data-success-reference]");
  const successCountdown = page.querySelector("[data-success-countdown]");
  const failureCountdown = page.querySelector("[data-failure-countdown]");

  const copy = {
    loading: ["Chargement des moyens de paiement…", "Loading payment methods…"],
    noMethods: ["Aucun paiement automatique n’est disponible pour le moment.", "No automatic payment method is available right now."],
    loadError: ["Impossible de charger le paiement. Réessayez ou revenez à Recharger.", "Could not load payment options. Retry or return to Top up."],
    missingAmount: ["Choisissez d’abord un montant sur la page Recharger.", "Choose an amount on the Top up page first."],
    expired: ["Ce choix a expiré. Revenez à Recharger pour continuer.", "This selection has expired. Return to Top up to continue."],
    phoneInvalid: ["Saisissez un numéro valide pour votre pays.", "Enter a valid phone number for your country."],
    beninPrefix: ["Le numéro béninois doit commencer par 01 et contenir 10 chiffres.", "Benin numbers must start with 01 and have 10 digits."],
    otpInvalid: ["Saisissez le code temporaire (4 à 12 chiffres), jamais votre code PIN.", "Enter the temporary code (4 to 12 digits), never your PIN."],
    storage: ["Impossible de conserver cette demande sur cet appareil. Autorisez le stockage puis réessayez.", "This request could not be saved on this device. Allow browser storage and try again."],
    sending: ["Envoi de la demande…", "Sending the request…"],
    pendingPhone: ["La demande a été envoyée. Validez-la sur votre téléphone, puis attendez la confirmation.", "The request was sent. Approve it on your phone and wait for confirmation."],
    pendingRedirect: ["Une étape de paiement reste à valider. Utilisez le bouton sécurisé ci-dessous.", "A payment step still needs approval. Use the secure button below."],
    pendingCheck: ["Vérification en cours. Aucun crédit n’est appliqué avant confirmation.", "Verification is in progress. No credit is applied before confirmation."],
    pendingUnknown: ["Le résultat n’est pas encore confirmé. Ne relancez pas un autre paiement.", "The result is not confirmed yet. Do not start another payment."],
    pendingReview: ["Votre demande nécessite une vérification. Consultez l’historique avant tout nouveau paiement.", "Your request needs review. Check your history before starting another payment."],
    pendingError: ["La connexion est interrompue. Cette même demande sera vérifiée sans la renvoyer.", "The connection was interrupted. This same request will be checked without resending it."],
    notFound: ["Demande introuvable. Vous pouvez reprendre la même demande, sans en créer une nouvelle.", "Request not found. You can resume the same request without creating a new one."],
    genericError: ["La demande n’a pas pu être confirmée. Vérifiez son statut avant de réessayer.", "The request could not be confirmed. Check its status before trying again."],
    testModeTitle: ["Paiement non confirmé", "Payment not confirmed"],
  };

  let language = "fr";
  let draft = null;
  let configuration = null;
  let account = null;
  let allowedNetworks = [];
  let selectedNetwork = null;
  let activeProvider = "paynora";
  let currentOtp = "";
  let lastPayment = null;
  let activePaymentId = null;
  let activeRequestId = null;

  const providerApiBase = () => activeProvider === "saspay" ? "/api/saspay/payments" : "/api/paynora/payments";
  const draftRequestKey = () => activeProvider === "saspay" ? "saspay_request_id" : "paynora_request_id";
  const draftPaymentKey = () => activeProvider === "saspay" ? "saspay_payment_id" : "paynora_payment_id";
  let phoneLength = 0;
  let countryPrefix = "";
  let currency = "XOF";
  let busy = false;
  let refreshing = false;
  let pollTimer = null;
  let successTimer = null;
  let resultSeconds = 10;

  const select = (selector, root = page) => root.querySelector(selector);
  const setText = (node, value) => {
    if (node) node.textContent = value == null ? "" : String(value);
  };
  const message = key => copy[key]?.[language] || copy.genericError[language];

  function applyLanguage() {
    document.documentElement.lang = language;
    page.querySelectorAll("[data-copy-fr][data-copy-en]").forEach(node => {
      node.textContent = node.dataset[`copy${language === "fr" ? "Fr" : "En"}`];
    });
    page.querySelectorAll("[data-placeholder-fr][data-placeholder-en]").forEach(node => {
      node.placeholder = node.dataset[`placeholder${language === "fr" ? "Fr" : "En"}`];
    });
    page.querySelectorAll("[data-language]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
    [loadStatus, pendingStatus, phoneError, select("[data-confirm-error]")].forEach(node => {
      if (node?.dataset.messageKey) setText(node, message(node.dataset.messageKey));
    });
    const labels = {
      fr: {networks: "Opérateur de paiement", language: "Langue", checkout: "Continuer le paiement"},
      en: {networks: "Payment operator", language: "Language", checkout: "Continue payment"},
    };
    networkList?.setAttribute("aria-label", labels[language].networks);
    page.querySelector(".checkout__language")?.setAttribute("aria-label", labels[language].language);
    if (checkoutLink && !checkoutLink.hidden) setText(checkoutLink, labels[language].checkout);
    if (page.dataset.state === "pending" && lastPayment) updatePendingInstruction(lastPayment);
  }

  function setMessage(node, key) {
    if (!node) return;
    node.dataset.messageKey = key;
    setText(node, message(key));
  }

  function showState(name, focus = false) {
    page.dataset.state = name;
    panels.forEach(panel => { panel.hidden = panel.dataset.statePanel !== name; });
    if (focus) {
      const heading = select(`[data-state-panel="${name}"] h1`);
      heading?.setAttribute("tabindex", "-1");
      heading?.focus({preventScroll: true});
    }
  }

  function readDraft() {
    try {
      const value = JSON.parse(sessionStorage.getItem(storageKey));
      return value && typeof value === "object" ? value : null;
    } catch {
      return null;
    }
  }

  function saveDraft() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(draft));
      return true;
    } catch {
      setMessage(loadStatus, "storage");
      loadStatus.hidden = false;
      return false;
    }
  }

  function validAmountDraft(value) {
    return Number.isSafeInteger(value?.amount_fcfa)
      && value.amount_fcfa >= 3000
      && value.amount_fcfa <= 500000000
      && [1, 2].includes(value.channel)
      && Number.isFinite(value.created_at)
      && Date.now() >= value.created_at;
  }

  function formatAmount(amount) {
    return new Intl.NumberFormat("fr-FR").format(Number(amount) || 0);
  }

  function displayAmount(amount = draft?.amount_fcfa) {
    setText(select("[data-amount]"), formatAmount(amount));
    setText(select("[data-currency]"), currency);
    page.querySelectorAll("[data-confirm-amount]").forEach(node => {
      setText(node, `${formatAmount(amount)} ${currency}`);
    });
  }

  function displayContact(phone = draft?.phone, network = selectedNetwork) {
    const value = phone ? `${countryPrefix}${String(phone).replace(/\D/g, "")}` : "—";
    page.querySelectorAll("[data-confirm-phone]").forEach(node => setText(node, value));
    page.querySelectorAll("[data-confirm-operator]").forEach(node => setText(node, network?.operatorName || "—"));
    setText(select("[data-selected-operator]"), network?.operatorName || "—");
  }

  function networkName(id) {
    const names = {
      mtn_momo: "MTN Mobile Money",
      moov_money: "Moov Money",
      orange_money: "Orange Money",
      togocel: "Togocel Money",
      celtiis_cash: "Celtiis Cash",
      wave: "Wave",
      free_money: "Free Money",
      expresso: "Expresso",
    };
    return names[id] || "";
  }

  function renderNetworks() {
    networkList.replaceChildren();
    allowedNetworks.forEach(network => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "network-option";
      button.dataset.operator = network.id;
      button.setAttribute("aria-label", network.operatorName || networkName(network.id));

      const label = document.createElement("span");
      label.textContent = network.operatorName || networkName(network.id);
      const chevron = document.createElement("span");
      chevron.className = "network-option__chevron";
      chevron.setAttribute("aria-hidden", "true");
      button.append(label, chevron);
      button.addEventListener("click", () => chooseNetwork(network));
      networkList.append(button);
    });
    networkList.setAttribute("aria-busy", "false");
  }

  function chooseNetwork(network) {
    if (!allowedNetworks.some(item => String(item.id) === String(network.id))) return;
    if (network.provider === "manual") {
      delete draft.paynora_request_id;
      delete draft.paynora_payment_id;
      delete draft.saspay_request_id;
      delete draft.saspay_payment_id;
      delete draft.phone;
      draft.operator = String(network.id);
      if (saveDraft()) location.assign("/choisir-operateur?mode=manual");
      return;
    }
    selectedNetwork = network;
    activeProvider = network.provider === "saspay" ? "saspay" : "paynora";
    currentOtp = "";
    draft.operator = String(network.id);
    delete draft.phone;
    phoneInput.value = "";
    phoneInput.removeAttribute("aria-invalid");
    if (otpBlock && otpInput) {
      const needsOtp = network.requiresOtp === true;
      otpBlock.hidden = !needsOtp;
      otpInput.disabled = !needsOtp;
      otpInput.required = needsOtp;
      otpInput.value = "";
      if (otpInstructions) {
        const cleaned = String(network.otpInstructions || "").replace(/saspay|paynora/gi, "le service de paiement").trim();
        setText(otpInstructions, cleaned);
        otpInstructions.hidden = !cleaned;
      }
    }
    setText(phoneError, "");
    delete phoneError.dataset.messageKey;
    displayContact("", network);
    saveDraft();
    showState("phone", true);
    window.setTimeout(() => phoneInput.focus({preventScroll: true}), 0);
  }

  function fillPrefix() {
    setText(select("[data-dial-code]"), countryPrefix);
  }

  function showLoadError(key) {
    page.setAttribute("aria-busy", "false");
    networkList.replaceChildren();
    networkList.hidden = true;
    networkList.setAttribute("aria-busy", "false");
    setMessage(loadStatus, key);
    loadStatus.hidden = false;
    showState("network");
  }

  async function api(path, payload) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(providerApiBase() + path, {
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
        const error = new Error("Connexion requise.");
        error.auth = true;
        throw error;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.payment) {
        const error = new Error(data.error || message("genericError"));
        error.status = response.status;
        throw error;
      }
      return data.payment;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function paymentPath() {
    return activePaymentId
      ? `/${encodeURIComponent(activePaymentId)}`
      : `?requestId=${encodeURIComponent(activeRequestId || "")}`;
  }

  function clearPolling() {
    window.clearTimeout(pollTimer);
    pollTimer = null;
  }

  function schedulePolling() {
    clearPolling();
    if (!activePaymentId && !activeRequestId) return;
    pollTimer = window.setTimeout(() => {
      if (document.hidden) {
        schedulePolling();
        return;
      }
      refreshPayment();
    }, 10000);
  }

  function stopResultCountdown() {
    window.clearInterval(successTimer);
    successTimer = null;
  }

  function startResultCountdown(output) {
    stopResultCountdown();
    resultSeconds = 10;
    setText(output, resultSeconds);
    successTimer = window.setInterval(() => {
      resultSeconds -= 1;
      setText(output, Math.max(0, resultSeconds));
      if (resultSeconds <= 0) {
        stopResultCountdown();
        location.replace("/accueil");
      }
    }, 1000);
  }

  function setReference(node, value) {
    if (!node) return;
    const raw = String(value || "").trim();
    const reference = raw && typeof window.paymentDisplayNumber === "function"
      ? window.paymentDisplayNumber(raw)
      : raw;
    node.hidden = !reference;
    const output = node.querySelector("[data-success-reference-value], [data-failure-reference-value], [data-payment-reference]");
    setText(output, reference);
  }

  function updatePaymentSummary(payment) {
    if (Number.isSafeInteger(payment.amount_fcfa)) displayAmount(payment.amount_fcfa);
    if (typeof payment.currency === "string" && /^[A-Z]{3}$/.test(payment.currency)) {
      currency = payment.currency;
      setText(select("[data-currency]"), currency);
    }
    if (payment.countryCode && payment.countryCode === configuration?.countryCode) {
      countryPrefix = payment.countryCode;
      fillPrefix();
    }
    const network = allowedNetworks.find(item => item.id === payment.operator?.id) || selectedNetwork;
    if (network) selectedNetwork = network;
    const storedDigits = String(payment.phone || "").replace(/\D/g, "");
    const prefixDigits = countryPrefix.replace(/\D/g, "");
    const storedPhone = storedDigits
      ? (storedDigits.startsWith(prefixDigits) && storedDigits.length === phoneLength + prefixDigits.length
        ? storedDigits.slice(prefixDigits.length) : storedDigits)
      : draft?.phone;
    displayContact(storedPhone, network);
  }

  function paymentIsSuccessful(payment) {
    return payment?.status === "successful" && payment.credited === true;
  }

  function renderPending(payment) {
    showState("pending");
    finishSendingDisplay();
    const inferredAction = payment.nextAction || (payment.checkoutUrl ? "redirect" : "phone");
    setMessage(pendingStatus, payment.status === "review" ? "pendingReview"
      : payment.status === "unknown" ? "pendingUnknown"
        : inferredAction === "phone" ? "pendingPhone"
          : inferredAction === "redirect" ? "pendingRedirect" : "pendingCheck");
    setReference(pendingReference, payment.reference || payment.id);
    updatePendingInstruction({...payment, nextAction: inferredAction});

    let validCheckoutUrl = "";
    try {
      const url = new URL(payment.checkoutUrl || "");
      if (url.protocol === "https:") validCheckoutUrl = url.href;
    } catch { /* An absent or invalid URL is not rendered as a link. */ }
    checkoutLink.hidden = !validCheckoutUrl;
    if (validCheckoutUrl) {
      checkoutLink.href = validCheckoutUrl;
      checkoutLink.rel = "noopener noreferrer";
      checkoutLink.referrerPolicy = "no-referrer";
    }
    if (validCheckoutUrl) setText(checkoutLink, language === "fr" ? "Continuer le paiement" : "Continue payment");

    verifyButton.hidden = false;
    retrySameButton.hidden = !(payment.retryable === true && selectedNetwork && draft?.phone);
    schedulePolling();
  }

  function updatePendingInstruction(payment) {
    const instruction = pendingInstructions;
    if (payment.nextAction === "phone") {
      setText(instruction, language === "fr"
        ? "Validez la demande sur votre téléphone. La page affichera le résultat après confirmation."
        : "Approve the request on your phone. This page will show the result after confirmation.");
      instruction.hidden = false;
    } else if (payment.nextAction === "redirect") {
      setText(instruction, message("pendingRedirect"));
      instruction.hidden = false;
    } else {
      instruction.hidden = true;
      setText(instruction, "");
    }
  }

  function preparePendingDisplay() {
    const sendingActions = select('[data-form="sending"] .form-actions');
    const cancel = select('[data-form="sending"] [data-copy-fr="Annuler avant paiement"]');
    if (sendingActions) sendingActions.hidden = false;
    if (cancel) cancel.hidden = false;
  }

  function finishSendingDisplay() {
    const sendingActions = select('[data-form="sending"] .form-actions');
    const cancel = select('[data-form="sending"] [data-copy-fr="Annuler avant paiement"]');
    const independentWarning = select('[data-form="sending"] .independent-warning');
    if (sendingActions) sendingActions.hidden = true;
    if (cancel) cancel.hidden = true;
    if (independentWarning) independentWarning.hidden = true;
  }

  function renderPayment(payment) {
    lastPayment = payment;
    if (!payment || typeof payment !== "object") {
      showState("pending");
      setMessage(pendingStatus, "pendingUnknown");
      finishSendingDisplay();
      verifyButton.hidden = false;
      retrySameButton.hidden = !(selectedNetwork && draft?.phone && activeRequestId);
      schedulePolling();
      return;
    }
    if (payment.provider === "saspay" || payment.provider === "paynora") {
      activeProvider = payment.provider;
    }
    if (payment.id) activePaymentId = String(payment.id);
    if (payment.requestId) activeRequestId = String(payment.requestId);
    if (activeRequestId) draft[draftRequestKey()] = activeRequestId;
    if (activePaymentId) draft[draftPaymentKey()] = activePaymentId;
    saveDraft();
    updatePaymentSummary(payment);

    if (paymentIsSuccessful(payment)) {
      clearPolling();
      stopResultCountdown();
      showState("success", true);
      setReference(successReference, payment.reference || payment.id);
      startResultCountdown(successCountdown);
      return;
    }

    if ((payment.status === "failed" || payment.status === "test_successful") && payment.credited !== true) {
      clearPolling();
      stopResultCountdown();
      showState("failure", true);
      setReference(failureReference, payment.reference || payment.id);
      startResultCountdown(failureCountdown);
      const isTest = payment.environment === "test" || payment.environment === "sandbox"
        || payment.status === "test_successful" || payment.errorCode === "test_mode";
      testModeCopy.hidden = !isTest;
      select("[data-failure-copy]").hidden = isTest;
      const retry = select('[data-action="new-payment"]');
      retry.hidden = isTest;
      if (isTest) {
        const title = select("[data-failure-title]");
        title.dataset.copyFr = copy.testModeTitle[0];
        title.dataset.copyEn = copy.testModeTitle[1];
        setText(title, message("testModeTitle"));
      }
      return;
    }

    if (payment.status === "successful" && payment.credited !== true) {
      renderPending({...payment, status: "unknown"});
      return;
    }
    renderPending(payment);
  }

  async function refreshPayment() {
    if (refreshing || (!activePaymentId && !activeRequestId)) return;
    refreshing = true;
    verifyButton.disabled = true;
    try {
      const payment = await api(paymentPath());
      renderPayment(payment);
    } catch (error) {
      if (error.auth) return;
      showState("pending");
      finishSendingDisplay();
      if (error.status === 404) {
        setMessage(pendingStatus, "notFound");
        retrySameButton.hidden = !(selectedNetwork && draft?.phone && activeRequestId);
      } else {
        setMessage(pendingStatus, "pendingError");
        retrySameButton.hidden = true;
      }
      verifyButton.hidden = false;
      schedulePolling();
    } finally {
      refreshing = false;
      verifyButton.disabled = false;
    }
  }

  async function sendPayment(retrySame = false) {
    if (busy || !draft || !selectedNetwork || !draft.phone) return;
    activeProvider = selectedNetwork.provider === "saspay" ? "saspay" : "paynora";
    const reqKey = draftRequestKey();
    const payKey = draftPaymentKey();
    if (!retrySame && draft[reqKey]) {
      await refreshPayment();
      return;
    }
    if (!draft[reqKey]) draft[reqKey] = crypto.randomUUID();
    activeRequestId = draft[reqKey];
    activePaymentId = draft[payKey] || null;
    if (!saveDraft()) return;

    busy = true;
    clearPolling();
    showState("pending");
    preparePendingDisplay();
    setMessage(pendingStatus, "sending");
    verifyButton.hidden = true;
    retrySameButton.hidden = true;
    checkoutLink.hidden = true;
    try {
      const payload = {
        requestId: activeRequestId,
        amount: draft.amount_fcfa,
        operatorId: String(selectedNetwork.id),
        phone: draft.phone,
      };
      if (activeProvider === "saspay" && currentOtp) payload.otp = currentOtp;
      const payment = await api("", payload);
      currentOtp = "";
      if (otpInput) otpInput.value = "";
      renderPayment(payment);
    } catch (error) {
      if (error.auth) return;
      if ([400, 403, 409, 422, 429].includes(error.status)) {
        // The server rejected this submission before accepting a payment.
        delete draft[reqKey];
        delete draft[payKey];
        activeRequestId = null;
        activePaymentId = null;
        saveDraft();
        showState("confirmation");
        const status = select("[data-confirm-error]");
        if (status) {
          status.hidden = false;
          const serverMsg = String(error.message || "").replace(/saspay|paynora/gi, "le paiement automatique").trim();
          if (serverMsg && serverMsg !== message("genericError")) {
            delete status.dataset.messageKey;
            setText(status, serverMsg);
          } else {
            setMessage(status, "genericError");
          }
        }
        return;
      }
      // A lost response is ambiguous. Recover the same id with GET; never POST
      // a fresh request automatically after an interrupted connection.
      showState("pending");
      finishSendingDisplay();
      setMessage(pendingStatus, "pendingError");
      await refreshPayment();
    } finally {
      busy = false;
    }
  }

  function showConfirmation() {
    const digits = phoneInput.value.replace(/\D/g, "");
    const prefixDigits = countryPrefix.replace(/\D/g, "");
    const national = digits.startsWith(prefixDigits) && digits.length === phoneLength + prefixDigits.length
      ? digits.slice(prefixDigits.length) : digits;
    if (!new RegExp(`^\\d{${phoneLength}}$`).test(national)) {
      phoneInput.setAttribute("aria-invalid", "true");
      setMessage(phoneError, "phoneInvalid");
      phoneInput.focus();
      return;
    }
    if (selectedNetwork?.provider === "saspay" && countryPrefix === "+229" && !/^01\d{8}$/.test(national)) {
      phoneInput.setAttribute("aria-invalid", "true");
      setMessage(phoneError, "beninPrefix");
      phoneInput.focus();
      return;
    }
    if (selectedNetwork?.requiresOtp) {
      const otp = String(otpInput?.value || "").trim();
      if (!/^\d{4,12}$/.test(otp)) {
        setMessage(phoneError, "otpInvalid");
        otpInput?.focus();
        return;
      }
      currentOtp = otp;
    } else {
      currentOtp = "";
    }
    phoneInput.removeAttribute("aria-invalid");
    setText(phoneError, "");
    delete phoneError.dataset.messageKey;
    draft.operator = String(selectedNetwork.id);
    draft.phone = national;
    if (!saveDraft()) return;
    displayAmount();
    displayContact(national, selectedNetwork);
    const confirmError = select("[data-confirm-error]");
    if (confirmError) confirmError.hidden = true;
    showState("confirmation", true);
  }

  function newPayment() {
    clearPolling();
    stopResultCountdown();
    delete draft.paynora_request_id;
    delete draft.paynora_payment_id;
    delete draft.saspay_request_id;
    delete draft.saspay_payment_id;
    delete draft.operator;
    delete draft.phone;
    activePaymentId = null;
    activeRequestId = null;
    selectedNetwork = null;
    currentOtp = "";
    phoneInput.value = "";
    if (otpInput) otpInput.value = "";
    phoneInput.removeAttribute("aria-invalid");
    setText(phoneError, "");
    delete phoneError.dataset.messageKey;
    if (!saveDraft()) return;
    showState("network", true);
  }

  async function loadCheckout() {
    page.setAttribute("aria-busy", "true");
    setMessage(loadStatus, "loading");
    loadStatus.hidden = false;
    networkList.hidden = false;
    draft = readDraft();
    const hasSavedPayment = Boolean(
      draft?.paynora_request_id || draft?.paynora_payment_id
      || draft?.saspay_request_id || draft?.saspay_payment_id
    );
    if (!validAmountDraft(draft) || (!hasSavedPayment && Date.now() - draft.created_at >= 20 * 60 * 1000)) {
      showLoadError(draft && Date.now() - draft.created_at >= 20 * 60 * 1000 ? "expired" : "missingAmount");
      return;
    }

    const accountResponse = await fetch("/api/me", {credentials: "include", cache: "no-store"});
    if (accountResponse.status === 401) {
      location.replace("/connexion");
      return;
    }
    if (!accountResponse.ok) throw new Error("account");
    account = await accountResponse.json();
    if (draft.account_id && String(draft.account_id) !== String(account.id)) {
      sessionStorage.removeItem(storageKey);
      showLoadError("missingAmount");
      return;
    }

    const response = await fetch("/api/payment-channels/me", {credentials: "include", cache: "no-store"});
    if (response.status === 401) {
      location.replace("/connexion");
      return;
    }
    if (!response.ok) throw new Error("channels");
    configuration = await response.json();
    countryPrefix = String(configuration.countryCode || "");
    phoneLength = Number(configuration.phoneLength);
    if (!/^\+\d{1,4}$/.test(countryPrefix) || !Number.isInteger(phoneLength) || phoneLength < 6 || phoneLength > 12) {
      throw new Error("country");
    }
    if (draft.country_code && draft.country_code !== countryPrefix) {
      delete draft.phone;
      delete draft.operator;
      delete draft.paynora_request_id;
      delete draft.paynora_payment_id;
      delete draft.saspay_request_id;
      delete draft.saspay_payment_id;
    }
    draft.account_id = account.id;
    draft.country_code = countryPrefix;
    currency = countryPrefix === "+237" ? "XAF" : "XOF";
    displayAmount();
    fillPrefix();

    const allChannels = Array.isArray(configuration.channels) ? configuration.channels : [];
    const automaticChannels = allChannels.filter(channel =>
      (channel?.provider === "paynora" || channel?.provider === "saspay")
      && typeof channel.id === "string" && channel.operatorName);
    const manualChannels = allChannels.filter(channel =>
      channel?.provider === "manual"
      && channel.id != null && channel.operatorName);
    allowedNetworks = [...automaticChannels, ...manualChannels];
    manualLink.hidden = true;
    renderNetworks();
    loadStatus.hidden = true;
    page.setAttribute("aria-busy", "false");
    if (!saveDraft()) return;

    if (draft.saspay_request_id || draft.saspay_payment_id) {
      activeProvider = "saspay";
      activeRequestId = draft.saspay_request_id || null;
      activePaymentId = draft.saspay_payment_id || null;
      selectedNetwork = allowedNetworks.find(item => item.id === draft.operator) || null;
      if (draft.phone) phoneInput.value = draft.phone;
      displayContact(draft.phone, selectedNetwork);
      showState("pending");
      setMessage(pendingStatus, "pendingCheck");
      await refreshPayment();
      return;
    }
    if (draft.paynora_request_id || draft.paynora_payment_id) {
      activeProvider = "paynora";
      activeRequestId = draft.paynora_request_id || null;
      activePaymentId = draft.paynora_payment_id || null;
      selectedNetwork = allowedNetworks.find(item => item.id === draft.operator) || null;
      if (draft.phone) phoneInput.value = draft.phone;
      displayContact(draft.phone, selectedNetwork);
      showState("pending");
      setMessage(pendingStatus, "pendingCheck");
      await refreshPayment();
      return;
    }
    if (!allowedNetworks.length) {
      networkList.hidden = true;
      setMessage(loadStatus, "noMethods");
      loadStatus.hidden = false;
      return;
    }
    showState("network");
  }

  page.querySelectorAll("[data-language]").forEach(button => {
    button.addEventListener("click", () => {
      language = button.dataset.language === "en" ? "en" : "fr";
      applyLanguage();
      if (page.dataset.state === "pending" && pendingStatus) {
        const key = pendingStatus.dataset.messageKey;
        if (key) setMessage(pendingStatus, key);
      }
    });
  });
  page.querySelectorAll('[data-action="back"]').forEach(button => {
    button.addEventListener("click", () => {
      if (page.dataset.state === "confirmation") showState("phone", true);
      else showState("network", true);
    });
  });
  select('[data-action="cancel"]')?.addEventListener("click", () => {
    if (!draft?.paynora_request_id && !draft?.saspay_request_id) location.assign("/recharger");
    else refreshPayment();
  });
  phoneForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (busy) return;
    showConfirmation();
  });
  confirmForm?.addEventListener("submit", event => {
    event.preventDefault();
    sendPayment(false);
  });
  select('[data-action="verify"]')?.addEventListener("click", refreshPayment);
  retrySameButton?.addEventListener("click", () => sendPayment(true));
  page.querySelectorAll('[data-action="new-payment"]').forEach(button => {
    button.addEventListener("click", newPayment);
  });
  page.querySelectorAll("a[href]").forEach(link => {
    link.addEventListener("click", () => {
      if (page.dataset.state === "success" || page.dataset.state === "failure") stopResultCountdown();
    });
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && page.dataset.state === "pending") refreshPayment();
  });

  applyLanguage();
  loadCheckout().catch(error => {
    if (error?.auth) return;
    showLoadError("loadError");
  });
})();

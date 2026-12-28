(() => {
  const status = document.querySelector("[data-payment-status]");
  const formAmount = document.querySelector("#amount");
  const format = (value) => new Intl.NumberFormat("fr-FR").format(value).replace(/\u202f/g, " ");
  const isLumenRetrait = document.body.classList.contains("lumen-retrait-page");
  const isLumenRecharge = document.body.classList.contains("lumen-depot-page");
  document.querySelectorAll("[data-amount-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      formAmount.value = button.dataset.amountChoice;
      if (action?.dataset.paymentKind === "recharge") {
        formAmount.removeAttribute("aria-invalid");
        if (status) status.textContent = "";
      }
      document.querySelectorAll("[data-amount-choice]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    });
  });
  document.querySelectorAll("[data-channel-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-channel-choice]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    });
  });
  const action = document.querySelector("[data-payment-action]");
  if (isLumenRecharge && action) {
    const countryLabel = document.querySelector("[data-payment-country]");
    const countryFlag = document.querySelector("[data-payment-country-flag]");
    const methods = document.querySelector("[data-payment-methods]");
    const countryFlags = {
      BJ: '<svg viewBox="0 0 36 26" aria-hidden="true"><path fill="#008751" d="M0 0h12v26H0z"/><path fill="#fcd116" d="M12 0h24v13H12z"/><path fill="#e8112d" d="M12 13h24v13H12z"/></svg>',
      TG: '<svg viewBox="0 0 36 26" aria-hidden="true"><path fill="#006a4e" d="M0 0h36v26H0z"/><path fill="#ffce00" d="M0 5.2h36v5.2H0zm0 10.4h36v5.2H0z"/><path fill="#d21034" d="M0 0h15.6v15.6H0z"/><path fill="#fff" d="m7.8 2.9 1.2 3.6h3.8l-3.1 2.2 1.2 3.6-3.1-2.2-3.1 2.2 1.2-3.6-3.1-2.2h3.8z"/></svg>',
      CI: '<svg viewBox="0 0 36 26" aria-hidden="true"><path fill="#f77f00" d="M0 0h12v26H0z"/><path fill="#fff" d="M12 0h12v26H12z"/><path fill="#009e60" d="M24 0h12v26H24z"/></svg>',
      BF: '<svg viewBox="0 0 36 26" aria-hidden="true"><path fill="#ef2b2d" d="M0 0h36v13H0z"/><path fill="#009e49" d="M0 13h36v13H0z"/><path fill="#fcd116" d="m18 6 1.5 4.5H24l-3.7 2.7 1.4 4.5-3.7-2.8-3.7 2.8 1.4-4.5L12 10.5h4.5z"/></svg>',
      NE: '<svg viewBox="0 0 36 26" aria-hidden="true"><path fill="#e05206" d="M0 0h36v8.7H0z"/><path fill="#fff" d="M0 8.7h36v8.6H0z"/><path fill="#0db02b" d="M0 17.3h36V26H0z"/><circle cx="18" cy="13" r="3.2" fill="#e05206"/></svg>',
      CM: '<svg viewBox="0 0 36 26" aria-hidden="true"><path fill="#007a5e" d="M0 0h12v26H0z"/><path fill="#ce1126" d="M12 0h12v26H12z"/><path fill="#fcd116" d="M24 0h12v26H24z"/><path fill="#fcd116" d="m18 7 1.4 3.5h3.8l-3.1 2.3 1.2 3.8-3.3-2.3-3.3 2.3 1.2-3.8-3.1-2.3h3.8z"/></svg>',
      SN: '<svg viewBox="0 0 36 26" aria-hidden="true"><path fill="#00853f" d="M0 0h12v26H0z"/><path fill="#fdef42" d="M12 0h12v26H12z"/><path fill="#e31b23" d="M24 0h12v26H24z"/><path fill="#00853f" d="m18 7 1.4 3.5h3.8l-3.1 2.3 1.2 3.8-3.3-2.3-3.3 2.3 1.2-3.8-3.1-2.3h3.8z"/></svg>',
    };
    const pendingMessage = configuration =>
      configuration.pendingAutomaticPaymentId || configuration.pendingSaspayPaymentId ||
      configuration.pendingPaynoraPaymentId;
    const setMethodMessage = text => {
      methods.replaceChildren();
      const row = document.createElement("span");
      row.className = "lumen-channel-opt";
      row.textContent = text;
      methods.append(row);
    };
    action.disabled = true;
    fetch("/api/payment-channels/me", { credentials: "include", cache: "no-store" })
      .then(async response => {
        if (response.status === 401) { location.replace("/connexion"); throw new Error("Connexion requise."); }
        if (!response.ok) throw new Error("Moyens de paiement indisponibles.");
        return response.json();
      })
      .then(configuration => {
        const prefix = String(configuration.countryCode || "");
        const countryName = String(configuration.countryName || "").trim();
        if (!/^\+\d{3}$/.test(prefix) || !countryName || !Array.isArray(configuration.channels)) {
          throw new Error("Pays du compte indisponible.");
        }
        countryLabel.textContent = `${countryName} (${prefix})`;
        countryFlag.replaceChildren();
        const flagSvg = countryFlags[configuration.countryIso];
        if (flagSvg) countryFlag.innerHTML = flagSvg;
        const names = [...new Set(configuration.channels
          .map(channel => String(channel.operatorName || "").trim())
          .filter(Boolean))];
        if (names.length) {
          methods.replaceChildren(...names.map(name => {
            const row = document.createElement("span");
            row.className = "lumen-channel-opt";
            const label = document.createElement("span");
            label.dataset.paymentMethodName = name;
            label.textContent = name;
            const availability = document.createElement("span");
            availability.className = "lumen-channel-availability";
            availability.textContent = "Disponible";
            row.append(label, availability);
            return row;
          }));
        } else if (pendingMessage(configuration)) {
          setMethodMessage("Un dépôt est déjà en cours de suivi.");
        } else {
          setMethodMessage("Aucun moyen de paiement actif pour ce pays actuellement.");
        }
        action.disabled = !names.length && !pendingMessage(configuration);
      })
      .catch(error => {
        if (error.message === "Connexion requise.") return;
        countryLabel.textContent = "Pays du compte";
        countryFlag.replaceChildren();
        setMethodMessage("Impossible de charger les moyens de paiement. Actualisez la page.");
        if (status) status.textContent = error.message;
        action.disabled = true;
      });
  }
  let accountId = null;
  let withdrawalRecorded = false;
  const quotaNode = document.querySelector("[data-withdrawal-quota]");
  let quotaResetTimer;
  if (quotaNode) action.disabled = true;
  async function refreshQuota() {
    if (!quotaNode || !accountId || withdrawalRecorded) return;
    try {
      const response = await fetch("/api/me", {credentials:"include",cache:"no-store"});
      if (response.status === 401) { location.replace("/connexion"); return; }
      if (!response.ok) return;
      const account = await response.json();
      if (account.id !== accountId) { location.reload(); return; }
      showQuota(account.withdrawal_quota);
    } catch { /* Keep the last known quota; submission is checked again by the server. */ }
  }
  function showQuota(quota) {
    if (!quotaNode || !quota) return;
    if (isLumenRetrait) {
      quotaNode.innerHTML = `${quota.remaining} demande${quota.remaining > 1 ? "s" : ""} sur ${quota.limit} disponibles aujourd’hui<br>Renouvellement à minuit, heure du Maroc.`;
    } else {
      quotaNode.textContent = `${quota.remaining} demande${quota.remaining > 1 ? "s" : ""} disponible${quota.remaining > 1 ? "s" : ""} sur ${quota.limit} aujourd’hui · Renouvellement à minuit, heure du Maroc.`;
    }
    let recovering = false;
    try { recovering = Boolean(sessionStorage.getItem(`iveco-withdrawal-${accountId}`)); } catch {}
    action.disabled = withdrawalRecorded || (quota.remaining === 0 && !recovering);
    if (quota.remaining === 0 && !withdrawalRecorded) status.textContent = "Limite quotidienne atteinte : 3 demandes maximum. Vous pourrez soumettre une nouvelle demande demain, heure du Maroc.";
    else if (!withdrawalRecorded && status.textContent.startsWith("Limite quotidienne atteinte")) status.textContent="";
    clearTimeout(quotaResetTimer);
    const delay = Date.parse(quota.resets_at)-Date.now()+1000;
    if (delay > 0 && delay < 26*60*60*1000) quotaResetTimer=setTimeout(refreshQuota,delay);
  }
  if (quotaNode) document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshQuota();});
  if (action?.dataset.paymentKind === "recharge") {
    const syncAmountSelection = () => {
      document.querySelectorAll("[data-amount-choice]").forEach(button => {
        button.setAttribute("aria-pressed", String(
          formAmount.value !== "" && Number(formAmount.value) === Number(button.dataset.amountChoice)
        ));
      });
    };
    try {
      const draft = JSON.parse(sessionStorage.getItem("shineray-deposit-draft"));
      if (draft && Number.isSafeInteger(draft.amount_fcfa) && draft.amount_fcfa >= 3000 &&
          Date.now() - draft.created_at >= 0 && Date.now() - draft.created_at < 20 * 60 * 1000) {
        formAmount.value = draft.amount_fcfa;
        document.querySelectorAll("[data-channel-choice]").forEach(button => {
          button.setAttribute("aria-pressed", String(Number(button.dataset.channelChoice) === draft.channel));
        });
      }
    } catch { /* No saved amount. */ }
    syncAmountSelection();
    formAmount.addEventListener("input", () => {
      syncAmountSelection();
      formAmount.removeAttribute("aria-invalid");
      if (status) status.textContent = "";
    });
  }
  action?.addEventListener("click", async () => {
    if (action.disabled || withdrawalRecorded) return;
    const amount = Number(formAmount.value);
    const minimum = Number(formAmount.min || 1);
    if (action.dataset.paymentKind === "withdrawal" && !action.dataset.walletId) {
      status.textContent = "Sélectionnez d’abord un compte portefeuille de retrait.";
      return;
    }
    if (!Number.isSafeInteger(amount) || amount < minimum) {
      if (action.dataset.paymentKind === "recharge") formAmount.setAttribute("aria-invalid", "true");
      status.textContent = `Saisissez un montant valide${minimum > 1 ? ` (minimum ${format(minimum)} FCFA)` : ""}.`;
      return;
    }
    const body = { kind: action.dataset.paymentKind, amount_fcfa: amount };
    if (action.dataset.walletId) body.wallet_id = Number(action.dataset.walletId);
    if (action.dataset.paymentKind === "recharge") {
      body.channel = Number(document.querySelector("[data-channel-choice][aria-pressed='true']")?.dataset.channelChoice || 2);
      try {
        sessionStorage.setItem("shineray-deposit-draft", JSON.stringify({
          amount_fcfa: amount, channel: body.channel, created_at: Date.now(),
        }));
      } catch {
        status.textContent = "Impossible de conserver votre choix. Autorisez le stockage du navigateur puis réessayez.";
        return;
      }
      const next = document.createElement("a");
      // Amount/channel are not credentials. Carry them across browser/tab contexts
      // that do not retain sessionStorage; the server still validates every payment.
      next.href = `/choisir-operateur?amount=${amount}&channel=${body.channel}`;
      next.hidden = true;
      document.body.append(next);
      next.click();
      next.remove();
      return;
    }
    action.disabled = true;
    status.textContent = "Enregistrement de votre demande…";
    try {
      if (!accountId) throw new Error("Attendez le chargement de votre compte.");
      const storageKey = `iveco-withdrawal-${accountId}`;
      let request = JSON.parse(sessionStorage.getItem(storageKey) || "null");
      if (request && (request.wallet_id !== body.wallet_id || request.amount_fcfa !== amount)) {
        throw new Error("Une demande reste à vérifier. Consultez l’historique ou réessayez avec le même compte et le même montant.");
      }
      if (!request) {
        request = { request_id: crypto.randomUUID(), wallet_id: body.wallet_id, amount_fcfa: amount };
        sessionStorage.setItem(storageKey, JSON.stringify(request));
      }
      const response = await fetch("/api/withdrawals", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request) });
      if (response.status === 401) { location.replace("/connexion"); return; }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if ([400, 403, 409].includes(response.status)) sessionStorage.removeItem(storageKey);
        throw new Error(result.error || "Enregistrement non confirmé. Réessayez la même demande ou consultez l’historique.");
      }
      if (!result.withdrawal?.reference) throw new Error("Réponse interrompue. Réessayez la même demande.");
      sessionStorage.removeItem(storageKey);
      withdrawalRecorded = true;
      action.textContent = "Demande enregistrée";
      status.textContent = "";
      showQuota(result.withdrawal.withdrawal_quota);
      if (Number.isSafeInteger(result.withdrawal.balance_fcfa)) {
        document.querySelector("[data-account-balance]").textContent = isLumenRetrait
          ? `${format(result.withdrawal.balance_fcfa)} FCFA`
          : `FCFA ${format(result.withdrawal.balance_fcfa)}`;
      }
    } catch (error) {
      status.textContent = error instanceof TypeError ? "Connexion interrompue. Réessayez la même demande ou vérifiez votre historique, sans créer un nouveau retrait." : error.message;
    } finally {
      action.disabled = withdrawalRecorded;
    }
  });
  if (document.querySelector("[data-account-balance]")) {
    fetch("/api/me", { credentials: "include" }).then(async (response) => {
      if (response.status === 401) { location.replace("/connexion"); throw new Error("Connexion requise"); }
      const user = await response.json();
      if (!response.ok) throw new Error("Solde indisponible");
      if (!Number.isSafeInteger(user.balance_fcfa)) throw new Error("Solde invalide");
      accountId = user.id;
      showQuota(user.withdrawal_quota);
      document.querySelector("[data-account-balance]").dataset.available = user.balance_fcfa;
      if (isLumenRetrait) {
        document.querySelector("[data-account-balance]").textContent = `${format(user.balance_fcfa)} FCFA`;
      } else {
        const value = document.createElement("span");
        value.className = "balance-value";
        value.textContent = format(user.balance_fcfa);
        document.querySelector("[data-account-balance]").replaceChildren(document.createTextNode("FCFA "), value);
      }
    }).catch(() => {
      document.querySelector("[data-account-balance]").textContent = "Solde indisponible";
      if (quotaNode) { quotaNode.textContent="Quota indisponible. Actualisez la page avant de demander un retrait."; action.disabled=true; }
    });
    const select = document.querySelector("[data-wallet-select]");
    const list = document.querySelector("[data-wallet-options]");
    const walletStatus = document.querySelector("[data-wallet-status]");
    fetch("/api/wallets", { credentials: "include" }).then(async (response) => {
      if (response.status === 401) { location.replace("/connexion"); throw new Error("Connexion requise"); }
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Comptes indisponibles.");
      const wallets = Array.isArray(payload.wallets) ? payload.wallets : [];
      if (!wallets.length) {
        list.innerHTML = '<p class="wallet-empty">Aucun compte portefeuille enregistré. <a class="wallet-link" href="/ajouter-compte-retrait">Ajouter un compte de retrait</a></p>';
        return;
      }
      wallets.forEach((wallet) => {
        const option = document.createElement("button");
        option.type = "button";
        option.className = "wallet-select";
        option.textContent = `${wallet.provider} · ${wallet.phone}`;
        option.addEventListener("click", () => {
          document.querySelectorAll("[data-wallet-options] .wallet-select").forEach((row) => row.removeAttribute("aria-pressed"));
          option.setAttribute("aria-pressed", "true");
          select.querySelector("[data-wallet-label]").textContent = `${wallet.provider} · ${wallet.phone}`;
          document.querySelector("[data-payment-action]").dataset.walletId = wallet.id;
          list.hidden = true;
        });
        list.append(option);
      });
    }).catch((error) => { walletStatus.textContent = error.message || "Comptes indisponibles."; });
    select.addEventListener("click", () => { list.hidden = !list.hidden; });
    formAmount.addEventListener("input", () => {
      const amount = Number(formAmount.value);
      const net = Number.isSafeInteger(amount) && amount > 0 ? format(amount - Math.floor(amount * 14 / 100)) : "0";
      document.querySelector("[data-amount-received]").textContent = isLumenRetrait
        ? `${net} FCFA`
        : `Montant reçu: FCFA ${net}`;
    });
  }
})();

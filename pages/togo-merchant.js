/* Togo merchant transfers. A declaration is not a verified payment. */
(() => {
  const icons = {
    phone: '<path d="m5 3 4 1 1 5-2 2a15 15 0 0 0 5 5l2-2 5 1 1 4c-1 3-4 3-7 2C7 18 3 13 2 7 1 4 3 2 5 3Z"/>',
    card: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 15h5"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',
    shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6Z"/><path d="m8 12 3 3 5-6"/>',
    edit: '<path d="m15 4 5 5M4 16 16 4a3 3 0 0 1 4 4L8 20H4zM12 3H3v18h18v-9"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/>',
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${icons[name]}</svg>`;
  const money = value => new Intl.NumberFormat("fr-FR").format(value);
  const normalizePhone = value => {
    let digits = String(value || "").replace(/\D/g, "");
    if (digits.startsWith("228") && digits.length === 11) digits = digits.slice(3);
    return digits;
  };
  window.togoMerchant = {
    async mount({ draft, account, channels, confirmation, save, deadline, key, pendingAutomaticPaymentId }) {
      if (pendingAutomaticPaymentId) {
        location.replace("/confirmation-depot?payment=" + encodeURIComponent(pendingAutomaticPaymentId));
        return;
      }
      // A lost automatic response must be recovered, not replaced by a second transfer.
      if (draft.request_uncertain || draft.request_id) {
        const target = document.querySelector("[data-deposit-status]");
        target.textContent = "Vérification de votre ancienne demande automatique… Ne payez pas une seconde fois.";
        try {
          const payment = await window.sonaraPay.recover(draft);
          draft.payment_id = payment.id;
          save();
          location.replace("/confirmation-depot?payment=" + encodeURIComponent(payment.id));
        } catch {
          target.textContent = "Une ancienne demande automatique reste à vérifier. Consultez l’historique ou contactez le service client avant tout autre paiement.";
          const link = document.createElement("a");
          link.href = "/historique-recharges";
          link.textContent = " Consulter mes recharges";
          target.append(link);
        }
        return;
      }
      if (draft.account_id && draft.account_id !== account.id) return;
      if (draft.country_code && draft.country_code !== "+228") {
        delete draft.phone;
        delete draft.operator;
      }
      draft.account_id = account.id;
      draft.country_code = "+228";
      if (!save()) return;
      document.body.className = "togo-merchant-page";
      document.documentElement.lang = "fr";
      document.title = "Scooter — Paiement Togo";
      document.querySelector("main").outerHTML = `
        <main class="tg-checkout">
          <header class="tg-hero">
            <div class="tg-top"><time data-tg-clock aria-label="Temps restant dans cette session"></time><a class="tg-close" href="/recharger" aria-label="Fermer et revenir à Recharger">×</a></div>
            <p class="tg-amount-label">MONTANT À PAYER</p>
            <h1 class="tg-amount"><span>XOF</span> <strong data-tg-amount></strong></h1>
          </header>
          <section class="tg-content" data-tg-content></section>
          <footer class="tg-footer">Ne communiquez jamais votre code PIN Mobile Money.</footer>
        </main>`;
      const section = document.querySelector("[data-tg-content]");
      document.querySelector("[data-tg-amount]").textContent = money(draft.amount_fcfa);
      let state = "entry";
      let submitting = false;
      let recorded = false;
      let interval;
      const channelReady = channel => Boolean(channel && String(channel.receiverNumber || "").trim() && String(channel.receiverName || "").trim());
      let channel = channels.find(item => String(item.id) === String(draft.operator)) || channels[0];
      const text = (selector, value) => {
        const node = section.querySelector(selector);
        if (node) node.textContent = String(value);
      };
      const message = value => text("[data-tg-status]", value);
      const expired = () => !recorded && Date.now() >= deadline;
      const tick = () => {
        const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        document.querySelector("[data-tg-clock]").textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
        if (expired()) {
          clearInterval(interval);
          section.querySelectorAll("button,input,select").forEach(node => { node.disabled = true; });
          section.querySelectorAll("[data-tg-dial]").forEach(node => { node.removeAttribute("href"); node.setAttribute("aria-disabled", "true"); });
          message("Cette session de saisie a expiré. Aucun paiement n’a été confirmé. Si vous avez déjà transféré les fonds, contactez l’assistance avant de recommencer.");
          const assistance = document.createElement("a");
          assistance.href = "/service-client";
          assistance.textContent = "Contacter l’assistance";
          if (!section.querySelector('a[href="/service-client"]')) section.append(assistance);
        }
      };
      const ussdCode = () => {
        const values = { amount: String(draft.amount_fcfa), account: channel?.receiverNumber,
          number: channel?.receiverNumber, receivernumber: channel?.receiverNumber, phone: draft.phone };
        const code = String(channel?.ussdTemplate || "").trim().replace(
          /\{(amount|account|number|receiverNumber|phone)\}|\b(amount|account|number|receiverNumber|phone)\b/gi,
          (_all, braced, bare) => String(values[(braced || bare).toLowerCase()] || ""));
        return /^[*#\d+]{3,100}$/.test(code) ? code : "";
      };
      const showEntry = (focus = false) => {
        state = "entry";
        section.innerHTML = `
          <form id="tg-phone-form">
            <div class="tg-channel" ${channels.length <= 1 ? "hidden" : ""}><label for="tg-channel">Moyen de paiement</label><select id="tg-channel"></select></div>
            <label class="tg-phone-label" for="tg-phone">${icon("phone")}Votre numéro Yas Togo (Togocel) / Moov</label>
            <div class="tg-input"><span>+228</span><input id="tg-phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="16" placeholder="Entrez 8 chiffres" aria-describedby="tg-warning tg-status" required></div>
            <p class="tg-warning" id="tg-warning">ⓘ &nbsp;Veuillez saisir votre numéro de téléphone avec précision. Une saisie incorrecte peut entraîner la perte des fonds transférés.</p>
            <button class="tg-next" type="submit" disabled>Suivant</button>
            <div class="tg-secure">${icon("shield")}Crypté et sécurisé</div>
            <p class="tg-status" id="tg-status" data-tg-status role="status" aria-live="polite"></p>
          </form>`;
        const form = section.querySelector("form");
        const input = section.querySelector("#tg-phone");
        const select = section.querySelector("#tg-channel");
        const button = section.querySelector(".tg-next");
        for (const item of channels) {
          const option = document.createElement("option");
          option.value = String(item.id);
          option.textContent = item.operatorName;
          select.append(option);
        }
        if (channel) select.value = String(channel.id);
        input.value = draft.phone || "";
        const validate = () => {
          button.disabled = expired() || !channelReady(channel) || !/^\d{8}$/.test(normalizePhone(input.value));
          if (!channelReady(channel)) message("Aucun compte marchand complet n’est configuré pour ce moyen de paiement. Contactez le service client ; aucun paiement n’a été initié.");
          else message("");
        };
        input.addEventListener("input", validate);
        select.addEventListener("change", () => {
          channel = channels.find(item => String(item.id) === select.value);
          validate();
        });
        form.addEventListener("submit", event => {
          event.preventDefault();
          validate();
          if (button.disabled) return;
          const phone = normalizePhone(input.value);
          if (draft.manual_request_id && (draft.phone !== phone || String(draft.operator) !== String(channel.id))) {
            message("Une déclaration reste à vérifier avec les informations précédentes. Consultez l’historique ou contactez l’assistance, sans créer un autre paiement.");
            return;
          }
          draft.phone = phone;
          draft.operator = String(channel.id);
          if (save()) location.assign("/confirmation-depot");
          else message("Impossible de conserver les informations. Autorisez le stockage du navigateur, puis réessayez.");
        });
        validate();
        if (focus) input.focus();
        tick();
      };
      const showInstructions = () => {
        state = "instructions";
        channel = channels.find(item => String(item.id) === String(draft.operator));
        if (!channelReady(channel) || !/^\d{8}$/.test(draft.phone || "")) {
          showEntry();
          return;
        }
        const code = ussdCode();
        section.innerHTML = `
          <h2 class="tg-heading">${icon("card")}Instructions de paiement</h2>
          <p class="tg-field-label">Destinataire : <span data-tg-operator></span> <small>CARTE MARCHAND</small></p>
          <div class="tg-row"><strong>${icon("card")}<span data-tg-recipient></span></strong><button type="button" data-tg-copy="account" aria-label="Copier le compte marchand">Copier</button></div>
          <p class="tg-copy-feedback" data-tg-copy-feedback role="status" aria-live="polite" hidden></p>
          <p class="tg-field-label">Code USSD rapide</p>
          <div class="tg-row tg-ussd"><strong data-tg-code></strong><a data-tg-dial aria-disabled="true">Composer</a><button type="button" data-tg-copy="ussd" aria-label="Copier le code USSD">Copier</button></div>
          <aside class="tg-code-note" data-tg-code-note role="note" aria-labelledby="tg-code-info-title" hidden>
            ${icon("info")}
            <div><strong id="tg-code-info-title">Information importante</strong>
            <p>Veuillez copier le numéro du marchand, ouvrir votre application Togocel ou le menu de votre téléphone pour effectuer le transfert, puis revenir cliquer sur « J’ai terminé le paiement ».</p></div>
          </aside>
          <p class="tg-field-label">Titulaire de la carte</p>
          <div class="tg-row"><strong>${icon("user")}<span data-tg-holder></span></strong></div>
          <h2 class="tg-heading tg-verify">${icon("edit")}Vérifiez votre numéro</h2>
          <p class="tg-edit-hint">Si incorrect, modifiez-le.</p>
          <div class="tg-row"><strong>${icon("phone")}<span data-tg-phone></span></strong><button type="button" data-tg-edit>Éditer</button></div>
          <button class="tg-finish" type="button" data-tg-finish>J’ai terminé le paiement</button>
          <p class="tg-status" id="tg-status" data-tg-status role="status" aria-live="polite"></p>`;
        text("[data-tg-operator]", channel.operatorName);
        text("[data-tg-recipient]", channel.receiverNumber);
        text("[data-tg-holder]", channel.receiverName);
        text("[data-tg-phone]", "+228 " + draft.phone);
        text("[data-tg-code]", code || "Code non configuré");
        section.querySelector("[data-tg-code-note]").hidden = Boolean(code);
        const dial = section.querySelector("[data-tg-dial]");
        const finish = section.querySelector("[data-tg-finish]");
        if (code) {
          dial.href = "tel:" + encodeURIComponent(code);
          dial.removeAttribute("aria-disabled");
        }
        dial.addEventListener("click", event => {
          if (!code || expired() || recorded || submitting) event.preventDefault();
        });
        let copyFeedbackTimer;
        section.querySelectorAll("[data-tg-copy]").forEach(button => {
          const value = button.dataset.tgCopy === "ussd" ? code : channel.receiverNumber;
          button.disabled = !value;
          button.addEventListener("click", async () => {
            const source = section.querySelector(button.dataset.tgCopy === "ussd" ? "[data-tg-code]" : "[data-tg-recipient]");
            const result = await window.paymentClipboard.copy(value, source);
            const feedback = section.querySelector("[data-tg-copy-feedback]");
            clearTimeout(copyFeedbackTimer);
            feedback.hidden = false;
            feedback.textContent = result === "copied" ? "Copié." : result === "selected"
              ? "Copie automatique indisponible. Le texte est sélectionné : maintenez-le appuyé et choisissez « Copier »."
              : "Copie indisponible. Sélectionnez et copiez le texte affiché.";
            copyFeedbackTimer = setTimeout(() => {
              feedback.hidden = true;
            }, result === "copied" ? 2200 : 8000);
            if (result === "copied") {
              button.textContent = "Copié";
              setTimeout(() => { if(button.isConnected) button.textContent = "Copier"; }, 2000);
            }
          });
        });
        section.querySelector("[data-tg-edit]").addEventListener("click", () => {
          if (submitting || recorded || expired()) return;
          if (draft.manual_request_id) {
            message("La déclaration a déjà été transmise ou reste à vérifier. Conservez ces informations et contactez l’assistance si une correction est nécessaire.");
            return;
          }
          location.assign("/choisir-operateur?edit=1");
        });
        finish.addEventListener("click", async () => {
          if (submitting || recorded || expired()) return;
          draft.manual_request_id ||= crypto.randomUUID();
          if (!save()) { message("Stockage indisponible. Aucune nouvelle demande n’a été envoyée."); return; }
          submitting = true;
          finish.disabled = true;
          finish.setAttribute("aria-busy", "true");
          finish.classList.add("tg-busy");
          section.querySelector("[data-tg-edit]").disabled = true;
          message("Enregistrement de votre déclaration…");
          try {
            const response = await fetch("/api/manual-deposits", {
              method: "POST", credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ request_id: draft.manual_request_id, channel_id: Number(channel.id),
                amount_fcfa: draft.amount_fcfa, phone: draft.phone }),
            });
            const payload = await response.json();
            if (!response.ok || !payload.deposit?.reference) throw new Error(payload.error || "Enregistrement non confirmé.");
            recorded = true;
            clearInterval(interval);
            finish.textContent = "Déclaration enregistrée";
            finish.classList.remove("tg-busy");
            finish.removeAttribute("aria-busy");
            dial.removeAttribute("href");
            dial.setAttribute("aria-disabled", "true");
            let remaining = 20;
            const notice = () => message(`Déclaration enregistrée, en attente de vérification. Aucun crédit confirmé à ce stade. Retour à l’accueil dans ${remaining} s.`);
            notice();
            const redirect = setInterval(() => {
              remaining--;
              notice();
              if (remaining > 0) return;
              clearInterval(redirect);
              try {
                const current = JSON.parse(sessionStorage.getItem(key));
                if (current?.manual_request_id === draft.manual_request_id) sessionStorage.removeItem(key);
              } catch {}
              location.replace("/accueil");
            }, 1000);
          } catch (error) {
            message(`${error instanceof TypeError ? "Connexion interrompue." : error.message} Réessayez la même déclaration ou consultez l’historique, sans refaire le transfert.`);
            finish.disabled = expired();
            finish.classList.remove("tg-busy");
            finish.removeAttribute("aria-busy");
            finish.textContent = "Réessayer la même déclaration";
            submitting = false;
          }
        });
        tick();
      };
      if (confirmation) showInstructions();
      else showEntry(new URL(location.href).searchParams.get("edit") === "1");
      interval = setInterval(tick, 1000);
      window.addEventListener("pageshow", () => {
        tick();
        clearInterval(interval);
        if (!expired() && !recorded) interval = setInterval(tick, 1000);
        if (state === "entry" && draft.phone) section.querySelector("#tg-phone")?.focus();
      });
      document.addEventListener("visibilitychange", tick);
      window.addEventListener("pagehide", () => clearInterval(interval), { once: true });
    },
  };
})();

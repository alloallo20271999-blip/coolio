/* Présentation KRAKEN du dépôt manuel (Wave et autres réseaux manuels). */
(() => {
  const root = document.documentElement;
  let state = null;
  const each = (selector, run) => document.querySelectorAll(selector).forEach(run);
  const name = channel => String(channel?.operatorName || "").trim().replace(/^wave.*/i, "Wave");
  window.krakenWave = {
    apply({ amount, prefix, length, form }) {
      state = { length };
      // Les anciens thèmes ciblent ces classes : on les retire uniquement ici.
      each("body, body [class]", node => [...node.classList]
        .filter(c => c.startsWith("lumen-") && !["lumen-wc-important", "lumen-wc-payer-note"].includes(c))
        .forEach(c => node.classList.remove(c)));
      root.classList.add("kw");
      const value = `${new Intl.NumberFormat("fr-FR").format(amount).replace(/\u202f/g, " ")} ${prefix === "+237" ? "XAF" : "XOF"}`;
      each("[data-deposit-amount]", node => { node.textContent = value; });
      if (form) {
        each("[data-deposit-flag]", node => { node.hidden = false; });
        const input = document.querySelector("#deposit-phone");
        delete input.dataset.i18nPlaceholder;
        input.placeholder = ({ 8: "XX XX XX XX", 9: "XX XXX XX XX", 10: "XX XX XX XX XX" })[length] || "";
      }
    },
    operator(channel, length) {
      if (!state) return;
      each("[data-kw-operator]", node => { node.textContent = name(channel); });
      window.depositI18n.set(document.querySelector("#deposit-phone-warning"), "kwPhoneHelp",
        { length, operator: name(channel) });
    },
    confirm({ channel, brand, ussd, prefix }) {
      if (!state) return;
      each("[data-kw-operator]", node => { node.textContent = name(channel); });
      const step = (n, key, params) => window.depositI18n.set(document.querySelector(`[data-kw-step="${n}"]`), key, params);
      step(1, "kwStepCopy");
      if (ussd) step(2, "kwStepDial", { code: ussd });
      else if (brand === "wave") step(2, prefix === "+221" ? "kwStepWaveAbroad" : "kwStepWave");
      else step(2, "kwStepOperator", { operator: name(channel) });
      step(3, "kwStepResult");
    },
  };
})();

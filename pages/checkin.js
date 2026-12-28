(() => {
  "use strict";

  const button = document.querySelector("[data-checkin]");
  const label = document.querySelector("[data-checkin-label]");
  const status = document.querySelector("[data-checkin-status]");
  const statusText = document.querySelector("[data-checkin-status-text]") || status;
  const totalEl = document.querySelector("[data-checkin-total]");
  const rewardEl = document.querySelector("[data-checkin-reward]");
  const daysEl = document.querySelector("[data-checkin-days]");
  const pearlEl = document.querySelector(".k-pt-pearl-overlay");
  if (!button || !status) return;

  const fmt = (value) => new Intl.NumberFormat("fr-FR").format(Math.max(0, Number(value) || 0)).replace(/\u202f/g, " ");
  let busy = false;
  let checkedInToday = false;

  const setButtonLabel = (text) => {
    if (label) label.textContent = text;
    else button.textContent = text;
  };

  const setStatusText = (text) => {
    if (statusText) statusText.textContent = text;
  };

  const applyState = (data, message) => {
    const reward = Number(data.reward_fcfa) || 200;
    const total = Number(data.total_bonus_fcfa) || 0;
    const days = Number(data.checkin_days) || 0;
    checkedInToday = Boolean(data.checked_in_today);

    if (totalEl) totalEl.textContent = `${fmt(total)} FCFA`;
    if (rewardEl) rewardEl.textContent = `${fmt(reward)} FCFA`;
    if (daysEl) daysEl.textContent = `${fmt(days)} ${days > 1 ? "jours" : "jour"}`;

    button.disabled = checkedInToday;
    button.setAttribute("aria-disabled", checkedInToday ? "true" : "false");
    setButtonLabel(checkedInToday ? "Pointé aujourd’hui" : "Pointer");

    if (message) {
      setStatusText(message);
    } else if (checkedInToday) {
      setStatusText(`Pointage du jour déjà validé (+${fmt(reward)} FCFA). Revenez demain après minuit.`);
    } else {
      setStatusText(`Un pointage par jour (+${fmt(reward)} FCFA), renouvelé à minuit.`);
    }
  };

  const loadState = async () => {
    button.disabled = true;
    try {
      const response = await fetch("/api/checkin", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (response.status === 401) {
        window.location.assign("/connexion");
        return;
      }
      if (!response.ok) {
        throw new Error("Impossible de charger le pointage pour le moment.");
      }
      const data = await response.json();
      applyState(data);
    } catch (error) {
      button.disabled = false;
      setStatusText(error instanceof Error ? error.message : "Erreur de chargement du pointage.");
    }
  };

  button.addEventListener("click", async () => {
    if (busy || checkedInToday) return;
    busy = true;
    button.disabled = true;
    setButtonLabel("Validation…");
    try {
      const response = await fetch("/api/checkin", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: "{}",
      });
      if (response.status === 401) {
        window.location.assign("/connexion");
        return;
      }
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.ok !== true) {
        throw new Error(typeof payload.error === "string" ? payload.error : "Impossible de valider le pointage.");
      }
      const reward = Number(payload.amount_fcfa || payload.reward_fcfa) || 200;
      if (!payload.already_checked_in && pearlEl) {
        pearlEl.classList.add("is-just-checked");
        window.setTimeout(() => pearlEl.classList.remove("is-just-checked"), 1600);
      }
      applyState(
        payload,
        payload.already_checked_in
          ? "Vous avez déjà effectué votre pointage aujourd’hui."
          : `Pointage validé ! +${fmt(reward)} FCFA ajoutés à votre solde.`,
      );
    } catch (error) {
      button.disabled = false;
      setButtonLabel("Pointer");
      setStatusText(error instanceof Error ? error.message : "Erreur lors du pointage.");
    } finally {
      busy = false;
    }
  });

  loadState();
})();

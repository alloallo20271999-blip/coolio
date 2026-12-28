(() => {
  "use strict";

  const root = document.querySelector("[data-mission-kind]");
  if (!root) return;

  const kind = root.dataset.missionKind;
  const list = root.querySelector("[data-mission-list]");
  const total = root.querySelector("[data-claimed-total]");
  const errorPanel = root.querySelector("[data-mission-error]");
  const errorCopy = root.querySelector("[data-error-copy]");
  const feedback = root.querySelector("[data-feedback]");
  const retry = root.querySelector("[data-retry]");
  const money = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
  const SVG_NS = "http://www.w3.org/2000/svg";
  let missions = [];
  let isLoading = false;

  const safeNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  };
  const formatMoney = (value) => money.format(safeNumber(value)).replace(/\u202f/g, " ");
  const setFeedback = (message, state) => {
    feedback.textContent = message || "";
    if (state) feedback.dataset.state = state;
    else delete feedback.dataset.state;
  };
  const isForPage = (mission) => {
    const type = String(mission.type || "").toLowerCase();
    if (kind === "vip") return /vip|purchase|achat/.test(type);
    return /inv|referr|parrain/.test(type);
  };
  const setError = (message) => {
    errorCopy.textContent = message;
    errorPanel.hidden = false;
  };
  const showLoading = () => {
    list.setAttribute("aria-busy", "true");
    list.replaceChildren();
  };
  const makeText = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  };
  const makeIconSvg = (isVip) => {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const add = (tag, attrs) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      svg.append(node);
    };
    if (isVip) {
      add("path", { d: "M3.5 17.5 2.5 8l5 3.5L12 5.5l4.5 6 5-3.5-1 9.5h-17Z" });
      add("path", { d: "M4.5 20h15" });
    } else {
      add("circle", { cx: "12", cy: "8", r: "3" });
      add("circle", { cx: "6", cy: "9.5", r: "2.2" });
      add("circle", { cx: "18", cy: "9.5", r: "2.2" });
      add("path", { d: "M6.5 19v-1.2c0-2.5 2.4-4.3 5.5-4.3s5.5 1.8 5.5 4.3V19H6.5Z" });
      add("path", { d: "M2.5 18.5v-.8c0-1.6 1.3-2.9 3.1-3.2M21.5 18.5v-.8c0-1.6-1.3-2.9-3.1-3.2" });
    }
    return svg;
  };

  const buildCard = (mission, index) => {
    const target = safeNumber(mission.target);
    const current = safeNumber(mission.current);
    const reward = safeNumber(mission.reward_fcfa);
    const ratio = target > 0 ? Math.min(1, Math.max(0, current / target)) : 0;
    const pct = Math.round(ratio * 100);
    const claimed = mission.claimed === true;
    const eligible = mission.eligible === true;

    const frame = document.createElement("div");
    frame.className = "mission-card-frame";

    const card = document.createElement("article");
    card.className = `mission-card${claimed ? " is-claimed" : ""}`;

    const top = document.createElement("div");
    top.className = "mission-card-top";

    const leftCol = document.createElement("div");
    leftCol.className = "mission-left-col";
    leftCol.append(makeText("h3", "mission-title", `Tâche ${index + 1}`));
    const pod = document.createElement("span");
    pod.className = "mission-icon-pod";
    pod.setAttribute("aria-hidden", "true");
    pod.append(makeIconSvg(kind === "vip"));
    leftCol.append(pod);

    const rightCol = document.createElement("div");
    rightCol.className = "mission-right-col";

    const descRow = document.createElement("div");
    descRow.className = "mission-desc-row";
    const description = document.createElement("p");
    description.className = "mission-description";
    description.append(document.createTextNode(`${mission.title || "Mission"} pour obtenir : `));
    description.append(makeText("strong", "mission-reward", `FCFA ${formatMoney(reward)}`));
    descRow.append(description);
    rightCol.append(descRow);

    const midRow = document.createElement("div");
    midRow.className = "mission-mid-row";

    const metrics = document.createElement("div");
    metrics.className = "mission-metrics";
    const metric = (value, label) => {
      const block = document.createElement("div");
      block.className = "mission-metric";
      block.append(makeText("strong", "", value), makeText("span", "", label));
      return block;
    };
    metrics.append(
      metric(formatMoney(current), "Actuel"),
      metric(formatMoney(target), "Objectif"),
      metric(`${pct}%`, "Progression")
    );
    midRow.append(metrics);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "mission-action";
    button.textContent = claimed ? "Réclamé" : eligible ? "Réclamer" : "En cours";
    button.disabled = claimed || !eligible;
    if (eligible && !claimed) button.addEventListener("click", () => claimMission(mission, button));
    midRow.append(button);

    rightCol.append(midRow);
    top.append(leftCol, rightCol);
    card.append(top);

    const progressRow = document.createElement("div");
    progressRow.className = "mission-progress-row";
    const track = document.createElement("div");
    track.className = "mission-progress-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", `Progression : ${formatMoney(current)} sur ${formatMoney(target)}`);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(Math.max(target, 0)));
    track.setAttribute("aria-valuenow", String(Math.max(0, Math.min(current, target))));
    const fill = document.createElement("div");
    fill.className = "mission-progress-fill";
    fill.style.width = `${pct}%`;
    track.append(fill);
    progressRow.append(track, makeText("span", "mission-progress-pct", `${pct}%`));
    card.append(progressRow);

    frame.append(card);
    return frame;
  };

  const render = () => {
    list.replaceChildren();
    list.setAttribute("aria-busy", "false");
    const visible = missions.filter(isForPage);
    if (!visible.length) {
      const empty = document.createElement("div");
      empty.className = "mission-empty";
      empty.textContent = "Aucune mission n’est disponible dans cette catégorie pour le moment.";
      list.append(empty);
      return;
    }
    visible.forEach((mission, index) => list.append(buildCard(mission, index)));
  };

  const loadMissions = async () => {
    if (isLoading) return;
    isLoading = true;
    errorPanel.hidden = true;
    setFeedback("");
    showLoading();
    try {
      const response = await fetch("/api/missions", {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" }
      });
      if (response.status === 401) {
        window.location.assign("/connexion");
        return;
      }
      if (!response.ok) throw new Error("Impossible de charger vos missions. Vérifiez votre connexion puis réessayez.");
      const payload = await response.json();
      if (!payload || !Array.isArray(payload.missions) || !Number.isFinite(Number(payload.claimed_total_fcfa))) {
        throw new Error("Les données des missions sont momentanément indisponibles. Réessayez dans un instant.");
      }
      missions = payload.missions;
      total.textContent = formatMoney(payload.claimed_total_fcfa);
      render();
    } catch (error) {
      list.replaceChildren();
      list.setAttribute("aria-busy", "false");
      setError(error instanceof Error ? error.message : "Une erreur est survenue. Réessayez.");
    } finally {
      isLoading = false;
    }
  };

  async function claimMission(mission, button) {
    if (button.disabled || !mission.eligible || mission.claimed) return;
    button.disabled = true;
    button.textContent = "Validation…";
    setFeedback("");
    try {
      const response = await fetch("/api/missions/claim", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ mission_id: String(mission.id) })
      });
      if (response.status === 401) {
        window.location.assign("/connexion");
        return;
      }
      if (!response.ok) {
        let message = "La récompense n’a pas pu être réclamée. Réessayez.";
        try {
          const errorPayload = await response.json();
          if (typeof errorPayload.error === "string") message = errorPayload.error;
        } catch (_) { /* Keep the safe fallback message. */ }
        throw new Error(message);
      }
      const result = await response.json();
      if (!result || result.ok !== true) throw new Error("La réclamation n’a pas été confirmée. Actualisez puis réessayez.");
      await loadMissions();
      setFeedback(
        result.already_claimed
          ? "Cette récompense avait déjà été réclamée."
          : `Récompense créditée : ${formatMoney(result.amount_fcfa)} FCFA.`,
        "success"
      );
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Une erreur est survenue pendant la réclamation.", "error");
      button.disabled = false;
      button.textContent = "Réclamer";
    }
  }

  retry.addEventListener("click", loadMissions);
  loadMissions();
})();

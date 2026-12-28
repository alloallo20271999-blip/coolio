(() => {
  const status = document.querySelector("[data-team-status]");
  const codeNode = document.querySelector("[data-referral-code]");
  const linkNode = document.querySelector("[data-referral-link]");
  const number = new Intl.NumberFormat("fr-FR");
  const decimalNumber = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  let referralUrl = "";
  let ready = false;
  const copyTimers = new WeakMap();

  const formatFr = (value) => number.format(value).replace(/\u202f/g, " ");
  const formatAmount = (value) => Number.isSafeInteger(value) ? `${formatFr(value)} FCFA` : "—";

  async function copyText(value) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      const previousFocus = document.activeElement;
      const field = document.createElement("textarea");
      field.value = value;
      field.readOnly = true;
      field.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px;";
      document.body.append(field);
      try {
        field.focus({ preventScroll: true });
        field.select();
        field.setSelectionRange(0, value.length);
        if (!document.execCommand("copy")) throw new Error("Copy refused");
      } finally {
        field.remove();
        previousFocus?.focus({ preventScroll: true });
      }
    }
  }

  async function getJson(url) {
    const response = await fetch(url, { credentials: "include", cache: "no-store", headers: { Accept: "application/json" } });
    if (response.status === 401) location.replace("/connexion");
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "Impossible de charger votre équipe.");
    return payload;
  }

  const setButtonLabel = (button, text) => {
    const labelEl = button.querySelector("[data-copy-label]");
    if (labelEl) labelEl.textContent = text;
    else button.textContent = text;
  };

  document.querySelectorAll("[data-copy-value]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copyValue === "link" ? referralUrl : codeNode?.textContent?.trim() || "";
      if (!ready || !value) {
        if (status) status.textContent = "Attendez le chargement de votre code.";
        return;
      }
      const originalLabel = button.dataset.copyValue === "link" ? "Copier le lien" : "Copier le code";
      clearTimeout(copyTimers.get(button));
      button.disabled = true;
      setButtonLabel(button, originalLabel);
      delete button.dataset.copied;
      try {
        await copyText(value);
        setButtonLabel(button, "Copié !");
        button.dataset.copied = "true";
        if (status) {
          status.dataset.state = "success";
          status.textContent = button.dataset.copyValue === "link"
            ? "Lien d’invitation copié !" : "Code d’invitation copié !";
        }
        copyTimers.set(button, setTimeout(() => {
          setButtonLabel(button, originalLabel);
          delete button.dataset.copied;
        }, 3000));
      } catch {
        if (status) {
          status.dataset.state = "error";
          status.textContent = `Copie impossible. Sélectionnez et copiez : ${value}`;
        }
      } finally {
        button.disabled = false;
      }
    });
  });

  const teamRoot = document.querySelector("[data-team-page]");
  if (!teamRoot) return;
  teamRoot.setAttribute("aria-busy", "true");
  const memberList = document.querySelector("[data-team-members]");
  const empty = document.querySelector("[data-team-detail-empty]");
  const loadError = document.querySelector("[data-team-detail-error]");
  if (empty) empty.hidden = true;
  if (memberList) {
    memberList.replaceChildren();
    for (let index = 0; index < 2; index += 1) {
      const placeholder = document.createElement("div");
      placeholder.className = "team-loading-row";
      placeholder.setAttribute("aria-hidden", "true");
      memberList.append(placeholder);
    }
  }
  Promise.all([getJson("/api/me"), getJson("/api/team")]).then(([user, team]) => {
    if (!/^[A-Z0-9]{6,10}$/.test(user.referral_code || "") ||
        !Array.isArray(team.levels) || team.levels.length !== 3 ||
        !team.levels.every((count) => Number.isSafeInteger(count) && count >= 0) ||
        !Number.isSafeInteger(team.total) || !Number.isSafeInteger(team.revenue_fcfa)) {
      throw new Error("Les données de votre équipe sont indisponibles.");
    }
    const code = String(user.referral_code || "");
    referralUrl = `${location.origin}/inscription?c=${encodeURIComponent(code)}`;
    if (codeNode) codeNode.textContent = code || "Indisponible";
    if (linkNode) linkNode.textContent = referralUrl || "Indisponible";

    const members = Array.isArray(team.members) ? team.members : [];
    const inlineMembers = document.querySelector(".team-members-inline");
    if (inlineMembers) inlineMembers.hidden = false;
    const counts = team.levels;
    const commissions = Array.isArray(team.level_revenue_fcfa) ? team.level_revenue_fcfa : [null, null, null];

    document.querySelectorAll("[data-team-referral-rate]").forEach((node) => {
      const level = Number(node.dataset.teamReferralRate);
      const rate = team.referral_percentages?.[level - 1];
      node.textContent = Number.isFinite(rate) ? `${rate} %` : "—";
    });

    document.querySelectorAll("[data-lotus-rate]").forEach((node) => {
      const level = Number(node.dataset.lotusRate);
      const rate = team.referral_percentages?.[level - 1];
      node.textContent = Number.isFinite(rate) ? `${rate} %` : "—";
    });
    document.querySelectorAll("[data-lotus-count]").forEach((node) => {
      const level = Number(node.dataset.lotusCount);
      const count = counts[level - 1];
      node.textContent = Number.isSafeInteger(count)
        ? `${formatFr(count)} ${count > 1 ? "membres" : "membre"}`
        : "—";
    });
    document.querySelectorAll("[data-lotus-reward]").forEach((node) => {
      const level = Number(node.dataset.lotusReward);
      node.textContent = formatAmount(commissions[level - 1]);
    });

    document.querySelectorAll('[data-purpose="statistics-overview"] .font-mono').forEach((node, index) => {
      node.textContent = index === 0 ? formatFr(team.total) : formatAmount(team.revenue_fcfa);
    });
    const memberUnit = document.querySelector("[data-team-member-unit]");
    if (memberUnit) {
      memberUnit.textContent = team.total > 1 ? " membres" : " membre";
    }

    const levelRows = document.querySelector("[data-team-levels]");
    if (levelRows) {
      levelRows.replaceChildren();
      counts.forEach((count, index) => {
        const panel = document.createElement("article");
        panel.className = "team-level-panel";
        panel.dataset.level = String(index + 1);
        panel.setAttribute("aria-label", `Niveau ${index + 1} : ${team.referral_percentages[index]} % de commission, ${count} membre${count > 1 ? "s" : ""}, récompense ${formatAmount(commissions[index])}`);
        const indexLabel = document.createElement("span");
        indexLabel.className = "team-level-badge";
        indexLabel.textContent = `Lv${index + 1}`;
        const addStat = (labelText, valueText) => {
          const stat = document.createElement("div");
          stat.className = "team-level-stat";
          const value = document.createElement("strong");
          value.className = "team-level-value";
          value.textContent = valueText;
          const label = document.createElement("span");
          label.className = "team-level-label";
          label.textContent = labelText;
          stat.append(value, label);
          return stat;
        };
        panel.append(
          indexLabel,
          addStat("Commission", `${team.referral_percentages[index]} %`),
          addStat("Membres", String(count)),
          addStat("Récompense", formatAmount(commissions[index]))
        );
        levelRows.append(panel);
      });
    }
    const unallocatedNote = document.querySelector("[data-revenue-note]");
    if (unallocatedNote) unallocatedNote.hidden = true;
    document.querySelectorAll("[data-team-level-count]").forEach((node) => {
      const level = Number(node.dataset.teamLevelCount);
      node.textContent = String(counts[level - 1] ?? "—");
    });
    document.querySelectorAll("[data-team-level-revenue]").forEach((node) => {
      const level = Number(node.closest("[data-team-level-tab]")?.dataset.teamLevelTab || "1");
      const commission = commissions[level - 1];
      node.textContent = Number.isSafeInteger(commission) ? decimalNumber.format(commission).replace(/\u202f/g, " ") : "—";
    });

    const tabs = [...document.querySelectorAll("[data-team-level-tab]")];
    const more = document.querySelector("[data-team-detail-more]");
    const renderLevel = (level) => {
      const levelMembers = members.filter((member) => Number(member.level) === level);
      if (memberList) memberList.replaceChildren();
      levelMembers.forEach((member) => {
        const row = document.createElement("article");
        row.className = "team-member-row";
        row.dataset.memberLevel = String(level);
        const avatar = document.createElement("span");
        avatar.className = "team-member-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = "LM";
        const sep = document.createElement("span");
        sep.className = "team-member-sep";
        sep.setAttribute("aria-hidden", "true");
        const details = document.createElement("div");
        details.className = "team-member-details";
        const phone = document.createElement("strong");
        phone.className = "team-member-phone";
        phone.textContent = member.phone_masked || "—";
        const date = document.createElement("time");
        date.className = "team-member-date";
        const parsed = member.created_at ? new Date(member.created_at) : null;
        if (parsed && !Number.isNaN(parsed.valueOf())) {
          date.dateTime = parsed.toISOString();
          date.textContent = parsed.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).replace(",", "");
        } else date.textContent = "—";
        details.append(phone, date);
        const investment = document.createElement("strong");
        investment.className = "team-member-investment";
        investment.textContent = formatAmount(member.deposits_fcfa);
        investment.title = "Total des dépôts validés (FCFA)";
        investment.setAttribute("aria-label", `Dépôts validés : ${formatAmount(member.deposits_fcfa)}`);
        row.append(avatar, sep, details, investment);
        memberList?.append(row);
      });
      if (empty) empty.hidden = levelMembers.length > 0;
      if (more) more.hidden = !(members.length >= 100 && team.members_has_more === true);
    };
    if (tabs.length) {
      const requested = Number(new URLSearchParams(location.search).get("level"));
      const validRequested = requested >= 1 && requested <= 3 ? requested : 1;
      const active = tabs.find((tab) => Number(tab.dataset.teamLevelTab) === validRequested) || tabs[0];
      tabs.forEach((tab) => tab.setAttribute("aria-selected", String(tab === active)));
      tabs.forEach((tab) => tab.addEventListener("click", () => {
        tabs.forEach((item) => item.setAttribute("aria-selected", String(item === tab)));
        renderLevel(Number(tab.dataset.teamLevelTab));
      }));
      renderLevel(Number(active.dataset.teamLevelTab));
    }
    ready = true;
    if (status) status.textContent = "";
  }).catch((error) => {
    if (codeNode) codeNode.textContent = "Indisponible";
    if (linkNode) linkNode.textContent = "Indisponible";
    if (status) status.textContent = error.message || "Équipe temporairement indisponible.";
    if (loadError) {
      loadError.hidden = false;
      loadError.textContent = error.message || "Équipe temporairement indisponible.";
      if (empty) empty.hidden = true;
    }
    memberList?.replaceChildren();
    document.querySelectorAll("[data-team-level-revenue]").forEach((node) => { node.textContent = "—"; });
    document.querySelectorAll("[data-team-level-count]").forEach((node) => { node.textContent = "—"; });
  }).finally(() => teamRoot.setAttribute("aria-busy", "false"));
})();

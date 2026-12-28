(() => {
  const status = document.querySelector("[data-status]");

  document.querySelectorAll("[data-payment-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const kind = button.dataset.paymentKind;
      const amount = Number(document.querySelector("#amount")?.value);
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        if (status) status.textContent = "Saisissez un montant valide.";
        return;
      }
      button.disabled = true;
      if (status) status.textContent = "Vérification de la disponibilité…";
      try {
        const response = await fetch("/api/payments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind,
            amount_fcfa: amount,
          }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Enregistrement impossible.");
        if (status) status.textContent = "Demande enregistrée.";
      } catch (error) {
        if (status) status.textContent = error.message || "Le service est indisponible. Réessayez.";
      } finally {
        button.disabled = false;
      }
    });
  });

  document.querySelectorAll("[data-amount-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.querySelector("#amount");
      input.value = button.dataset.amountChoice;
      document.querySelectorAll("[data-amount-choice]").forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  document.querySelectorAll("[data-channel-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-channel-choice]").forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
    });
  });

  async function api(url, options) {
    const response = await fetch(url, options);
    if (response.status === 401) location.replace("/connexion");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Service indisponible.");
    return data;
  }

  const walletForm = document.querySelector("[data-wallet-form]");
  const networkPicker = document.querySelector("[data-wallet-network-picker]");
  const networkOpen = document.querySelector("[data-wallet-network-open]");
  const networkOptions = document.querySelector("[data-wallet-network-options]");
  if (walletForm && networkPicker && networkOptions && networkOpen) {
    const providerInput = walletForm.elements.provider;
    const providerLabel = document.querySelector("[data-wallet-provider-label]");
    const providers = [
      ["TOGOCEL", "T-Money (Togocom)"],
      ["MOOV", "Moov Money"],
      ["MTN", "MTN Mobile Money"],
      ["ORANGE", "Orange Money"],
      ["AIRTEL", "Airtel Money"],
      ["WAVE", "Wave"],
      ["FREE", "Free Money"],
      ["EXPRESSO", "Expresso"],
    ];
    providers.forEach(([value, label]) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "btl-wallet-network-option";
      option.textContent = label;
      option.addEventListener("click", () => {
        providerInput.value = value;
        providerLabel.textContent = label;
        networkPicker.close();
        status.textContent = "";
        networkOpen.focus();
      });
      networkOptions.append(option);
    });
    networkOpen.addEventListener("click", () => networkPicker.showModal());
    networkPicker.querySelector("[data-wallet-network-cancel]")?.addEventListener("click", () => networkPicker.close());
    networkPicker.addEventListener("click", event => {
      if (event.target === networkPicker) networkPicker.close();
    });
  }
  walletForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!walletForm.reportValidity()) return;
    if (!walletForm.elements.provider.value) {
      status.textContent = "Sélectionnez un réseau mobile.";
      document.querySelector("[data-wallet-network-open]")?.focus();
      return;
    }
    const button = walletForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await api("/api/wallets", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: walletForm.elements.provider.value,
          phone: walletForm.elements.phone.value,
            holder_name: walletForm.elements.holder_name.value,
        }),
      });
      location.assign("/gestion-compte-bancaire");
    } catch (error) {
      status.textContent = error.message;
      button.disabled = false;
    }
  });

  const walletList = document.querySelector("[data-wallet-list]");
  if (walletList) {
    walletList.setAttribute("aria-busy", "true");
    const empty = document.querySelector("[data-wallet-empty]");
    if (empty) empty.hidden = true;
    api("/api/wallets").then(({ wallets }) => {
      if (empty) empty.hidden = wallets.length > 0;
      wallets.forEach((wallet) => {
        const row = document.createElement("article");
        row.className = "finance-row wallet-list-row";
        const text = document.createElement("div");
        text.className = "wallet-details";
        const holder = document.createElement("span");
        holder.className = "wallet-name";
        holder.textContent = `${wallet.provider}${wallet.holder_name ? ` · ${wallet.holder_name}` : ""}`;
        const phone = document.createElement("span");
        phone.className = "wallet-phone";
        phone.textContent = wallet.phone;
        text.append(holder, phone);
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "button-outline";
        remove.textContent = "Supprimer";
        remove.addEventListener("click", async () => {
          if (!confirm("Supprimer ce compte de retrait ?")) return;
          remove.disabled = true;
          try {
            await api(`/api/wallets/${wallet.id}`, { method: "DELETE" });
            row.remove();
          if (empty) empty.hidden = walletList.children.length > 0;
          } catch (error) {
            status.textContent = error.message;
            remove.disabled = false;
          }
        });
        row.append(text, remove);
        walletList.append(row);
      });
    }).catch((error) => { status.textContent = error.message; })
      .finally(() => walletList.setAttribute("aria-busy", "false"));
  }

  document.querySelectorAll("[data-account-balance]").forEach((element) => {
    api("/api/me").then((user) => {
      element.textContent = `FCFA ${new Intl.NumberFormat("fr-FR").format(user.balance_fcfa)}`;
    }).catch(() => { element.textContent = "Solde indisponible"; });
  });

  const activityList = document.querySelector("[data-activity-list]");
  if (activityList) {
    activityList.setAttribute("aria-busy", "true");
    const emptyState = document.querySelector("[data-activity-empty]");
    const kind = activityList.dataset.activityKind;
    if (emptyState) emptyState.hidden = true;
    const activityLoading = document.querySelector("[data-activity-loading]");
    const moreActivities = document.querySelector("[data-activity-more]");
    const activityTabs = [...document.querySelectorAll("[data-activity-tab]")];
    let activeActivityTab = activityTabs.find(tab => tab.getAttribute("aria-pressed") === "true")?.dataset.activityTab || "";
    let allActivities = [];
    let visibleActivityCount = 10;
    let activityError = false;
    const categoryFor = activity => {
      const kind = String(activity.kind || activity.type || "").toLowerCase();
      if (/withdraw|retrait/.test(kind)) return "withdrawal";
      if (/recharge|deposit|bonus|commission|income|revenue|earning|reward|checkin|task|gift/.test(kind)) return "income";
      return "other";
    };
    const renderActivities = () => {
      activityList.replaceChildren();
      const activities = activeActivityTab === "income"
        ? allActivities.filter(activity => categoryFor(activity) === "income" &&
            Number(activity.amount_fcfa) > 0 &&
            (!activity.status || ["approved", "succeeded", "settled", "completed"]
              .includes(String(activity.status).toLowerCase())))
        : activeActivityTab === "withdrawal"
          ? allActivities.filter(activity => categoryFor(activity) === "withdrawal")
          : allActivities;
      if (activityError) return;
      const isLumenSolde = document.body.classList.contains("lumen-solde-page");
      const formatter = new Intl.NumberFormat(isLumenSolde ? "fr-FR" : "en-US");
      activities.slice(0, visibleActivityCount).forEach((activity) => {
        const incoming = categoryFor(activity) === "income";
        const date = new Date(activity.created_at);
        const pad = value => String(value).padStart(2, "0");
        if (isLumenSolde) {
          const row = document.createElement("article");
          row.className = "k-hist-row lumen-solde-row";
          const kindText = `${activity.kind || ""} ${activity.label || ""}`.toLowerCase();
          const isGift = /bienvenue|welcome|cadeau|gift/.test(kindText);
          const isDeposit = /d[ée]p[ôo]t|recharge|deposit/.test(kindText);
          const isWithdraw = !incoming;
          const iconSvg = isGift
            ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#460b35" stroke-width="1.8"><path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8H8a2.5 2.5 0 1 1 2.5-2.5L12 8Zm0 0h4a2.5 2.5 0 1 0-2.5-2.5L12 8Z"/></svg>'
            : isDeposit
              ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#460b35" stroke-width="1.8"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M12 2v8m-3-3 3 3 3-3M16.5 13h2"/></svg>'
              : isWithdraw
                ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#460b35" stroke-width="1.8"><path d="M12 15V4m-4 4 4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>'
                : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#460b35" stroke-width="1.8"><ellipse cx="10" cy="8" rx="6" ry="2.6"/><path d="M4 8v4c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6V8"/><ellipse cx="14" cy="14" rx="6" ry="2.6"/><path d="M8 14v3.5c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6V14"/></svg>';
          const pearl = document.createElement("span");
          pearl.className = "k-hist-pearl";
          pearl.setAttribute("aria-hidden", "true");
          const pill = document.createElement("div");
          pill.className = "k-hist-pill";
          const top = document.createElement("div");
          top.className = "k-hist-top";
          const ico = document.createElement("span");
          ico.className = "k-hist-ico";
          ico.setAttribute("aria-hidden", "true");
          ico.innerHTML = iconSvg;
          const divLine = document.createElement("span");
          divLine.className = "k-hist-div";
          divLine.setAttribute("aria-hidden", "true");
          const copy = document.createElement("div");
          copy.className = "k-hist-meta";
          const title = document.createElement("strong");
          title.className = "k-hist-channel";
          title.textContent = activity.label;
          const meta = document.createElement("span");
          meta.className = "k-hist-time";
          meta.textContent = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} à ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
          copy.append(title, meta);
          const right = document.createElement("div");
          right.className = "k-hist-amt-col";
          const amt = document.createElement("strong");
          amt.className = "k-hist-amount";
          amt.textContent = `${incoming ? "+" : "-"}${formatter.format(Math.abs(Number(activity.amount_fcfa))).replace(/\u202f/g, " ")} FCFA`;
          right.append(amt);
          top.append(ico, divLine, copy, right);
          pill.append(top);
          row.append(pearl, pill);
          activityList.append(row);
          return;
        }
        const row = document.createElement("article");
        row.className = "finance-row";
        const details = document.createElement("div");
        const title = document.createElement("span");
        const meta = document.createElement("small");
        const amountText = document.createElement("span");
        title.className = `finance-kind${incoming ? " finance-incoming" : ""}`;
        meta.className = "finance-meta";
        amountText.className = "finance-amount";
        title.textContent = activity.label;
        meta.textContent = `${pad(date.getMonth() + 1)}/${pad(date.getDate())}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
        amountText.textContent = `${incoming ? "+" : "-"}FCFA ${formatter.format(Math.abs(Number(activity.amount_fcfa)))}`;
        details.append(title, document.createElement("br"), meta);
        row.append(details, amountText);
        activityList.append(row);
      });
      if (emptyState) {
        emptyState.hidden = activities.length > 0;
        emptyState.textContent = activeActivityTab === "income"
          ? "Aucune donnée."
          : activeActivityTab === "withdrawal" ? "Aucune donnée." : "Aucune donnée.";
      }
      if (moreActivities) {
        moreActivities.hidden = activities.length === 0;
        moreActivities.disabled = false;
      }
    };
    activityTabs.forEach(tab => tab.addEventListener("click", () => {
      activeActivityTab = tab.dataset.activityTab;
      visibleActivityCount = 10;
      if (moreActivities) moreActivities.textContent = "Plus de données";
      activityTabs.forEach(item => item.setAttribute("aria-pressed", String(item === tab)));
      renderActivities();
    }));
    moreActivities?.addEventListener("click", () => {
      const currentActivities = activeActivityTab === "income"
        ? allActivities.filter(activity => categoryFor(activity) === "income" &&
            Number(activity.amount_fcfa) > 0 &&
            (!activity.status || String(activity.status).toLowerCase() === "approved"))
        : allActivities.filter(activity => categoryFor(activity) === "withdrawal");
      if (visibleActivityCount >= currentActivities.length) {
        moreActivities.textContent = "Aucune donnée supplémentaire";
        moreActivities.disabled = true;
        return;
      }
      visibleActivityCount += 10;
      renderActivities();
    });
    const query = !activityTabs.length && kind && kind !== "all" ? `?kind=${encodeURIComponent(kind)}` : "";
    fetch(`/api/activity${query}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Historique indisponible.");
        return response.json();
      })
      .then(({ activities }) => {
        allActivities = activities;
        if (activityLoading) activityLoading.hidden = true;
        renderActivities();
        if (kind === "purchase") {
          const count = document.querySelector("[data-purchase-count]");
          const total = document.querySelector("[data-purchase-total]");
          const formatter = new Intl.NumberFormat("fr-FR");
          if (count) count.textContent = String(activities.length);
          if (total) total.textContent = `FCFA ${formatter.format(
            activities.reduce((sum, activity) => sum + activity.amount_fcfa, 0),
          )}`;
        }
      })
      .catch(() => {
        activityError = true;
        if (activityLoading) activityLoading.hidden = true;
        if (emptyState) {
          emptyState.hidden = false;
          emptyState.replaceChildren(document.createTextNode("Historique temporairement indisponible. "));
          const retry = document.createElement("button");
          retry.type = "button";
          retry.textContent = "Réessayer";
          retry.addEventListener("click", () => location.reload());
          emptyState.append(retry);
        }
        if (moreActivities) moreActivities.hidden = true;
      })
      .finally(() => activityList.setAttribute("aria-busy", "false"));
  }
})();

(() => {
  "use strict";

  const balanceEl = document.querySelector("[data-user-balance]");
  const phoneEl = document.querySelector("[data-user-phone]");
  const vipEl = document.querySelector("[data-user-vip]");
  const copyBtn = document.querySelector("[data-copy-phone]");
  const demoBadge = document.querySelector("[data-demo-badge]");
  const demoSep = document.querySelector("[data-demo-sep]");
  const submenuToggle = document.querySelector("[data-account-submenu-toggle]");
  const submenuPanel = document.getElementById("historiques-assistance");
  let rawPhone = "";

  const formatMoney = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "— FCFA";
    return `${new Intl.NumberFormat("fr-FR").format(Math.trunc(num)).replace(/\u202f/g, " ")} FCFA`;
  };

  const maskPhone = (phone) => {
    const clean = String(phone || "").trim();
    if (!clean) return "—";
    if (clean.length < 8) return clean;
    const prefix = clean.slice(0, Math.min(4, clean.length - 4));
    const suffix = clean.slice(-4);
    return `${prefix} •••• ${suffix}`;
  };

  async function fetchJsonWithTimeout(url, timeoutMs = 10000) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        credentials: "include",
        cache: "no-store",
        signal: controller.signal,
      });
      if (response.status === 401) {
        location.replace("/connexion");
        return { unauthorized: true };
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return { ok: true, data: await response.json() };
    } finally {
      window.clearTimeout(timer);
    }
  }

  function deriveVipLabel(user, productsPayload) {
    const directVip = Number(user?.vip_level);
    if (Number.isFinite(directVip) && directVip > 0) {
      return `Niveau VIP ${directVip}`;
    }
    const owned = Array.isArray(productsPayload?.investments)
      ? productsPayload.investments
      : Array.isArray(productsPayload?.owned)
        ? productsPayload.owned
        : [];
    let maxVip = 0;
    for (const item of owned) {
      const code = String(item?.code || item?.product_code || item?.vip_code || "");
      const match = code.match(/VIP\s*(\d+)/i);
      if (match) {
        const level = Number(match[1]);
        if (Number.isFinite(level) && level > maxVip) maxVip = level;
      }
    }
    return maxVip > 0 ? `Niveau VIP ${maxVip}` : "Niveau —";
  }

  async function hydrateAccount(attempt = 0) {
    if (balanceEl) balanceEl.setAttribute("aria-busy", "true");
    try {
      const [meRes, prodRes] = await Promise.all([
        fetchJsonWithTimeout("/api/me", 10000),
        fetchJsonWithTimeout("/api/products", 10000).catch(() => null),
      ]);
      if (meRes?.unauthorized) return;
      const user = meRes?.data || {};
      if (balanceEl) {
        balanceEl.textContent = formatMoney(user.balance_fcfa);
        balanceEl.setAttribute("aria-busy", "false");
      }
      rawPhone = String(user.phone || "").trim();
      if (phoneEl) phoneEl.textContent = maskPhone(rawPhone);
      if (vipEl) vipEl.textContent = deriveVipLabel(user, prodRes?.data);
      const isDemo = user.is_demo === true;
      if (demoBadge) demoBadge.hidden = !isDemo;
      if (demoSep) demoSep.hidden = !isDemo;
    } catch {
      if (attempt < 1) {
        window.setTimeout(() => hydrateAccount(attempt + 1), 900);
        return;
      }
      if (balanceEl) {
        balanceEl.textContent = "— FCFA";
        balanceEl.setAttribute("aria-busy", "false");
      }
      if (phoneEl) phoneEl.textContent = "—";
      if (vipEl) vipEl.textContent = "Niveau —";
    }
  }

  copyBtn?.addEventListener("click", async () => {
    if (!rawPhone) return;
    try {
      await navigator.clipboard.writeText(rawPhone);
      copyBtn.classList.add("is-copied");
      copyBtn.setAttribute("aria-label", "Numéro copié");
      window.setTimeout(() => {
        copyBtn.classList.remove("is-copied");
        copyBtn.setAttribute("aria-label", "Copier le numéro");
      }, 1800);
    } catch {}
  });

  if (submenuToggle && submenuPanel) {
    const setSubmenuOpen = (open) => {
      submenuToggle.setAttribute("aria-expanded", String(open));
      submenuToggle.classList.toggle("is-open", open);
      submenuPanel.hidden = !open;
      if (open) {
        window.requestAnimationFrame(() => {
          submenuPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      }
    };
    submenuToggle.addEventListener("click", () => {
      const currentlyOpen = submenuToggle.getAttribute("aria-expanded") === "true";
      setSubmenuOpen(!currentlyOpen);
    });
    if (location.hash === "#historiques-assistance") {
      setSubmenuOpen(true);
    }
  }

  document.querySelectorAll("[data-logout]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.style.opacity = "0.65";
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        });
      } catch {
        // Proceed to login even if network interrupted after cookie clear
      }
      location.replace("/connexion");
    });
  });

  hydrateAccount();
})();

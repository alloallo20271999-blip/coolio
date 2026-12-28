(() => {
  const hero = document.querySelector(".home-hero");
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll("[data-slide]")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeSlide = 0;
  let carouselTimer;
  const selectSlide = index => {
    if (!slides.length) return;
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      slide.classList.toggle("is-active", position === activeSlide);
      slide.setAttribute("aria-hidden", String(position !== activeSlide));
    });
    dots.forEach((dot, position) => {
      dot.classList.toggle("is-active", position === activeSlide);
      dot.setAttribute("aria-pressed", String(position === activeSlide));
    });
  };
  const pauseCarousel = () => window.clearInterval(carouselTimer);
  const startCarousel = () => {
    pauseCarousel();
    if (slides.length > 1 && !motion.matches && !document.hidden &&
        !hero?.matches(":focus-within")) {
      carouselTimer = window.setInterval(() => selectSlide(activeSlide + 1), 6500);
    }
  };
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => { selectSlide(index); startCarousel(); });
    dot.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      selectSlide(activeSlide + (event.key === "ArrowRight" ? 1 : -1));
      dots[activeSlide]?.focus();
    });
  });
  let pointerStart;
  hero?.addEventListener("pointerdown", event => {
    pointerStart = {x: event.clientX, y: event.clientY};
    pauseCarousel();
  });
  hero?.addEventListener("pointercancel", () => { pointerStart = null; startCarousel(); });
  hero?.addEventListener("pointerup", event => {
    if (pointerStart && Math.abs(event.clientX - pointerStart.x) > 40 &&
        Math.abs(event.clientY - pointerStart.y) < 70) {
      selectSlide(activeSlide + (event.clientX < pointerStart.x ? 1 : -1));
    }
    pointerStart = null;
    startCarousel();
  });
  hero?.addEventListener("mouseenter", pauseCarousel);
  hero?.addEventListener("mouseleave", startCarousel);
  hero?.addEventListener("focusin", pauseCarousel);
  hero?.addEventListener("focusout", () => window.setTimeout(startCarousel, 0));
  window.addEventListener("pagehide", pauseCarousel);
  window.addEventListener("pageshow", startCarousel);
  document.addEventListener("visibilitychange", startCarousel);
  motion.addEventListener("change", startCarousel);
  selectSlide(0);
  startCarousel();
  const showAll = document.querySelector("[data-show-all]");
  const grid = document.querySelector(".product-grid");
  // The home reference has no catalogue section; keep its hero behavior without
  // loading catalogue/purchase state. Those interactions live on /produits.
  if (!grid) return;
  const cardTemplate = grid.querySelector(".product-card").cloneNode(true);
  grid.replaceChildren();
  showAll?.setAttribute("aria-expanded", "true");
  showAll?.addEventListener("click", () => {
    grid.scrollIntoView({ behavior: motion.matches ? "auto" : "smooth", block: "start" });
  });
  const likes = new Map();
  let likesReady = false, likePending = false, likesVersion = 0;
  const compactLikes = new Intl.NumberFormat("fr-FR", {notation:"compact",maximumFractionDigits:1});
  const likesStatus = document.createElement("p");
  likesStatus.className = "product-likes-status";
  likesStatus.setAttribute("role","status");
  likesStatus.hidden = true;
  const likesRetry = document.createElement("button");
  likesRetry.type = "button";
  likesRetry.className = "product-likes-retry";
  likesRetry.textContent = "Réessayer les J’aime";
  likesRetry.hidden = true;
  grid.before(likesStatus, likesRetry);
  const updateFavorite = button => {
    const card = button.closest(".product-card");
    const state = likes.get(card.dataset.vip);
    const favorite = Boolean(state?.liked);
    button.setAttribute("aria-pressed", String(favorite));
    button.setAttribute("aria-label", `${favorite ? "Retirer mon J’aime" : "J’aime"} : ${card.dataset.model || card.dataset.vip}`);
    button.disabled = !likesReady || likePending || !state;
    const count = card.querySelector("[data-like-count]");
    if(count) {
      count.textContent = state ? `${compactLikes.format(state.count)} J’aime` :
        likesReady ? "J’aime indisponibles" : "Chargement des J’aime…";
      if(state) count.setAttribute("aria-label", `${state.count.toLocaleString("fr-FR")} ${state.count===1 ? "personne aime" : "personnes aiment"} ce bien`);
      else count.removeAttribute("aria-label");
    }
  };
  const renderLikes = () => grid.querySelectorAll("[data-favorite]").forEach(updateFavorite);
  const validLike = row => row && typeof row.code === "string" &&
    Number.isSafeInteger(row.count) && row.count >= 0 && typeof row.liked === "boolean";
  const requestLikes = async (options = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch("/api/products/likes", {
        credentials:"same-origin",cache:"no-store",...options,signal:controller.signal,
      });
      const payload = await response.json();
      if(!response.ok) throw new Error("J’aime indisponibles.");
      return payload;
    } finally { clearTimeout(timer); }
  };
  const loadLikes = async (version, quiet = false) => {
    if(likePending) { renderLikes(); return; }
    const requestVersion = ++likesVersion;
    try {
      const payload = await requestLikes();
      if(!Array.isArray(payload.likes) || !payload.likes.every(validLike))
        throw new Error("J’aime indisponibles.");
      if(version !== loadVersion || requestVersion !== likesVersion) return;
      likes.clear();
      payload.likes.forEach(row => likes.set(row.code,row));
      likesReady = true;
      if(!quiet) likesStatus.hidden = true;
      likesRetry.hidden = true;
      renderLikes();
    } catch {
      if(version !== loadVersion || requestVersion !== likesVersion) return;
      likes.clear();
      likesReady = true;
      likesStatus.textContent = "Les J’aime sont temporairement indisponibles.";
      likesStatus.hidden = false;
      likesRetry.hidden = false;
      renderLikes();
    }
  };
  likesRetry.addEventListener("click", () => loadLikes(loadVersion));
  grid.addEventListener("click", async event => {
    const button = event.target.closest("[data-favorite]");
    if (!button || button.disabled || likePending) return;
    const code = button.closest(".product-card").dataset.vip;
    const prior = likes.get(code);
    if(!prior) return;
    likePending = true;
    ++likesVersion;
    renderLikes();
    button.setAttribute("aria-busy","true");
    try {
      const row = await requestLikes({method:"POST",
        headers:{"Content-Type":"application/json"},body:JSON.stringify({code,liked:!prior.liked})});
      if(!validLike(row) || row.code!==code) throw new Error("Échec du J’aime.");
      likes.set(code,row);
      likesStatus.hidden = true;
    } catch {
      likesStatus.textContent = "Impossible de confirmer le J’aime. Vérifiez le compteur avant de réessayer.";
      likesStatus.hidden = false;
      likesRetry.hidden = false;
    } finally {
      likePending = false;
      button.removeAttribute("aria-busy");
      renderLikes();
      // Reconcile ambiguous network failures and any focus-triggered catalog reload.
      loadLikes(loadVersion, true);
    }
  });
  const setBuyLabel = (button, text) => {
    const label = button.querySelector("[data-buy-label]") || button.querySelector("span:not([aria-hidden])");
    if (label) label.textContent = text;
    else button.textContent = text;
  };
  document.querySelectorAll("[data-route]").forEach((button) => {
    button.addEventListener("click", () => { location.href = button.dataset.route; });
  });
  const dialog = document.querySelector(".purchase-dialog");
  dialog.dataset.catalogInformation = "";
  const title = dialog.querySelector("#dialog-title");
  const image = dialog.querySelector(".purchase-details img");
  const error = dialog.querySelector(".purchase-error");
  const confirmButton = dialog.querySelector(".confirm-purchase");
  const requestKey = "shineray-vip-purchase-request";
  let catalogReady = false;
  const pending = () => {
    try { return JSON.parse(sessionStorage.getItem(requestKey)); }
    catch { throw new Error("Le stockage du navigateur est indisponible. L’achat n’a pas été lancé."); }
  };
  let selectedCard = null;
  const format = (value) => new Intl.NumberFormat("fr-FR").format(Number(value)).replace(/\u202f/g, " ");
  grid.addEventListener("click", event => {
      const button = event.target.closest('[data-purpose="buy-btn"]');
      if (!button) return;
      if (!catalogReady || button.disabled) return;
      selectedCard = button.closest(".product-card");
      title.textContent = selectedCard.dataset.name || selectedCard.dataset.vip;
      const vipBadge = dialog.querySelector("[data-detail-vip]");
      if (vipBadge) vipBadge.textContent = String(selectedCard.dataset.vip || "VIP").replace(/^VIP(\d+)/i, "VIP $1");
      const rawImg = selectedCard.dataset.modalImage || selectedCard.dataset.image || "";
      image.src = rawImg.replace(/(\/pages\/assets\/kraken\/drone-[a-z0-9-]+)\.png(\?.*)?$/i, "$1-cutout.png$2");
      image.alt = `Drone sous-marin KRAKEN — ${selectedCard.dataset.name || selectedCard.dataset.vip}`;
      const dailyTxt = `${format(selectedCard.dataset.daily)} FCFA`;
      const totalTxt = `${format(selectedCard.dataset.total)} FCFA`;
      const daysTxt = `${selectedCard.dataset.days} jours`;
      dialog.querySelector("[data-detail-price]").textContent = `${format(selectedCard.dataset.price)} FCFA`;
      dialog.querySelector("[data-detail-daily]").textContent = `Revenu quotidien : ${dailyTxt}`;
      dialog.querySelector("[data-detail-total]").textContent = `Revenu total : ${totalTxt}`;
      dialog.querySelector("[data-detail-days]").textContent = `Validité : ${daysTxt}`;
      const dailyVal = dialog.querySelector("[data-detail-daily-val]");
      const totalVal = dialog.querySelector("[data-detail-total-val]");
      const daysVal = dialog.querySelector("[data-detail-days-val]");
      if (dailyVal) dailyVal.textContent = dailyTxt;
      if (totalVal) totalVal.textContent = totalTxt;
      if (daysVal) daysVal.textContent = daysTxt;
      error.textContent = "";
      confirmButton.disabled = !catalogReady || selectedCard.dataset.available !== "true";
      try {
        const request = pending();
        if (request && request.productCode !== selectedCard.dataset.vip) {
          confirmButton.disabled = true;
          error.textContent = "Une autre demande d’achat doit être vérifiée dans vos produits avant de continuer.";
        } else if (request) {
          error.textContent = "Une demande existe déjà. Confirmer vérifie la même demande, sans second débit.";
        }
      } catch (reason) { error.textContent = reason.message; confirmButton.disabled = true; }
      dialog.showModal();
      dialog.focus({ preventScroll: true });
  });
  dialog.querySelector(".cancel-purchase").addEventListener("click", () => dialog.close());
  confirmButton.addEventListener("click", async () => {
    if (!selectedCard || confirmButton.disabled) return;
    confirmButton.disabled = true;
    error.textContent = "Vérification de la disponibilité…";
    try {
      let request = pending();
      if (!request) {
        request = { productCode: selectedCard.dataset.vip, expectedPrice: Number(selectedCard.dataset.price),
          requestId: crypto.randomUUID() };
        sessionStorage.setItem(requestKey, JSON.stringify(request));
      }
      const response = await fetch("/api/products/purchase", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      if (response.status === 401) { location.replace("/connexion"); return; }
      const result = await response.json();
      if (!response.ok) {
        if (response.status >= 400 && response.status < 500) sessionStorage.removeItem(requestKey);
        throw new Error(result.error || "Achat indisponible.");
      }
      if (result.ok !== true || !result.purchaseId) throw new Error("Réponse d’achat invalide.");
      sessionStorage.removeItem(requestKey);
      error.textContent = `Achat confirmé. Solde restant : FCFA ${format(result.balance_fcfa)}.`;
      location.assign("/projet");
    } catch (reason) {
      error.textContent = reason instanceof TypeError || reason instanceof SyntaxError
        ? "Réponse interrompue. Vérifiez vos produits ou confirmez à nouveau la même demande : aucun second débit ne sera effectué."
        : reason.message || "Vérification de l’achat indisponible.";
    } finally {
      confirmButton.disabled = false;
    }
  });
  const buyButtons = () => grid.querySelectorAll('[data-purpose="buy-btn"]');
  const catalogStatus = document.querySelector(".catalog-status");
  const catalogRetry = document.createElement("button");
  catalogRetry.type = "button";
  catalogRetry.textContent = "Réessayer";
  catalogRetry.dataset.catalogRetry = "";
  catalogRetry.hidden = true;
  catalogStatus.after(catalogRetry);
  let loadVersion = 0;
  const clearCatalog = () => {
    grid.hidden = true;
    catalogReady = false;
    confirmButton.disabled = true;
    buyButtons().forEach(button => {
      button.disabled = true;
      setBuyLabel(button, "Acheter");
      const card = button.closest(".product-card");
      card.dataset.available = "false";
      ["price", "daily", "total", "days"].forEach(key => { delete card.dataset[key]; });
      card.querySelectorAll(".metrics strong").forEach(amount => { amount.textContent = "—"; });
      card.querySelector(".product-footer b").textContent = "—";
    });
  };
  const loadCatalog = async () => {
    const version = ++loadVersion;
    // AbortSignal.timeout is absent from older Android/Safari browsers.
    // Do not let an optional timeout prevent the request from being sent.
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeout = controller ? window.setTimeout(() => controller.abort(), 15000) : null;
    clearCatalog();
    catalogRetry.hidden = true;
    if (dialog.open) dialog.close();
    catalogStatus.textContent = "Chargement du catalogue…";
    try {
    const response = await fetch("/api/products/catalog", {
      credentials: "include", cache: "no-store",
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (version !== loadVersion) return;
    if (response.status === 401) { location.replace("/connexion"); return; }
    const result = await response.json();
    if (version !== loadVersion) return;
    if (!response.ok || !Array.isArray(result.products)) throw new Error("Catalogue indisponible.");
    if (result.products.some(product => !product || typeof product.code !== "string" || !product.code.trim())) {
      throw new Error("Catalogue invalide.");
    }
    if (new Set(result.products.map(product => product.code)).size !== result.products.length) {
      throw new Error("Catalogue invalide.");
    }
    const lumenCatalogMedia = [
      { title: "Horizon", image: "/pages/assets/kraken/drone-horizon.png" },
      { title: "Patio", image: "/pages/assets/kraken/drone-patio.png" },
      { title: "Nautilus", image: "/pages/assets/kraken/drone-mes-produits.png" },
      { title: "Abysse", image: "/pages/assets/kraken/drone-accueil.png" },
      { title: "Calypso", image: "/pages/assets/kraken/drone-headset.png" },
      { title: "Corail", image: "/pages/assets/kraken/drone-coins.png" },
      { title: "Neptune", image: "/pages/assets/kraken/drone-smartphone.png" },
      { title: "Trident", image: "/pages/assets/kraken/drone-horizon.png" },
      { title: "Siren", image: "/pages/assets/kraken/drone-patio.png" },
      { title: "Poséidon", image: "/pages/assets/kraken/drone-mes-produits.png" },
      { title: "Vortex", image: "/pages/assets/kraken/drone-accueil.png" },
      { title: "Kraken Prime", image: "/pages/assets/kraken/drone-coins.png" },
    ];
    const cards = result.products.map((product, index) => {
      const card = cardTemplate.cloneNode(true);
      card.hidden = false;
      card.dataset.catalogInformation = "";
      card.classList.remove("extra-card");
      card.dataset.vip = product.code;
      card.dataset.purpose = `vip-card-${index + 1}`;
      card.dataset.variant = index % 2 === 0 ? "a" : "b";
      card.dataset.tier = index < 3 ? "standard" : index < 6 ? "premium" : "limited";
      const media = lumenCatalogMedia[index % lumenCatalogMedia.length];
      const rawName = String(product.name || product.code || "");
      const displayName = /scooter|btl|shineray|iveco|narke/i.test(rawName) || /^VIP\s*\d+$/i.test(rawName)
        ? media.title
        : rawName;
      card.dataset.name = displayName;
      card.dataset.model = displayName;
      card.querySelector(".product-title-row h3, h2").textContent = displayName;
      const cutoutImg = media.image.replace(/(\/pages\/assets\/kraken\/drone-[a-z0-9-]+)\.png$/i, "$1-cutout.png");
      card.dataset.image = cutoutImg;
      card.dataset.modalImage = cutoutImg;
      card.querySelector(".vehicle-image img").src = cutoutImg;
      card.querySelector(".vehicle-image img").alt = `Drone sous-marin KRAKEN — ${displayName}`;
      card.querySelector(".vehicle-image img").loading = index < 2 ? "eager" : "lazy";
      const category = card.querySelector(".product-category");
      if (category) category.textContent = Number.isSafeInteger(product.durationDays) && product.durationDays > 0
        ? `Durée : ${format(product.durationDays)} jours` : "Durée non configurée";
      const badge = card.querySelector(".product-badge");
      if (badge) badge.textContent = product.code.replace(/^VIP(\d+)$/i, "VIP $1");
      const priceCaption = card.querySelector(".price-caption");
      if (priceCaption) priceCaption.textContent = "Prix du drone";
      card.querySelector("[data-favorite]")?.remove();
      return card;
    });
    grid.replaceChildren(...cards);
    const tierTabs = document.querySelectorAll("[data-tier-tab]");
    const tierCurrent = document.querySelector("[data-tier-current]");
    const tierPicker = document.querySelector(".k-nd-cat-picker");
    tierTabs.forEach((tab) => {
      tab.onclick = () => {
        const tier = tab.dataset.tierTab;
        tierTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        if (tierCurrent) tierCurrent.textContent = tab.textContent.trim();
        if (tierPicker) tierPicker.open = false;
        let visibleIdx = 0;
        grid.querySelectorAll(".product-card").forEach((c) => {
          const hidden = tier !== "all" && c.dataset.tier !== tier;
          c.hidden = hidden;
          if (!hidden) {
            c.dataset.variant = visibleIdx % 2 === 0 ? "a" : "b";
            visibleIdx += 1;
          }
        });
      };
    });
    grid.hidden = false;
    buyButtons().forEach(button => {
      const card = button.closest(".product-card");
      const product = result.products.find(value => value.code === card.dataset.vip);
      const valid = product && Number.isSafeInteger(product.price) && product.price > 0
        && Number.isSafeInteger(product.dailyIncome) && product.dailyIncome > 0
        && Number.isSafeInteger(product.totalIncome) && product.totalIncome >= product.dailyIncome
        && Number.isSafeInteger(product.durationDays) && product.durationDays > 0;
      const stockExhausted = valid &&
        (product.stockExhausted === true || product.price >= 30000);
      const available = valid && !stockExhausted &&
        product.active === true && product.purchasable !== false;
      card.dataset.available = String(Boolean(available));
      card.dataset.stockExhausted = String(Boolean(stockExhausted));
      button.disabled = !available;
      button.setAttribute("aria-label", stockExhausted
        ? `Stock épuisé : ${card.dataset.model}`
        : `${available ? "Acheter" : "Offre indisponible :"} ${card.dataset.model}`);
      const stockBadge = card.querySelector("[data-stock-badge]");
      if (stockBadge) stockBadge.hidden = !stockExhausted;
      if (valid) {
        card.dataset.name = card.dataset.model || product.name;
        card.querySelector(".product-title-row h3, h2").textContent = card.dataset.model || product.name;
        card.setAttribute("aria-label", card.dataset.name);
        card.dataset.price = String(product.price);
        card.dataset.daily = String(product.dailyIncome);
        card.dataset.total = String(product.totalIncome);
        card.dataset.days = String(product.durationDays);
        // Product cards and the purchase dialog must use the same server-side terms.
        const amounts = card.querySelectorAll(".metrics strong");
        if (amounts[0]) amounts[0].textContent = `${format(product.totalIncome)} FCFA`;
        if (amounts[1]) amounts[1].textContent = `${format(product.dailyIncome)} FCFA`;
        card.querySelector(".product-footer b").textContent = `${new Intl.NumberFormat("fr-FR").format(Number(product.price)).replace(/\u202f/g, " ")} FCFA`;
      }
      if (stockExhausted) setBuyLabel(button, "Stock épuisé");
      else if (!available) setBuyLabel(button, "Indisponible");
      else setBuyLabel(button, "Acheter ce drone");
    });
    catalogReady = true;
    catalogStatus.textContent = result.products.length ? "" : "Aucun produit disponible pour le moment.";
    } catch {
      if (version !== loadVersion) return;
      clearCatalog();
      catalogStatus.textContent = "Catalogue indisponible. Vérifiez votre connexion puis réessayez pour consulter les tarifs.";
      catalogRetry.hidden = false;
    } finally {
      if (timeout !== null) window.clearTimeout(timeout);
    }
  };
  catalogRetry.addEventListener("click", loadCatalog);
  window.addEventListener("online", () => {
    if (!catalogReady && !catalogRetry.hidden) loadCatalog();
  });
  loadCatalog();
  window.addEventListener("pageshow", event => {
    if (event.persisted) loadCatalog();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") loadCatalog();
  });
})();

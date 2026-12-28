/* Both loading stages wait for the real server response and their established
   minimum display time. Auth pages can hide codes locally without changing the API. */
window.setupCountryPicker = () => {
  const overlay = document.querySelector("[data-country-overlay]");
  const sheet = overlay.querySelector(".country-sheet");
  const trigger = document.querySelector(".country-trigger");
  const countryInput = document.querySelector('input[name="country"]');
  const label = document.querySelector("[data-country-label]");
  const countryCodeLabel = document.querySelector("[data-country-code-label]");
  const countryFlag = document.querySelector("[data-country-flag]");
  const prefix = document.querySelector("[data-phone-prefix]");
  const options = overlay.querySelector(".country-options");
  const search = overlay.querySelector("[data-country-search]");
  const searchLabel = overlay.querySelector(".country-search");
  const empty = overlay.querySelector("[data-country-empty]");
  const closeButton = overlay.querySelector("[data-country-close]");
  const errorBox = overlay.querySelector("[data-country-error]");
  const errorMessage = overlay.querySelector("[data-country-message]");
  const retry = overlay.querySelector("[data-country-retry]");
  const page = document.querySelector(".auth-page");
  const loadingText = overlay.querySelector("[data-country-loading] .sr-only");
  let previousOverflow = "";
  let request;
  let generation = 0;

  function syncViewport() {
    if (overlay.hidden) return;
    const viewport = window.visualViewport;
    overlay.style.setProperty("--auth-viewport-height", `${viewport?.height || window.innerHeight}px`);
    overlay.style.setProperty("--auth-viewport-top", `${viewport?.offsetTop || 0}px`);
  }
  window.visualViewport?.addEventListener("resize", syncViewport);
  window.visualViewport?.addEventListener("scroll", syncViewport);
  window.addEventListener("resize", syncViewport);

  const ns = "http://www.w3.org/2000/svg";
  const flagMarkup = {
    "+228": [["rect", { x: 0, y: 0, width: 36, height: 26, fill: "#006a4e" }],
      ["path", { d: "M0 7.8h36M0 18.2h36", stroke: "#ffce00", "stroke-width": 5.2 }],
      ["rect", { x: 0, y: 0, width: 14, height: 13, fill: "#c8102e" }],
      ["polygon", { points: "7,2.2 8.1,5.3 11.4,5.3 8.7,7.2 9.7,10.4 7,8.5 4.3,10.4 5.3,7.2 2.6,5.3 5.9,5.3", fill: "#fff" }]],
    "+225": [["rect", { x: 0, y: 0, width: 12, height: 26, fill: "#f77f00" }],
      ["rect", { x: 12, y: 0, width: 12, height: 26, fill: "#fff" }],
      ["rect", { x: 24, y: 0, width: 12, height: 26, fill: "#009e60" }]],
    "+229": [["rect", { x: 0, y: 0, width: 12, height: 26, fill: "#008751" }],
      ["rect", { x: 12, y: 0, width: 24, height: 13, fill: "#fcd116" }],
      ["rect", { x: 12, y: 13, width: 24, height: 13, fill: "#e8112d" }]],
    "+226": [["rect", { x: 0, y: 0, width: 36, height: 13, fill: "#ef2b2d" }],
      ["rect", { x: 0, y: 13, width: 36, height: 13, fill: "#009e49" }],
      ["polygon", { points: "18,8.1 19.2,11.8 23.1,11.8 20,14.1 21.2,17.8 18,15.5 14.8,17.8 16,14.1 12.9,11.8 16.8,11.8", fill: "#fcd116" }]],
    "+227": [["rect", { x: 0, y: 0, width: 36, height: 8.7, fill: "#e05206" }],
      ["rect", { x: 0, y: 8.7, width: 36, height: 8.6, fill: "#fff" }],
      ["rect", { x: 0, y: 17.3, width: 36, height: 8.7, fill: "#0db02b" }],
      ["circle", { cx: 18, cy: 13, r: 3.6, fill: "#e05206" }]],
    "+237": [["rect", { x: 0, y: 0, width: 12, height: 26, fill: "#007a5e" }],
      ["rect", { x: 12, y: 0, width: 12, height: 26, fill: "#ce1126" }],
      ["rect", { x: 24, y: 0, width: 12, height: 26, fill: "#fcd116" }],
      ["polygon", { points: "18,8.8 19,11.2 21.5,11.2 19.5,12.7 20.3,15.1 18,13.6 15.7,15.1 16.5,12.7 14.5,11.2 17,11.2", fill: "#fcd116" }]],
    "+221": [["rect", { x: 0, y: 0, width: 12, height: 26, fill: "#00853f" }],
      ["rect", { x: 12, y: 0, width: 12, height: 26, fill: "#fdef42" }],
      ["rect", { x: 24, y: 0, width: 12, height: 26, fill: "#e31b23" }],
      ["polygon", { points: "18,8.2 19.1,11.6 22.6,11.6 19.8,13.6 20.9,17 18,14.9 15.1,17 16.2,13.6 13.4,11.6 16.9,11.6", fill: "#00853f" }]],
  };

  function svgNode(tag, attributes) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  function normalized(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");
  }

  function makeFlag(country) {
    const svg = svgNode("svg", { viewBox: "0 0 36 26", "aria-hidden": "true", focusable: "false" });
    const known = flagMarkup[country.code];
    if (known) {
      known.forEach(([tag, attrs]) => svg.append(svgNode(tag, attrs)));
    } else {
      svg.append(
        svgNode("circle", { cx: 18, cy: 13, r: 11, fill: "#eff5f4", stroke: "#9aada9", "stroke-width": 1.2 }),
        svgNode("path", { d: "M7 13h22M18 2c3 3 4.5 6.7 4.5 11S21 21 18 24M18 2c-3 3-4.5 6.7-4.5 11S15 21 18 24", fill: "none", stroke: "#758e88", "stroke-width": 1.1 }),
      );
    }
    return svg;
  }
  if (countryFlag) countryFlag.replaceChildren(makeFlag({ code: countryInput.value }));

  function filterCountries() {
    const query = normalized(search.value.trim()).replace(/^\+/, "");
    let visibleCount = 0;
    options.querySelectorAll(".country-option").forEach((button) => {
      const haystack = normalized(`${button.dataset.countryName} ${button.dataset.countryCode} ${button.dataset.countryCode.replace(/^\+/, "")}`);
      const match = !query || haystack.includes(query);
      button.hidden = !match;
      visibleCount += Number(match);
    });
    empty.hidden = visibleCount !== 0;
  }

  function stage(value) {
    overlay.dataset.stage = value;
    options.hidden = value !== "ready";
    searchLabel.hidden = value !== "ready";
    empty.hidden = true;
    errorBox.hidden = value !== "error";
    sheet.setAttribute("aria-busy", String(value === "spinner" || value === "dots"));
    loadingText.textContent = value === "spinner"
      ? "Chargement en cours… Connexion sécurisée, veuillez patienter."
      : "Sélectionnez votre pays";
    if (value === "ready") sheet.focus();
    else if (value === "error") retry.focus();
    else if (value === "dots") closeButton.focus();
  }

  function closeCountryPicker() {
    generation++;
    request?.abort();
    overlay.hidden = true;
    sheet.setAttribute("aria-busy", "false");
    trigger.setAttribute("aria-expanded", "false");
    page.inert = false;
    document.body.style.overflow = previousOverflow;
    trigger.focus();
  }

  function minimumDisplay(ms, signal) {
    return new Promise((resolve, reject) => {
      const abort = () => {
        clearTimeout(timer);
        reject(new DOMException("Cancelled", "AbortError"));
      };
      const timer = setTimeout(() => {
        signal.removeEventListener("abort", abort);
        resolve();
      }, ms);
      signal.addEventListener("abort", abort, { once: true });
      if (signal.aborted) abort();
    });
  }

  async function loadJSON(url, signal) {
    const response = await fetch(url, { signal, cache: "no-store", headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("Le service des pays est indisponible.");
    return response.json();
  }

  async function loadCountries() {
    request?.abort();
    request = new AbortController();
    const controller = request;
    const current = ++generation;
    const timeout = setTimeout(() => controller.abort(), 20000);
    stage("spinner");
    sheet.focus();
    try {
      const [config] = await Promise.all([
        loadJSON("/api/country-picker/config", controller.signal),
        minimumDisplay(600, controller.signal),
      ]);
      if (current !== generation || overlay.hidden) return;
      if (config.countries_url !== "/api/countries") throw new Error("Configuration des pays invalide.");
      stage("dots");
      const [data] = await Promise.all([
        loadJSON(config.countries_url, controller.signal),
        minimumDisplay(800, controller.signal),
      ]);
      if (current !== generation || overlay.hidden) return;
      if (!Array.isArray(data.countries) || !data.countries.length ||
          data.countries.some(country => !/^\+\d{1,3}$/.test(country.code) ||
            typeof country.name !== "string" || !country.name.trim())) {
        throw new Error("La liste des pays est indisponible.");
      }
      const excludedCodes = new Set(
        (overlay.dataset.excludedCountryCodes || "")
          .split(",")
          .map(code => code.trim())
          .filter(Boolean),
      );
      const visibleCountries = data.countries.filter(country => !excludedCodes.has(country.code));
      if (!visibleCountries.length) throw new Error("La liste des pays est indisponible.");
      const referenceOrder = ["+225", "+226", "+229", "+221", "+237", "+228", "+227"];
      const position = code => referenceOrder.includes(code) ? referenceOrder.indexOf(code) : referenceOrder.length;
      const buttons = [...visibleCountries].sort((a,b) => position(a.code)-position(b.code)).map((country) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "country-option";
        button.dataset.countryCode = country.code;
        button.dataset.countryName = country.name;
        button.setAttribute("aria-pressed", String(countryInput.value === country.code));
        const flag = document.createElement("span");
        flag.className = "country-option-flag";
        flag.append(makeFlag(country));
        const sep = document.createElement("span");
        sep.className = "country-option-sep";
        sep.setAttribute("aria-hidden", "true");
        const code = document.createElement("span");
        code.className = "country-option-code";
        code.textContent = country.code;
        const name = document.createElement("span");
        name.className = "country-option-name";
        name.textContent = country.name;
        const indicator = document.createElement("span");
        indicator.className = "country-option-indicator";
        indicator.setAttribute("aria-hidden", "true");
        indicator.append(svgNode("svg", { viewBox: "0 0 22 22", focusable: "false" }));
        const icon = indicator.querySelector("svg");
        icon.append(svgNode("path", { d: "M4.5 11.4 9 15.8 17.8 6.8" }));
        button.append(flag, sep, code, name, indicator);
        return button;
      });
      options.replaceChildren(...buttons);
      search.value = "";
      filterCountries();
      stage("ready");
    } catch (error) {
      if (current !== generation || overlay.hidden) return;
      errorMessage.textContent = controller.signal.aborted
        ? "La connexion prend trop de temps. Vérifiez votre connexion Internet et réessayez."
        : "Impossible de charger les pays. Vérifiez votre connexion Internet et réessayez.";
      stage("error");
    } finally {
      clearTimeout(timeout);
    }
  }

  trigger.addEventListener("click", () => {
    if (!overlay.hidden) return;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    page.inert = true;
    overlay.hidden = false;
    syncViewport();
    trigger.setAttribute("aria-expanded", "true");
    search.value = "";
    loadCountries();
  });
  retry.addEventListener("click", loadCountries);
  search.addEventListener("input", filterCountries);

  overlay.addEventListener("click", (event) => {
    const option = event.target.closest("[data-country-code]");
    if (option && overlay.dataset.stage === "ready") {
      countryInput.value = option.dataset.countryCode;
      label.textContent = `${option.dataset.countryName} (${option.dataset.countryCode})`;
      if (countryCodeLabel) countryCodeLabel.textContent = option.dataset.countryCode;
      if (countryFlag) {
        countryFlag.replaceChildren(makeFlag({ code: option.dataset.countryCode }));
      }
      if (prefix) prefix.textContent = `${option.dataset.countryCode} `;
      countryInput.dispatchEvent(new Event("change", { bubbles: true }));
      closeCountryPicker();
      return;
    }
    if (event.target === overlay || event.target.closest("[data-country-close]")) closeCountryPicker();
  });

  document.addEventListener("keydown", (event) => {
    if (overlay.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeCountryPicker();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = overlay.dataset.stage === "spinner" ? [sheet]
      : overlay.dataset.stage === "ready"
        ? [closeButton, search, ...options.querySelectorAll(".country-option:not([hidden])")]
        : overlay.dataset.stage === "error" ? [closeButton, retry] : [closeButton];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !focusable.includes(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });
  return { countryInput, trigger };
};

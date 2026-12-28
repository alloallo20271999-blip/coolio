(() => {
  "use strict";
  const slot = document.querySelector("[data-home-ticker]");
  if (!slot) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let items = [];
  let index = 0;
  let timer = null;

  const render = (text) => {
    slot.classList.add("is-swapping");
    window.setTimeout(() => {
      slot.textContent = text;
      slot.classList.remove("is-swapping");
    }, reduced.matches ? 0 : 180);
  };

  const stop = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  const start = () => {
    stop();
    if (items.length <= 1 || document.hidden) return;
    timer = window.setInterval(() => {
      index = (index + 1) % items.length;
      render(items[index].text);
    }, 3400);
  };

  const load = async () => {
    try {
      const response = await fetch("/api/platform-ticker", {
        credentials: "include",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) return;
      const payload = await response.json();
      const valid = Array.isArray(payload.items)
        ? payload.items.filter((item) => item && typeof item.text === "string" && item.text.trim())
        : [];
      if (!valid.length) return;
      items = valid;
      index = 0;
      slot.textContent = items[0].text;
      slot.classList.add("is-live");
      start();
    } catch {
      // Keep default "Notifications" label cleanly if unavailable.
    }
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  load();
})();

const assert = require("node:assert/strict");

module.exports = async ({ call, evaluate, waitFor, navigate, screenshot }) => {
  const products = [
    {
      code: "VIP1", name: "Offre disponible", price: 29999,
      durationDays: 180, dailyIncome: 1000, totalIncome: 180000,
      active: true, purchasable: true, stockExhausted: false,
    },
    {
      code: "VIP2", name: "Offre épuisée", price: 30000,
      durationDays: 180, dailyIncome: 2000, totalIncome: 360000,
      active: true, purchasable: false, stockExhausted: true,
    },
  ];
  const fixture = JSON.stringify({ products, automaticIncomeEnabled: true });
  await call("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => {
      const originalFetch = window.fetch;
      window.fetch = function(input, init) {
        const url = new URL(typeof input === "string" ? input : input.url, location.href);
        if (url.pathname === "/api/products/catalog") {
          return Promise.resolve(new Response(${JSON.stringify(fixture)}, {
            status: 200, headers: { "Content-Type": "application/json" }
          }));
        }
        return originalFetch.call(this, input, init);
      };
    })();`,
  });

  for (const width of [320, 390, 1280]) {
    await call("Emulation.setDeviceMetricsOverride", {
      width, height: 844, deviceScaleFactor: 1, mobile: width < 800,
    });
    await navigate("/produits");
    await waitFor("document.querySelectorAll('.product-card[data-catalog-information]').length===2");
    const state = await evaluate(`(() => {
      const cards = [...document.querySelectorAll('.product-card[data-catalog-information]')];
      return cards.map(card => {
        const button = card.querySelector('[data-purpose="buy-btn"]');
        const badge = card.querySelector('[data-stock-badge]');
        const rect = badge.getBoundingClientRect();
        return {
          code: card.dataset.vip,
          price: Number(card.dataset.price),
          available: card.dataset.available === 'true',
          exhausted: card.dataset.stockExhausted === 'true',
          buttonDisabled: button.disabled,
          buttonLabel: button.querySelector('[data-buy-label]').textContent.trim(),
          ariaLabel: button.getAttribute('aria-label'),
          badgeVisible: !badge.hidden && getComputedStyle(badge).display !== 'none'
            && rect.width > 0 && rect.height > 0,
        };
      });
    })()`);
    assert.equal(state[0].price, 29999);
    assert.equal(state[0].available, true);
    assert.equal(state[0].buttonDisabled, false);
    assert.equal(state[0].badgeVisible, false);
    assert.equal(state[1].price, 30000);
    assert.equal(state[1].available, false);
    assert.equal(state[1].exhausted, true);
    assert.equal(state[1].buttonDisabled, true);
    assert.equal(state[1].buttonLabel, "Stock épuisé");
    assert.equal(state[1].ariaLabel, "Stock épuisé : Offre épuisée");
    assert.equal(state[1].badgeVisible, true);
    await evaluate(`document.querySelector('.product-card[data-vip="VIP2"] [data-purpose="buy-btn"]').click()`);
    assert.equal(await evaluate("document.querySelector('dialog[open]')"), null);
    assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true);
    if (width === 390 || width === 1280) await screenshot(`stock-exhausted-${width}`);
  }
  console.log("PASS: 29,999 FCFA remains purchasable; 30,000 FCFA shows the sold-out badge and cannot open checkout at 320, 390 and 1280 px.");
};

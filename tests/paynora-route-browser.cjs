const assert = require("node:assert/strict");

module.exports = async ({ call, evaluate, waitFor, navigate, screenshot, paused }) => {
  const path = "/api/payment-channels/me";
  const channels = {
    countryCode: "+225",
    phoneLength: 10,
    provider: "paynora",
    channels: [{ id: "mtn_momo", operatorName: "MTN Mobile Money", provider: "paynora" }],
  };
  await call("Fetch.enable", {
    patterns: [{ urlPattern: `*${path}`, requestStage: "Request" }],
  });
  await evaluate(`sessionStorage.setItem("shineray-deposit-draft", JSON.stringify({
    amount_fcfa: 3000, channel: 1, created_at: Date.now()
  }))`);
  await navigate("/choisir-operateur");

  assert(await evaluate(`(() => {
    const oldPage = document.querySelector(".narke-payment-scene");
    const loader = document.querySelector(".payment-route-loader");
    return document.documentElement.classList.contains("payment-route-checking") &&
      getComputedStyle(oldPage).visibility === "hidden" &&
      getComputedStyle(loader).display !== "none";
  })()`), "The old payment screen must remain hidden while automatic routing is checked.");
  assert(await evaluate("typeof window.payNora?.trackingUrl === 'function'"),
    "Legacy Paynora tracking must load while the old page is hidden.");

  async function fulfillChannels() {
    for (let attempt = 0; attempt < 100 && !paused.has(path); attempt++)
      await new Promise(resolve => setTimeout(resolve, 50));
    const requestId = paused.get(path);
    assert(requestId, "The payment channel request should be intercepted.");
    paused.delete(path);
    await call("Fetch.fulfillRequest", {
      requestId,
      responseCode: 200,
      responseHeaders: [{ name: "Content-Type", value: "application/json" }],
      body: Buffer.from(JSON.stringify(channels)).toString("base64"),
    });
  }

  await fulfillChannels();
  await waitFor("location.pathname === '/paynora-checkout'");
  await fulfillChannels();
  await waitFor("document.querySelector('[data-state-panel=network]') && document.querySelector('.network-option')");
  await screenshot("paynora-route-mobile");
  await call("Fetch.disable");
  assert.equal(await evaluate("document.querySelector('.narke-payment-scene')"), null);
  assert.equal(await evaluate("document.querySelector('.network-option').textContent.trim()"), "MTN Mobile Money");

  async function showFixturePayment(id, payment) {
    const draft = {
      amount_fcfa: 3000, channel: 1, created_at: Date.now(), country_code: "+225",
      operator: "mtn_momo", phone: "0700000000", paynora_payment_id: id,
    };
    await evaluate(`sessionStorage.setItem("shineray-deposit-draft",${JSON.stringify(JSON.stringify(draft))})`);
    const paymentPath = `/api/paynora/payments/${id}`;
    await call("Fetch.enable", {patterns: [
      {urlPattern: `*${path}`, requestStage: "Request"},
      {urlPattern: `*${paymentPath}`, requestStage: "Request"},
    ]});
    await navigate("/paynora-checkout");
    async function fulfill(requestPath, body) {
      for (let attempt = 0; attempt < 100 && !paused.has(requestPath); attempt++)
        await new Promise(resolve => setTimeout(resolve, 50));
      const requestId = paused.get(requestPath);
      assert(requestId, `Expected a read-only fixture request for ${requestPath}`);
      paused.delete(requestPath);
      await call("Fetch.fulfillRequest", {
        requestId, responseCode: 200,
        responseHeaders: [{name: "Content-Type", value: "application/json"}],
        body: Buffer.from(JSON.stringify(body)).toString("base64"),
      });
    }
    await fulfill(path, channels);
    await fulfill(paymentPath, {payment});
    await waitFor(`document.querySelector('[data-state-panel="${payment.status === "failed" ? "failure" : "success"}"]')?.hidden===false`);
    await call("Fetch.disable");
  }

  await showFixturePayment("fixture-success", {
    id: "fixture-success", status: "successful", credited: true, environment: "live",
    amount_fcfa: 3000, currency: "XOF", countryCode: "+225",
    phone: "0700000000", operator: {id: "mtn_momo"}, reference: "FIXTURE-SUCCESS",
  });
  assert.equal(await evaluate("document.querySelector('[data-state-panel=success] h1').textContent"), "Paiement crédité !");
  assert(await evaluate("document.querySelector('[data-state-panel=success] .success-copy').textContent.includes('solde a été crédité')"));
  assert.equal(await evaluate("document.querySelector('.success-history').getAttribute('href')"), "/historique-recharges");
  assert.equal(await evaluate("document.querySelector('.success-back').getAttribute('href')"), "/recharger");
  await screenshot("paynora-checkout-success");

  await showFixturePayment("fixture-failure", {
    id: "fixture-failure", status: "failed", credited: false, environment: "live",
    amount_fcfa: 3000, currency: "XOF", countryCode: "+225",
    phone: "0700000000", operator: {id: "mtn_momo"}, reference: "FIXTURE-FAILURE",
  });
  assert.equal(await evaluate("document.querySelector('[data-state-panel=failure] h1').textContent"), "Paiement échoué");
  assert.equal(await evaluate("document.querySelector('[data-failure-countdown]').textContent"), "10");
  assert.equal(await evaluate("document.querySelector('[data-state-panel=failure] .failure-details summary').textContent"), "Informations de confirmation");
  assert(await evaluate("document.querySelector('[data-state-panel=failure] .failure-copy').textContent.includes('n’a pas été crédité')"));
  await screenshot("paynora-checkout-failure");
  await evaluate("document.querySelector('[data-action=new-payment]').click()");
  assert.equal(await evaluate("document.querySelector('[data-state-panel=network]').hidden"), false);
  console.log("PASS: Paynora routing, verified success/failure screens and recovery use mocked read-only results; no payment was initiated.");
};

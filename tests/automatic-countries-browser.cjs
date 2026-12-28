const assert = require("node:assert/strict");
const { randomInt } = require("node:crypto");

module.exports = async ({ evaluate, navigate, waitFor, screenshot, trackUser }) => {
  const cases = [
    { prefix: "+226", phone: () => "7" + randomInt(1000000, 9999999), operators: ["moov_money", "orange_money"], name: "burkina" },
    { prefix: "+229", phone: () => "01" + randomInt(10000000, 99999999), operators: ["mtn_momo", "moov_money", "celtiis_cash"], name: "benin" },
    { prefix: "+228", phone: () => "9" + randomInt(1000000, 9999999), operators: ["moov_money", "togocel"], name: "togo" },
    { prefix: "+225", phone: () => "05" + randomInt(10000000, 99999999), operators: ["mtn_momo", "moov_money", "orange_money"], name: "cote-ivoire" },
    { prefix: "+237", phone: () => "6" + randomInt(10000000, 99999999), operators: ["mtn_momo", "orange_money"], name: "cameroun" },
  ];
  for (const item of cases) {
    const registration = await evaluate(`fetch('/api/auth/register', {
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(${JSON.stringify({ country_code: item.prefix,
        phone: item.phone(), password: "automatic-countries-test-password" })})
    }).then(async r=>({status:r.status,body:await r.json()}))`);
    assert.equal(registration.status, 201);
    trackUser(registration.body.user.id);
    await navigate("/recharger");
    await evaluate("sessionStorage.removeItem('shineray-deposit-draft');document.querySelector('#amount').value='3500';document.querySelector('[data-payment-action]').click()");
    await waitFor("location.pathname==='/paynora-checkout' && document.querySelector('[data-network-list]')?.getAttribute('aria-busy')==='false'");
    const configuration = await evaluate("fetch('/api/payment-channels/me').then(r=>r.json())");
    assert.equal(configuration.countryCode, item.prefix);
    assert.deepEqual(configuration.channels.filter(c => c.provider === "paynora").map(c => c.id), item.operators);
    if (item.prefix === "+225") {
      assert(configuration.channels.filter(c => /wave/i.test(c.operatorName)).every(c => c.provider === "manual"));
    }
    assert.equal(await evaluate("document.querySelector('[data-state-panel=network]').hidden"), false);
    assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-network-list] [data-operator]')].map(n=>n.dataset.operator)"), item.operators);
    for (const operator of item.operators) {
      await evaluate(`document.querySelector('[data-operator="${operator}"]').click()`);
      assert.equal(await evaluate("document.querySelector('[data-state-panel=phone]').hidden"), false);
      await evaluate("document.querySelector('[data-action=back]').click()");
    }
    if (item.prefix === "+226") {
      assert.equal(await evaluate("document.querySelector('[data-manual-link]').hidden"), true);
    }
    await screenshot("paynora-automatic-" + item.name);
  }
  // Invalid URL amounts cannot become a draft.
  await evaluate("sessionStorage.removeItem('shineray-deposit-draft')");
  await navigate("/choisir-operateur?amount=299&channel=2");
  assert.equal(await evaluate("document.querySelector('[data-deposit-missing]').hidden"), false);
  console.log("PASS: BJ/BF/TG/CI/CM Paynora operators and country prefixes, CI Wave manual when configured; no payment initiated.");
};

/* Paynora country routing; no provider charge is submitted. */
const assert = require("node:assert/strict");
const { randomInt } = require("node:crypto");

module.exports = async ({ evaluate, waitFor, navigate, screenshot, trackUser }) => {
  const phone = "9" + String(randomInt(1000000, 9999999));
  const registration = await evaluate(`fetch('/api/auth/register',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({country_code:'+228',phone:${JSON.stringify(phone)},
      password:'togo-browser-test-password',referral_code:''})
  }).then(async r=>({status:r.status,body:await r.json()}))`);
  assert.equal(registration.status, 201, JSON.stringify(registration.body));
  trackUser(registration.body.user.id);

  await navigate("/recharger");
  await evaluate("document.querySelector('#amount').value='5000';document.querySelector('[data-payment-action]').click()");
  await waitFor("location.pathname==='/paynora-checkout' && document.querySelector('[data-network-list]')?.getAttribute('aria-busy')==='false'");
  const configuration = await evaluate("fetch('/api/payment-channels/me').then(r=>r.json())");
  assert.equal(configuration.countryCode, "+228");
  assert.deepEqual(configuration.channels.filter(channel => channel.provider === "paynora").map(channel => channel.id),
    ["moov_money", "togocel"]);
  assert.equal(configuration.channels.some(channel => channel.provider === "manual"), false);
  assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-network-list] [data-operator]')].map(node=>node.dataset.operator)"),
    ["moov_money", "togocel"]);
  await evaluate("document.querySelector('[data-operator=moov_money]').click()");
  assert.equal(await evaluate("document.querySelector('[data-state-panel=phone]').hidden"), false);
  await screenshot("togo-paynora-automatic");
  console.log("PASS: Togo opens Paynora with Moov and Togocel; no manual method or payment request is started.");
};

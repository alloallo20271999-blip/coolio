/* Every signed-in deposit screen must reflect that account's country and channels. */
const assert = require("node:assert/strict");
const { randomInt } = require("node:crypto");

module.exports = async ({ evaluate, navigate, waitFor, trackUser }) => {
  const quickAmounts = [3000, 6000, 12000, 30000, 50000, 100000];
  const cases = [
    { prefix: "+225", length: 10, name: "Côte d’Ivoire" },
    { prefix: "+226", length: 8, name: "Burkina Faso" },
    { prefix: "+227", length: 8, name: "Niger" },
    { prefix: "+228", length: 8, name: "Togo" },
    { prefix: "+229", length: 10, name: "Bénin" },
    { prefix: "+237", length: 9, name: "Cameroun" },
    { prefix: "+221", length: 9, name: "Sénégal" },
  ];

  for (const country of cases) {
    let phone;
    if (country.prefix === "+229") phone = `01${randomInt(10000000, 99999999)}`;
    else if (country.prefix === "+227" || country.prefix === "+228")
      phone = `9${randomInt(1000000, 9999999)}`;
    else phone = String(randomInt(10 ** (country.length - 1), 10 ** country.length));

    const registration = await evaluate(`fetch('/api/auth/register', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(${JSON.stringify({
        country_code: country.prefix,
        phone,
        password: "country-display-test-password",
      })})
    }).then(async response => ({status: response.status, body: await response.json()}))`);
    assert.equal(registration.status, 201, JSON.stringify(registration.body));
    trackUser(registration.body.user.id);

    await navigate("/recharger");
    await waitFor(`document.querySelector('[data-payment-country]')?.textContent.includes(${JSON.stringify(country.name)})`);
    const configuration = await evaluate("fetch('/api/payment-channels/me', {cache:'no-store'}).then(r=>r.json())");
    const displayed = await evaluate(`JSON.stringify([...document.querySelectorAll('[data-payment-method-name]')]
      .map(node => node.dataset.paymentMethodName))`);
    const expected = [...new Set(configuration.channels.map(channel => channel.operatorName).filter(Boolean))];
    assert.equal(configuration.countryCode, country.prefix);
    assert.equal(configuration.countryName, country.name);
    assert.deepEqual(JSON.parse(displayed), expected, `${country.name} methods must match the account API`);
    if (country.prefix !== "+229")
      assert.equal(await evaluate("document.querySelector('[data-payment-country]').textContent.includes('Bénin')"), false);
    const pending = configuration.pendingAutomaticPaymentId ||
      configuration.pendingSaspayPaymentId || configuration.pendingPaynoraPaymentId;
    assert.equal(await evaluate("document.querySelector('[data-payment-action]').disabled"),
      expected.length === 0 && !pending, `${country.name} button state must reflect available methods`);
    assert.deepEqual(
      await evaluate("[...document.querySelectorAll('[data-amount-choice]')].map(node => Number(node.dataset.amountChoice))"),
      quickAmounts,
      `${country.name} quick amounts must match the current deposit values`,
    );
    for (const amount of quickAmounts) {
      await evaluate(`document.querySelector('[data-amount-choice=\"${amount}\"]').click()`);
      assert.equal(await evaluate("Number(document.querySelector('#amount').value)"), amount);
      assert.equal(await evaluate(
        `document.querySelector('[data-amount-choice=\"${amount}\"]').getAttribute('aria-pressed')`,
      ), "true");
    }
  }

  console.log("PASS: all seven countries show their own account country and API-backed payment methods; no payment initiated.");
};

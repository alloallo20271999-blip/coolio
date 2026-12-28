const assert = require("node:assert/strict");

module.exports = async ({ evaluate, waitFor, navigate, screenshot }) => {
  await evaluate("fetch('/api/auth/logout',{method:'POST'})");

  for (const [path, field] of [
    ["/connexion", "#login-country"],
    ["/inscription", "#signup-country"],
  ]) {
    await navigate(path);
    await waitFor("document.querySelector('.country-trigger') && document.querySelector('[data-country-overlay]')");
    await evaluate(`document.querySelector(${JSON.stringify(field)}).click()`);
    await waitFor("document.querySelector('[data-country-overlay]').dataset.stage==='ready'");

    const { serverCodes, visibleCodes } = await evaluate(`(async () => ({
      serverCodes: (await fetch('/api/countries').then(response => response.json()))
        .countries.map(country => country.code),
      visibleCodes: [...document.querySelectorAll('.country-option')]
        .map(option => option.dataset.countryCode),
    }))()`);
    assert(serverCodes.includes("+227"), "The country API should remain unchanged.");
    assert(!visibleCodes.includes("+227"), `${path} must hide Niger in its picker.`);
    assert.equal(visibleCodes.length, serverCodes.length - 1);
    assert(visibleCodes.every(code => serverCodes.includes(code)));

    await evaluate(`(() => {
      const search = document.querySelector('[data-country-search]');
      search.value = 'Niger';
      search.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    assert.equal(await evaluate("[...document.querySelectorAll('.country-option')].filter(option=>!option.hidden).length"), 0);
    assert.equal(await evaluate("document.querySelector('[data-country-empty]').hidden"), false);

    await evaluate(`(() => {
      const search = document.querySelector('[data-country-search]');
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('[data-country-code="+228"]').click();
    })()`);
    assert.equal(await evaluate("document.querySelector('input[name=\"country\"]').value"), "+228");
    if (path === "/connexion") await screenshot("auth-country-picker-login");
    else await screenshot("auth-country-picker-signup");
  }
  console.log("PASS: Niger is hidden on sign-in and registration, search cannot reveal it, and the server country API still includes +227.");
};

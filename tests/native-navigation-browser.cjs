const assert = require("node:assert/strict");

module.exports = async ({ call, evaluate, waitFor, navigate, screenshot }) => {
  const noOverlay = `!document.querySelector(
    '#site-navigation-loading,link[href*="navigation-loading"],script[src*="navigation-loading"]'
  ) && !document.body.inert`;
  await call("Emulation.setDeviceMetricsOverride", {
    width: 390, height: 844, deviceScaleFactor: 1, mobile: true,
  });
  await navigate("/compte");
  assert.equal(await evaluate(noOverlay), true);
  await evaluate("document.querySelector('a[href=\"/financement\"]').click()");
  await waitFor("location.pathname==='/financement' && document.readyState==='complete'");
  assert.equal(await evaluate(noOverlay), true);
  assert.equal(await evaluate("document.documentElement.scrollWidth>innerWidth"), false);
  await screenshot("btl-native-navigation-finance");
  await evaluate("history.back()");
  await waitFor("location.pathname==='/compte' && document.readyState==='complete'");
  assert.equal(await evaluate(noOverlay), true);
  await evaluate("document.querySelector('a[href=\"/password\"]').click()");
  await waitFor("location.pathname==='/password' && document.readyState==='complete'");
  assert.equal(await evaluate(noOverlay), true);
  assert.equal(await evaluate("Boolean(document.querySelector('[data-password-change-form]'))"), true);
  console.log("PASS: normal links and browser back navigate directly; no global loading overlay, click interception, or inert page.");
};

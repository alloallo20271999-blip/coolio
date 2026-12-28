const assert = require("node:assert/strict");

module.exports = async ({call, evaluate, waitFor, navigate, screenshot}) => {
  await call("Emulation.setDeviceMetricsOverride", {width:390, height:844, deviceScaleFactor:1, mobile:true});
  await navigate("/compte");
  await evaluate("document.querySelector('a[href=\"/a-propos\"]').click()");
  await waitFor("location.pathname==='/a-propos' && document.readyState==='complete'");
  assert.equal(await evaluate(`Boolean(document.querySelector(
    '#site-navigation-loading,link[href*="navigation-loading"],script[src*="navigation-loading"]'
  ))`), false);
  assert.equal(await evaluate("document.body.inert"), false);
  assert.equal(await evaluate("document.querySelector('.btl-about-shell').getBoundingClientRect().height>0"), true);
  assert.equal(await evaluate("document.documentElement.scrollWidth>innerWidth"), false);
  await screenshot("btl-about-native-navigation");
  await evaluate("document.querySelector('.btl-info-header a[href=\"/compte\"]').click()");
  await waitFor("location.pathname==='/compte' && document.readyState==='complete'");
  assert.equal(await evaluate("document.body.inert"), false);
  console.log("PASS: account-to-About and browser-back navigation work without a page overlay.");
};

const assert = require("node:assert/strict");
const { randomInt } = require("node:crypto");

module.exports = async ({ call, evaluate, waitFor, navigate, screenshot, trackUser }) => {
  const phone = "9" + String(randomInt(1e7)).padStart(7, "0");
  const registration = await evaluate(`fetch('/api/auth/register', {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({country_code:'+228', phone:${JSON.stringify(phone)},
      password:'bottom-navigation-review', referral_code:''})
  }).then(async r => ({status:r.status, body:await r.json()}))`);
  assert.equal(registration.status, 201);
  trackUser(registration.body.user.id);
  const primaryPages = ["/accueil", "/projet", "/equipe", "/compte"];
  const routes = [...primaryPages, "/historique-recharges", "/historique-retraits",
    "/service-client", "/recharger", "/retrait", "/missions"];
  for (const width of [390, 1280]) {
    await call("Emulation.setDeviceMetricsOverride", {
      width, height:844, deviceScaleFactor:1, mobile:width < 700,
    });
    for (const route of routes) {
      await navigate(route);
      await waitFor(`document.querySelector('header')`);
      const state = await evaluate(`(() => {
        const nav = document.querySelector('.bottom-navigation,.owned-bottom-nav,.team-bottom-nav,.narke-suite-bottom');
        const bell = document.querySelector('[data-notification-open],[data-suite-bell],[aria-label="Notifications"]');
        const home = document.querySelector('.home-header');
        const actions = home?.querySelector('.header-actions').getBoundingClientRect();
        return {
          menus: document.querySelectorAll('[data-menu-toggle],[data-suite-menu-button],.home-menu,.narke-suite-menu').length,
          sharedHeader: !!document.querySelector('.home-header,.narke-suite-header'),
          links: nav ? [...nav.querySelectorAll('a')].map(a => a.getAttribute('href')) : [],
          bellVisible: !!bell && bell.getBoundingClientRect().width > 0,
          homeControlsContained: !home || (actions.top >= home.getBoundingClientRect().top && actions.top < home.getBoundingClientRect().bottom),
        };
      })()`);
      assert.equal(state.menus, 0, `${route}: top menu must be removed`);
      assert(state.homeControlsContained, `${route}: header controls must remain in their original row`);
      if (state.sharedHeader) assert(state.bellVisible, `${route}: notification control must remain`);
      if (primaryPages.includes(route) || route.startsWith("/historique-")) {
        assert.deepEqual(state.links, primaryPages, `${route}: current bottom links must remain`);
      }
      if (width === 390 && ["/accueil", "/equipe"].includes(route)) {
        if (route === "/accueil") {
          await waitFor("document.querySelector('.platform-notification-dialog[open]')");
          await evaluate("document.querySelector('.platform-notification-dialog[open] [data-notification-close]').click()");
        }
        await screenshot(`bottom-only-${route.slice(1)}`);
      }
    }
  }
  await navigate("/accueil");
  await evaluate("document.querySelector('.platform-notification-dialog[open] [data-notification-close]')?.click()");
  await evaluate("document.querySelector('.bottom-navigation a[href=\"/compte\"]').click()");
  await waitFor("location.pathname === '/compte' && !!document.querySelector('.narke-suite-header')");
  console.log("PASS: top menu removed from ten member routes, bottom links unchanged and account navigation functional on mobile and desktop.");
};

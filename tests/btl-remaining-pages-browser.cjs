const assert = require("node:assert/strict");

module.exports = async ({call, evaluate, waitFor, navigate, screenshot}) => {
  const setWidth = width => call("Emulation.setDeviceMetricsOverride", {
    width, height: 820, deviceScaleFactor: 1, mobile: width < 700,
  });
  const settle = async () => {
    await evaluate("document.fonts.ready");
    await evaluate("new Promise(resolve=>setTimeout(resolve,150))");
  };
  const inspectPage = async route => {
    const state = await evaluate(`(() => {
      const header=document.querySelector('.btl-cyan-head');
      const field=document.querySelector('input[name="holder_name"],input[name="current_password"]');
      return {
        path:location.pathname,
        overflow:document.documentElement.scrollWidth>innerWidth+1,
        overlay:Boolean(document.querySelector('#site-navigation-loading,link[href*="navigation-loading"],script[src*="navigation-loading"]')),
        inert:document.body.inert,
        headerColor:header?getComputedStyle(header).backgroundColor:null,
        bodyColor:getComputedStyle(document.body).backgroundColor,
        font:getComputedStyle(document.body).fontFamily,
        fieldBorder:getComputedStyle(field||document.createElement('input')).border,
        fieldBackground:getComputedStyle(field||document.createElement('input')).backgroundColor,
      };
    })()`);
    assert.equal(state.path, route);
    assert.equal(state.overflow, false, `${route} horizontal overflow`);
    assert.equal(state.overlay, false, `${route} includes a removed transition overlay`);
    assert.equal(state.inert, false, `${route} leaves the page interactive`);
    if (route === "/password" || route === "/ajouter-compte-retrait") {
      assert.equal(state.fieldBorder, "0px none rgb(51, 57, 62)", `${route} should use the supplied underline-only fields`);
    }
    assert.match(state.font, /BTLMontserrat/);
    if (headerRoutes.has(route)) assert.equal(state.headerColor, "rgb(104, 203, 251)");
    if (backgroundRoutes.has(route)) assert.equal(state.bodyColor, "rgb(243, 244, 246)");
    return state;
  };
  const headerRoutes = new Set([
    "/historique-recharges", "/historique-retraits", "/gestion-compte-bancaire",
    "/ajouter-compte-retrait", "/password", "/checkin",
  ]);
  const backgroundRoutes = new Set([
    "/historique-recharges", "/historique-retraits", "/gestion-compte-bancaire",
    "/ajouter-compte-retrait", "/password", "/tasks", "/missions-vip", "/checkin",
  ]);
  const routes = [
    "/historique-recharges", "/historique-retraits", "/tasks", "/missions-vip", "/checkin",
    "/password", "/gestion-compte-bancaire", "/ajouter-compte-retrait",
  ];

  await call("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => {
      const nativeFetch=window.fetch.bind(window);
      window.fetch=(input,init) => {
        const url=new URL(typeof input==="string"?input:input.url,location.href);
        if(url.pathname==="/api/activity"&&url.searchParams.get("kind")==="withdrawal"){
          return Promise.resolve(new Response(JSON.stringify({
            activities:[{
              id:"visual-test-withdrawal",reference:"SAMPLE-WITHDRAWAL-REFERENCE",
              amount_fcfa:1500,net_amount_fcfa:1200,status:"pending",
              created_at:"2026-12-04T09:46:36.000Z"
            }],has_more:false
          }),{status:200,headers:{"Content-Type":"application/json"}}));
        }
        return nativeFetch(input,init);
      };
    })();`,
  });

  for (const width of [390, 412, 1280]) {
    await setWidth(width);
    for (const route of routes) {
      await navigate(route);
      await settle();
      await inspectPage(route);
      if (route.startsWith("/historique-"))
        await waitFor("document.querySelector('[data-activity-list]')?.getAttribute('aria-busy')==='false'");
      if (route === "/historique-retraits") {
        assert.equal(await evaluate("document.querySelectorAll('.btl-history-record').length"), 1);
        assert.equal(await evaluate("document.querySelector('.btl-history-record').innerText.includes('Net prévu')"), true);
        assert.equal(await evaluate("document.querySelector('[data-activity-list]').innerText.includes('Plus de données')"), true);
        assert.equal(await evaluate("document.querySelector('.btl-history-record').innerText.includes('SAMPLE-WITHDRAWAL-REFERENCE')"), false);
      }
      if (route === "/tasks" || route === "/missions-vip")
        await waitFor("document.querySelector('[data-mission-list]')?.getAttribute('aria-busy')==='false'");
      if (route === "/checkin") {
        await waitFor("document.querySelectorAll('.checkin-shell img').length===2 && [...document.querySelectorAll('.checkin-shell img')].every(image=>image.complete && image.naturalWidth>0)");
        assert.equal(await evaluate("document.querySelector('.checkin-hero').naturalWidth"), 1536);
        assert.equal(await evaluate("document.querySelector('.checkin-device').naturalWidth"), 1536);
        assert.equal(await evaluate("document.querySelector('.checkin-hero').getAttribute('src')"), "/pages/assets/sct-scooter-12.webp");
        assert.equal(await evaluate("document.querySelector('.checkin-device').getAttribute('src')"), "/pages/assets/sct-scooter-01.webp");
        assert.equal(await evaluate("getComputedStyle(document.querySelector('.checkin-hero')).filter"), "none");
        assert.equal(await evaluate("getComputedStyle(document.querySelector('.checkin-device')).filter"), "none");
        assert.equal(await evaluate("document.querySelector('[data-checkin]').textContent.trim()"), "Pointer");
        assert.equal(await evaluate("document.querySelector('[data-checkin-status]').textContent.toLowerCase().includes('aucun bonus ne sera crédité')"), true);
      }
      if (width === 412) await screenshot(`btl-remaining-${route.slice(1)}`);
    }
  }

  await setWidth(320);
  await navigate("/checkin");
  await settle();
  assert.equal((await inspectPage("/checkin")).overflow, false);
  assert.equal(await evaluate("document.querySelector('.checkin-reward-card').getBoundingClientRect().width<=innerWidth"), true);

  await setWidth(412);
  await navigate("/tasks");
  await waitFor("document.querySelectorAll('.mission-card').length===3");
  assert.equal(await evaluate("document.querySelector('.mission-title').textContent"), "Tâche 1");
  await navigate("/historique-retraits");
  await waitFor("document.querySelector('[data-activity-list]')?.getAttribute('aria-busy')==='false'");
  assert.equal(await evaluate("document.querySelector('.btl-history-head h1').innerText.replace(/\\s+/g,' ')"), "Historique des retraits");
  await navigate("/ajouter-compte-retrait");
  await evaluate("document.querySelector('[data-wallet-network-open]').click()");
  await waitFor("document.querySelector('[data-wallet-network-picker][open]')");
  assert.equal(await evaluate("document.querySelectorAll('[data-wallet-network-options] button').length"), 6);
  await screenshot("btl-network-picker-bottom-sheet");
  await evaluate("document.querySelector('[data-wallet-network-options] button').click()");
  assert.equal(await evaluate("document.querySelector('[name=provider]').value"), "TOGOCEL");
  assert.equal(await evaluate("document.querySelector('[data-wallet-provider-label]').textContent"), "T-Money (Togocom)");
  await navigate("/compte");
  assert.equal(await evaluate("document.querySelector('a[href=\"/checkin\"]').textContent.trim()"), "Pointage");
  await evaluate("document.querySelector('a[href=\"/checkin\"]').click()");
  await waitFor("location.pathname==='/checkin'");
  assert.equal(await evaluate("Boolean(document.querySelector('.checkin-shell'))"), true);
  await navigate("/accueil");
  assert.equal(await evaluate("document.querySelector('a[href=\"/checkin\"]').textContent.trim()"), "Pointage");
  await evaluate("document.querySelector('a[href=\"/checkin\"]').click()");
  await waitFor("location.pathname==='/checkin'");
  assert.equal(await evaluate("Boolean(document.querySelector('.checkin-shell'))"), true);
  await evaluate("document.querySelector('[data-checkin]').click()");
  assert.equal(await evaluate("document.querySelector('[data-checkin-status]').textContent"), "Le pointage est désactivé. Aucun bonus n’a été crédité.");
  await navigate("/compte");
  await evaluate("document.querySelector('a[href=\"/password\"]').click()");
  await waitFor("location.pathname==='/password'");
  await evaluate(`(() => {
    const form=document.querySelector('[data-password-change-form]');
    form.elements.current_password.value='temporary-current';
    form.elements.new_password.value='temporary-new-password';
    form.elements.confirmation.value='temporary-new-password';
    form.requestSubmit();
  })()`);
  assert((await evaluate("document.querySelector('[data-password-status]').textContent")).includes("Aucun changement"));
  assert.equal(await evaluate("[...document.querySelectorAll('[data-password-change-form] input')].every(input=>!input.value)"), true);
  assert.equal(await inspectPage("/password").then(state=>state.overlay), false);
  console.log("PASS: BTL screens at four widths, distinct check-in route, crisp source images, real task/history data paths, network sheet, password policy, and native navigation.");
};

/* Authenticated presentation checks. Run with --saspay --btl-suite: the isolated
   fixture mocks ALL provider transport; no real payment is initiated. */
const assert = require("node:assert/strict");
const { randomInt } = require("node:crypto");

module.exports = async ({ call, evaluate, waitFor, navigate, screenshot, trackUser }) => {
  const view = width => call("Emulation.setDeviceMetricsOverride", {
    width, height: width === 412 ? 744 : 870,
    deviceScaleFactor: width === 412 ? 1.75 : 1, mobile: width < 700,
  });
  const settle = async () => {
    await evaluate("document.fonts.ready");
    await waitFor("[...document.images].every(image=>image.complete)");
    await evaluate("new Promise(resolve=>setTimeout(resolve,200))");
  };
  const inspect = async (route, width) => {
    const result = await evaluate(`(() => {
      const visible = element => {
        const box=element.getBoundingClientRect(),style=getComputedStyle(element);
        return box.width>0&&box.height>0&&style.visibility!=='hidden'&&style.display!=='none';
      };
      return {
        overflow: document.documentElement.scrollWidth>innerWidth+1,
        navigationOverlay: Boolean(document.querySelector('#site-navigation-loading,link[href*="navigation-loading"],script[src*="navigation-loading"]')),
        font: getComputedStyle(document.body).fontFamily,
        broken: [...document.images].filter(visible).filter(image=>!image.naturalWidth).map(image=>image.getAttribute('src')),
        legacy: /\\b(?:BTL|E[- ]BIKE|NARKE|IVECO|SHINERAY)\\b/i.test(document.body.innerText+' '+document.title),
        smallInputs: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(visible).filter(input=>parseFloat(getComputedStyle(input).fontSize)<16).map(input=>input.name||input.id),
        nav: [...document.querySelectorAll('.btl-bottom-nav>a')].map(link=>new URL(link.href).pathname),
        prices: [...document.querySelectorAll('.product-card[data-price]')].map(card=>{
          const price=card.querySelector('.product-footer b');
          return {expected:Number(card.dataset.price),actual:Number(price?.textContent.replace(/\\D/g,'')),
            visible: Boolean(price&&visible(price)&&parseFloat(getComputedStyle(price).fontSize)>=20)};
        }),
        homeProducts: document.querySelectorAll('.btl-home-products,.btl-home-content .product-card,.btl-home-content .purchase-dialog').length,
        homeCatalogRequests: performance.getEntriesByType('resource').some(resource=>resource.name.includes('/api/products/catalog')),
        geometry: Object.fromEntries([
          '.btl-home-hero','.btl-quick-actions','.btl-ticker','.btl-balance-tile','.btl-promo','.btl-catalog-summary','.product-card','.vehicle-image','.metrics','.product-footer button',
          '.team-page-heading','.btl-team-machine','.team-metrics','.team-invite',
          '.account-workbench-heading','.account-profile-card','.account-profile-top','.account-level-badge','.account-profile-balance','.account-avatar',
          '.btl-cyan-head','.btl-rule-card','.btl-activity-tabs','.btl-wallet-list','.btl-wallet-add','.btl-support-head','.btl-support-link',
        ].map(selector=>{
          const node=document.querySelector(selector),rect=node?.getBoundingClientRect();
          return [selector,rect?{x:Math.round(rect.x),y:Math.round(rect.y),width:Math.round(rect.width),height:Math.round(rect.height)}:null];
        })),
      };
    })()`);
    console.log(route, width, JSON.stringify(result));
    await screenshot(`btl-${route.replaceAll("/", "").split("?")[0] || "login"}-${width}`);
    assert(!result.overflow, `${route} horizontal overflow at ${width}`);
    assert(!result.navigationOverlay, `${route} must not load the removed navigation overlay`);
    assert.deepEqual(result.broken, [], `${route} broken images`);
    assert(!result.legacy, `${route} legacy brand`);
    assert.match(result.font, /BTL(?:Montserrat|Auth)|Montserrat/);
    assert.deepEqual(result.smallInputs, [], `${route} undersized controls`);
    for (const price of result.prices) {
      assert(price.visible, `${route} hidden catalog price`);
      assert.equal(price.actual, price.expected, `${route} displayed price differs from real catalog`);
    }
    if(route==='/accueil'){
      assert.equal(result.homeProducts,0,'Homepage must not include a product catalog section or purchase dialog');
      assert.equal(result.homeCatalogRequests,false,'Homepage must not request catalog data');
      if(width===412)
        assert.equal(await evaluate("document.querySelector('[data-btl-balance]')?.textContent"),"FCFA 1,500");
      if(width===412){
        assert.equal(result.geometry['.btl-home-hero'].height,256);
        assert.equal(result.geometry['.btl-quick-actions'].height,94);
        assert.equal(result.geometry['.btl-ticker'].height,30);
        assert.equal(result.geometry['.btl-balance-tile'].height,110);
      }
    }
    if(width===412&&route==='/equipe'){
      assert.equal(result.geometry['.team-page-heading'].height,126);
      assert.equal(result.geometry['.btl-team-machine'].height,196);
      assert.equal(result.geometry['.team-metrics'].height,124);
      assert.equal(result.geometry['.team-invite'].height,166);
      assert.equal(await evaluate("document.querySelector('.team-members-inline')?.hidden"),true);
    }
    if(width===412&&route==='/compte'){
      assert.equal(result.geometry['.account-profile-card'].height,221);
      assert.equal(result.geometry['.account-avatar'].height,80);
      assert.equal(await evaluate("document.querySelector('[data-demo-balance]')?.textContent"),"1,500");
    }
    if(width===412&&route==='/produits'){
      assert.equal(result.geometry['.btl-catalog-summary'].height,103);
      assert.equal(result.geometry['.product-card'].height,246);
      assert.equal(result.geometry['.vehicle-image'].height,110);
      assert.equal(result.geometry['.metrics'].height,88);
      assert.equal(result.geometry['.product-footer button'].width,187);
      assert.equal(await evaluate("getComputedStyle(document.querySelector('.metrics strong')).backgroundColor"),"rgb(197, 240, 255)");
      assert.equal(await evaluate("document.querySelector('.product-footer b')?.textContent"),"FCFA 4,000");
    }
    if (["/accueil", "/produits", "/projet", "/equipe", "/compte"].includes(route))
      assert.deepEqual(result.nav, ["/accueil", "/produits", "/projet", "/equipe", "/compte"]);
  };
  for (const width of [390, 412, 1280]) {
    await view(width);
    for (const route of ["/connexion", "/inscription"]) {
      await navigate(route);
      await settle();
      await inspect(route, width);
    }
  }
  await view(461);
  await navigate("/inscription");
  await evaluate("document.querySelector('.country-trigger').click()");
  await waitFor("!document.querySelector('[data-country-overlay]').hidden");
  await waitFor("document.querySelector('[data-country-overlay]').dataset.stage==='ready'", 15000);
  await screenshot("btl-country-dialog-461");
  assert(await evaluate("document.querySelector('.country-sheet').innerText.includes('Bénin')"));
  await call("Input.dispatchKeyEvent", {type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await call("Input.dispatchKeyEvent", {type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  const phone = "9" + String(randomInt(1e7)).padStart(7, "0");
  const password = "btl-isolated-browser-password";
  const registered = await evaluate(`fetch('/api/auth/register',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({country_code:'+228',phone:${JSON.stringify(phone)},
      password:${JSON.stringify(password)},referral_code:''})
  }).then(async response=>({status:response.status,body:await response.json()}))`);
  assert.equal(registered.status, 201, JSON.stringify(registered.body));
  trackUser(registered.body.user.id);
  await evaluate("fetch('/api/auth/logout',{method:'POST'})");
  await navigate("/connexion");
  await evaluate(`(() => {
    const form=document.querySelector('[data-auth-form]');
    form.elements.country.value='+228';
    form.elements.phone.value=${JSON.stringify(phone)};
    form.elements.password.value=${JSON.stringify(password)};
    form.requestSubmit();
  })()`);
  await waitFor("location.pathname==='/accueil'", 18000);
  await settle();
  await waitFor("Boolean(document.querySelector('dialog[open]'))", 15000);
  await screenshot("btl-home-announcement-461");
  await evaluate("document.querySelector('dialog[open] [data-notification-close]')?.click()");
  await waitFor("!document.querySelector('dialog[open]')");
  const routes = ["/accueil", "/produits", "/projet", "/equipe", "/compte",
    "/recharger", "/retrait", "/a-propos", "/mon-equipe", "/missions", "/tasks", "/missions-vip", "/password",
    "/financement", "/historique-recharges", "/historique-retraits", "/gestion-compte-bancaire",
    "/ajouter-compte-retrait", "/notifications", "/regles", "/service-client",
    "/choisir-operateur?amount=2000&channel=2", "/confirmation-depot"];
  for (const width of [412, 390, 1280]) {
    await view(width);
    for (const route of routes) {
      await navigate(route);
      await settle();
      if (route === "/accueil")
        await evaluate("document.querySelector('dialog[open] [data-notification-close]')?.click()");
      await inspect(route.split("?")[0], width);
      if (width === 412 && ["/equipe", "/compte", "/a-propos"].includes(route)) {
        await evaluate("window.scrollTo(0,document.documentElement.scrollHeight)");
        await screenshot(`btl-${route.slice(1)}-lower-412`);
      }
    }
  }
  await view(412);
  await navigate("/ajouter-compte-retrait");
  await settle();
  await evaluate("document.querySelector('[data-wallet-network-open]').click()");
  await waitFor("document.querySelector('[data-wallet-network-picker][open]')");
  assert.equal(await evaluate("document.querySelectorAll('[data-wallet-network-options] button').length"), 6);
  await screenshot("btl-wallet-network-picker-412");
  await evaluate("document.querySelector('[data-wallet-network-options] button').click()");
  assert.equal(await evaluate("document.querySelector('[name=provider]').value"), "TOGOCEL");
  assert.equal(await evaluate("document.querySelector('[data-wallet-provider-label]').textContent"), "T-Money (Togocom)");
  await view(390);
  await navigate("/recharger");
  assert.equal(await evaluate("document.querySelector('#amount').min"), "2000");
  await evaluate("document.querySelector('[data-amount-choice=\"2000\"]').click()");
  assert.equal(await evaluate("document.querySelector('#amount').value"), "2000");
  await evaluate("document.querySelector('[data-payment-action]').click()");
  await waitFor("location.pathname==='/choisir-operateur'");
  await settle();
  assert(!await evaluate("Boolean(document.querySelector('input[name=email],input[name=first_name],input[name=last_name]'))"));
  await navigate("/compte");
  await settle();
  const realBalance = await evaluate("fetch('/api/me').then(response=>response.json()).then(account=>account.balance_fcfa)");
  assert.equal(await evaluate("Number(document.querySelector('[data-demo-balance]').textContent.replace(/\\D/g,''))"), realBalance);
  await evaluate("document.querySelector('.gift-code-toggle').click()");
  assert(await evaluate("!document.querySelector('#gift-code-panel').hidden"));
  await screenshot("btl-account-gift-open-390");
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
  await screenshot("btl-password-change-not-enabled-390");
  await navigate("/compte");
  await evaluate("document.querySelector('[data-logout]').click()");
  await waitFor("location.pathname==='/connexion'");
  console.log("PASS: BTL auth/country dialog, real login, announcement, five-item navigation, 21 signed-in routes at three widths and 2000-FCFA deposit handoff; provider mocked.");
};

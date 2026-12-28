const assert = require("node:assert/strict");

module.exports = async ({ call, evaluate, waitFor, navigate, screenshot, paused }) => {
  const configPath = "/api/country-picker/config";
  const countriesPath = "/api/countries";
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  async function intercepted(path) {
    for (let attempt = 0; attempt < 200; attempt++) {
      if (paused.has(path)) return paused.get(path);
      await sleep(30);
    }
    throw new Error(`Request not started: ${path}`);
  }
  async function respond(path, status, data) {
    const requestId = await intercepted(path);
    paused.delete(path);
    await call("Fetch.fulfillRequest", {
      requestId, responseCode:status,
      responseHeaders:[{ name:"Content-Type", value:"application/json" }],
      body:Buffer.from(JSON.stringify(data)).toString("base64"),
    });
  }
  const live = await evaluate(`Promise.all([
    fetch('${configPath}').then(r => r.json()),
    fetch('${countriesPath}').then(r => r.json())
  ])`);
  assert(live[1].countries.length >= 5);
  await call("Fetch.enable", { patterns:[
    { urlPattern:"*api/country-picker/config*", requestStage:"Request" },
    { urlPattern:"*api/countries*", requestStage:"Request" },
    { urlPattern:"*api/auth/login*", requestStage:"Request" },
  ] });
  await call("Emulation.setEmulatedMedia", { features:[{name:"prefers-reduced-motion",value:"reduce"}] });
  const scenarios = [
    ["/connexion",390,705], ["/connexion",320,568],
    ["/connexion",414,896], ["/connexion",1280,800],
    ["/inscription",390,705],
  ];
  async function check(stage, width, height) {
    await waitFor(`document.querySelector('[data-country-overlay]').dataset.stage === '${stage}'`);
    const ratio = stage === "spinner" ? .5 : stage === "dots" ? .52 : .56;
    await waitFor(`Math.abs(document.querySelector('.country-sheet').getBoundingClientRect().height-${height*ratio}) < 2`);
    await evaluate("document.fonts.ready");
    await evaluate("Promise.all([...document.querySelectorAll('.country-sheet img')].map(image=>image.decode().catch(()=>null)))");
    const geometry = await evaluate(`(() => {
      const sheet=document.querySelector('.country-sheet').getBoundingClientRect();
      const panel=document.querySelector('.country-sheet');
      const visible=e=>!!e.getClientRects().length && getComputedStyle(e).visibility!=='hidden';
      const controls=[...panel.querySelectorAll('input,button')].filter(visible);
      return {top:sheet.top,height:sheet.height,width:sheet.width,bottom:sheet.bottom,
        overflow:document.documentElement.scrollWidth>innerWidth,
        broken:[...panel.querySelectorAll('img')].filter(visible).filter(e=>e.complete&&!e.naturalWidth).map(e=>e.src),
        clipped:controls.filter(e=>{const r=e.getBoundingClientRect();return r.left<sheet.left-1||r.right>sheet.right+1}).length};
    })()`);
    assert(!geometry.overflow, JSON.stringify({stage,width,geometry}));
    assert.deepEqual(geometry.broken, []);
    assert.equal(geometry.clipped, 0);
    assert(geometry.width <= Math.min(width, 510) && geometry.width > Math.min(width, 320)-2);
    assert(Math.abs(geometry.bottom-height)<2, JSON.stringify({stage,width,geometry}));
    if (stage === "spinner") {
      assert(Math.abs(geometry.height-height*.5)<3, JSON.stringify(geometry));
      assert(await evaluate("document.querySelector('.country-sheet').textContent.includes('Chargement en cours')"));
    }
    console.log("Verified",stage,width,height,JSON.stringify(geometry));
    if (width === 390 && height === 705 && await evaluate("location.pathname==='/connexion'")) {
      await screenshot(`auth-reference-${stage}`);
    }
    return geometry;
  }
  for (const [route,width,height] of scenarios) {
    await call("Emulation.setDeviceMetricsOverride", { width,height,deviceScaleFactor:1,mobile:width<700 });
    await navigate(route);
    const selectedCode = await evaluate("document.querySelector('[name=country]').value");
    await evaluate("document.querySelector('.country-trigger').click()");
    await intercepted(configPath);
    const first = await check("spinner",width,height);
    await respond(configPath,200,live[0]);
    await intercepted(countriesPath);
    const second = await check("dots",width,height);
    assert(second.height >= first.height);
    await respond(countriesPath,200,live[1]);
    const third = await check("ready",width,height);
    assert(third.height >= second.height);
    assert.equal(await evaluate("document.querySelectorAll('.country-option').length"),live[1].countries.length);
    assert.equal(await evaluate("document.querySelector('.country-option[aria-pressed=\"true\"]').dataset.countryCode"),selectedCode);
    if (route === "/connexion") assert.equal(selectedCode,"+229");
    assert.equal(await evaluate("document.querySelectorAll('.country-option svg').length >= document.querySelectorAll('.country-option').length"),true);
    const searchStyle = await evaluate(`(() => {const s=getComputedStyle(document.querySelector('.country-sheet input[type="search"]'));return {border:s.borderWidth,outline:s.outlineWidth,appearance:s.appearance}})()`);
    assert.equal(searchStyle.border,"0px",JSON.stringify(searchStyle));
    assert.equal(searchStyle.appearance,"none",JSON.stringify(searchStyle));
    await evaluate(`(() => {const input=document.querySelector('.country-sheet input[type="search"]');input.value='cote';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    assert.deepEqual(await evaluate("[...document.querySelectorAll('.country-option')].filter(e=>!e.hidden).map(e=>e.dataset.countryCode)"),["+225"]);
    await evaluate("document.querySelector('[data-country-code=\"+225\"]').click()");
    assert.equal(await evaluate("document.querySelector('[name=country]').value"),"+225");
    assert.equal(await evaluate("document.querySelector('[data-country-overlay]').hidden"),true);
    assert.equal(await evaluate("document.activeElement === document.querySelector('.country-trigger')"),true);
  }
  await call("Emulation.setDeviceMetricsOverride",{width:1280,height:800,deviceScaleFactor:1,mobile:false});
  await navigate("/connexion");
  await evaluate("document.querySelector('.country-trigger').click()");
  await respond(configPath,503,{error:"Test network error"});
  await check("error",1280,800);
  assert(await evaluate("!!document.querySelector('[data-country-message]').textContent.trim()"));
  await evaluate("document.querySelector('[data-country-retry]').click()");
  await respond(configPath,200,live[0]);
  await respond(countriesPath,200,live[1]);
  await waitFor("document.querySelector('[data-country-overlay]').dataset.stage==='ready'");
  await call("Emulation.setDeviceMetricsOverride",{width:390,height:430,deviceScaleFactor:1,mobile:true});
  await check("ready",390,430);
  await evaluate(`(() => {const input=document.querySelector('.country-sheet input[type="search"]');input.value='zzzz';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();})()`);
  assert.equal(await evaluate("[...document.querySelectorAll('.country-option')].filter(e=>!e.hidden).length"),0);
  await call("Input.dispatchKeyEvent",{type:"keyDown",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
  assert(await evaluate("document.querySelector('.country-sheet').contains(document.activeElement)"));
  await call("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  assert.equal(await evaluate("document.querySelector('[data-country-overlay]').hidden"),true);
  await evaluate("document.querySelector('.country-trigger').click()");
  await intercepted(configPath);
  await call("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  assert.equal(await evaluate("document.querySelector('.auth-page').inert"),false);
  assert.equal(await evaluate("document.querySelector('[data-country-overlay]').hidden"),true);
  await call("Fetch.disable");
  paused.clear();
  await call("Fetch.enable",{patterns:[{urlPattern:"*api/auth/login*",requestStage:"Request"}]});

  await call("Emulation.setDeviceMetricsOverride",{width:390,height:705,deviceScaleFactor:1,mobile:true});
  await evaluate(`(() => {const f=document.querySelector('[data-auth-form]');f.elements.phone.value='97000000';f.elements.password.value='invalid-test-password';f.requestSubmit();})()`);
  await intercepted("/api/auth/login");
  await waitFor("document.querySelector('[data-auth-form]').getAttribute('aria-busy')==='true'");
  assert.equal(await evaluate("document.querySelector('.auth-submit-loading')"), null);
  await screenshot("auth-reference-submit");
  await respond("/api/auth/login",400,{error:"Test : identifiants refusés"});
  await waitFor("document.querySelector('.demo-notice').textContent.includes('identifiants refusés')");
  assert(await evaluate("document.querySelector('.demo-notice').textContent.includes('identifiants refusés')"));
  assert.equal(await evaluate("document.querySelector('[data-auth-form]').inert"),false);
  await call("Fetch.disable");
  console.log("PASS: all three reference states, real server-backed countries, search, selection, flags, empty results, keyboard, retry and auth errors.");
};

const assert = require("node:assert/strict");
const { randomInt } = require("node:crypto");
const fs = require("node:fs");

module.exports = async ({call, evaluate, waitFor, navigate, screenshot, trackUser, paused, base}) => {
  const phone = "9" + String(randomInt(1e7)).padStart(7, "0");
  const result = await evaluate(`fetch('/api/auth/register',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({country_code:'+228',phone:${JSON.stringify(phone)},
      password:'member-pages-review-test',referral_code:''})
  }).then(async r=>({status:r.status,body:await r.json()}))`);
  assert.equal(result.status,201,JSON.stringify(result.body));
  trackUser(result.body.user.id);
  const routes = ["/historique-recharges","/historique-retraits","/service-client","/a-propos","/retrait"];
  for (const width of [390,320,1280]) {
    await call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:width<700});
    for (const route of routes) {
      await navigate(route);
      await evaluate("document.fonts.ready");
      await waitFor("[...document.images].every(i=>i.complete)");
      if(route.startsWith("/historique")) await waitFor("document.querySelector('[data-activity-list]').getAttribute('aria-busy')==='false'");
      const geometry = await evaluate(`(() => {
        const visible=e=>e.getBoundingClientRect().width&&e.getBoundingClientRect().height;
        return {overflow:document.documentElement.scrollWidth>innerWidth,
          images:[...document.images].filter(visible).filter(e=>!e.naturalWidth).map(e=>e.src),
          h1:[...document.querySelectorAll('h1')].map(e=>({text:e.textContent,size:getComputedStyle(e).fontSize})),
          headers:[...document.querySelectorAll('header')].filter(visible).map(e=>({name:e.className,height:e.getBoundingClientRect().height})),
          clipped:[...document.querySelectorAll('a,button,h1,h2')].filter(visible).filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth+1}).map(e=>e.textContent.trim().slice(0,60)),
          hugeIcons:[...document.querySelectorAll('.narke-suite-bottom svg,.narke-headset-icon,.narke-suite-header svg')].filter(visible).filter(e=>e.getBoundingClientRect().height>40||e.getBoundingClientRect().width>40).length,
          text:document.body.innerText.slice(0,450)};
      })()`);
      console.log(route,width,JSON.stringify(geometry));
      const metrics=await call("Page.getLayoutMetrics");
      const capture=await call("Page.captureScreenshot",{format:"png",captureBeyondViewport:true,
        clip:{x:0,y:0,width,height:Math.min(metrics.cssContentSize.height,6000),scale:1}});
      fs.writeFileSync(`/tmp/member-review-${route.slice(1)}-${width}.png`,Buffer.from(capture.data,"base64"));
      assert(!geometry.overflow,`${route} overflow at ${width}`);
      assert.deepEqual(geometry.images,[],`${route} broken images`);
      assert.deepEqual(geometry.clipped,[],`${route} clipped controls`);
      assert.equal(geometry.hugeIcons,0,`${route} oversized icons`);
      if (route === "/service-client") {
        assert(await evaluate(`(() => {
          const banner=document.querySelector('.service-banner').getBoundingClientRect();
          const copy=document.querySelector('.narke-service-copy').getBoundingClientRect();
          return copy.top>=banner.top && copy.bottom<=banner.bottom && getComputedStyle(document.querySelector('.narke-service-copy h2')).color==='rgb(255, 255, 255)';
        })()`),"Support hero copy must be contained and legible over its image");
      }
    }
  }
  await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  for (const route of routes.slice(0,4)) {
    await navigate("/compte");
    await evaluate(`document.querySelector('a[href="${route}"]').click()`);
    await waitFor(`location.pathname===${JSON.stringify(route)} && document.readyState==='complete'`);
    await waitFor("!document.querySelector('.navigation-loader:not([hidden])')");
  }
  await navigate("/a-propos");
  await evaluate("document.querySelector('.info-jumpbar a[href=\"#support\"]').click()");
  await waitFor("location.hash==='#support'");
  await evaluate("document.querySelector('.info-cta').click()");
  await waitFor("location.pathname==='/service-client' && document.readyState==='complete'");
  assert(await evaluate("[...document.querySelectorAll('.reference-contact')].every(a=>a.target==='_blank'&&a.rel.includes('noopener')&&new URL(a.href).protocol==='https:')"));

  await call("Fetch.enable",{patterns:[
    {urlPattern:base+"/api/activity?*",requestStage:"Request"},
    {urlPattern:base+"/api/sonarapay/payments",requestStage:"Request"},
  ]});
  const reply = async (path, status, body) => {
    for(let i=0;i<100&&!paused.has(path);i++) await new Promise(r=>setTimeout(r,50));
    assert(paused.has(path),`No intercepted request for ${path}`);
    const id=paused.get(path); paused.delete(path);
    await call("Fetch.fulfillRequest",{requestId:id,responseCode:status,
      responseHeaders:[{name:"Content-Type",value:"application/json"}],
      body:Buffer.from(JSON.stringify(body)).toString("base64")});
  };
  const ready = () => waitFor("document.querySelector('[data-activity-list]').getAttribute('aria-busy')==='false'");
  const activity = {id:"fixture-ledger",amount_fcfa:2500,reference:"TEST-DISPLAY",
    channel:"Compte portefeuille",status:"succeeded",created_at:"2026-11-24T10:00:00Z"};
  paused.clear();
  await navigate("/historique-recharges");
  await reply("/api/activity",200,{activities:[activity],has_more:false});
  await reply("/api/sonarapay/payments",200,{payments:[
    {id:"fixture-otp",amount_fcfa:3000,status:"otp_required",created_at:"2026-11-24T11:00:00Z",credited:false},
    {id:"fixture-review",amount_fcfa:4000,status:"unknown",created_at:"2026-11-24T12:00:00Z",credited:false},
  ]});
  await ready();
  assert.equal(await evaluate("document.querySelectorAll('.reference-activity-card').length"),3);
  assert(await evaluate("document.querySelector('[data-activity-list]').innerText.includes('Code de confirmation requis')"));
  assert(await evaluate("document.querySelector('[data-activity-list]').innerText.includes('État à vérifier')"));
  assert(!(await evaluate("document.querySelector('[data-activity-list]').innerText.includes('undefined')")));
  await screenshot("member-review-deposits-filled");

  await navigate("/historique-recharges");
  await reply("/api/activity",200,{activities:[activity],has_more:false});
  await reply("/api/sonarapay/payments",503,{error:"Indisponible"});
  await ready();
  assert.equal(await evaluate("document.querySelectorAll('.reference-activity-card').length"),1);
  assert.equal(await evaluate("document.querySelector('[data-activity-retry]').hidden"),false);
  assert.equal(await evaluate("document.querySelector('[data-activity-empty]').hidden"),true);
  assert(await evaluate("document.querySelector('[data-activity-error]').innerText.includes('incomplet')"));
  await screenshot("member-review-deposits-partial");

  await navigate("/historique-recharges");
  await reply("/api/activity",503,{error:"Historique indisponible"});
  await reply("/api/sonarapay/payments",200,{unexpected:"invalid data"});
  await ready();
  assert.equal(await evaluate("document.querySelector('[data-activity-empty]').hidden"),true);
  assert.equal(await evaluate("document.querySelector('[data-activity-error]').hidden"),false);
  await evaluate("document.querySelector('[data-activity-retry]').click()");
  await reply("/api/activity",200,{activities:[],has_more:false});
  await reply("/api/sonarapay/payments",200,{payments:[]});
  await ready();
  assert.equal(await evaluate("document.querySelector('[data-activity-empty]').hidden"),false);
  assert.equal(await evaluate("document.querySelector('[data-activity-error]').hidden"),true);
  assert.equal(await evaluate("document.querySelector('[data-activity-retry]').hidden"),true);

  await navigate("/historique-retraits");
  await reply("/api/activity",200,{activities:[{...activity,status:"pending",net_amount_fcfa:2000}],has_more:false});
  await ready();
  assert(await evaluate("document.querySelector('[data-activity-list]').innerText.includes('Montant net prévu')"));
  assert(!(await evaluate("document.querySelector('[data-activity-list]').innerText.includes('Montant reçu')")));
  await screenshot("member-review-withdrawal-pending");
  await call("Fetch.disable");
  console.log("PASS: member pages responsive, genuine account links, About anchors, support contacts, history states and retry without financial mutations.");
};

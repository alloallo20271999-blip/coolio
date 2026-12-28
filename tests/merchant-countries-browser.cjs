/* Isolated development accounts/channels. No payment-provider calls or real transfers. */
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { randomInt } = require("node:crypto");
const fs = require("node:fs");

module.exports = async ({call,evaluate,waitFor,navigate,screenshot,base,paused}) => {
  const countries = [
    {prefix:"+227",length:8,operators:["Airtel"],currency:"XOF"},
  ];
  const channels = JSON.parse(execFileSync("python3", ["-c",[
    "import auth_backend,json,sys",
    "ids={}",
    "with auth_backend.connect() as conn,conn.cursor() as cur:",
    " for country in json.loads(sys.argv[1]):",
    "  ids[country['prefix']]=[]",
    "  for index,name in enumerate(country['operators']):",
    "   value={'countryCode':country['prefix'],'isActive':True,'operatorName':name,'receiverName':'MARCHAND TEST','receiverNumber':'1234567','ussdTemplate':'*126*14*{account}*{amount}#','sortOrder':-99999+index}",
    "   cur.execute(\"INSERT INTO shineray_admin_resources(kind,value) VALUES('channel',%s::jsonb) RETURNING id\",(json.dumps(value),))",
    "   ids[country['prefix']].append(cur.fetchone()['id'])",
    "print(json.dumps(ids))",
  ].join("\n"),JSON.stringify(countries)],{encoding:"utf8"}));
  const users=[];
  try {
    await evaluate("localStorage.setItem('shineray-deposit-language','fr')");
    for(const country of (process.argv.includes("--merchant-visual") ? countries.slice(0,1) : countries)) {
      const phone = country.prefix==="+229" ? "01"+String(randomInt(1e8)).padStart(8,"0") : String(randomInt(10**country.length)).padStart(country.length,"0");
      const registration=await evaluate(`fetch('/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({country_code:${JSON.stringify(country.prefix)},phone:${JSON.stringify(phone)},password:'merchant-browser-test',referral_code:''})}).then(async r=>({status:r.status,data:await r.json()}))`);
      assert.equal(registration.status,201,JSON.stringify(registration.data));
      const userId=registration.data.user.id;
      users.push(userId);
      const balance=await evaluate("fetch('/api/me').then(r=>r.json()).then(u=>u.balance_fcfa)");
      const config=await evaluate("fetch('/api/payment-channels/me').then(r=>r.json())");
      assert.equal(config.provider,"manual");
      assert(config.channels.every(c=>c.provider==="manual"));
      if(country.prefix==="+229") assert(config.channels.every(c=>!c.operatorName.toLowerCase().includes("celtiis")));
      await call("Emulation.setDeviceMetricsOverride",{width:472,height:774,deviceScaleFactor:1,mobile:true});
      await navigate("/recharger");
      await waitFor("document.querySelector('#amount') && document.querySelector('[data-payment-action]')");
      await evaluate("document.querySelector('#amount').value='5000';document.querySelector('#amount').dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-payment-action]').click()");
      await waitFor("document.body?.classList.contains('merchant-reference-page') && document.querySelectorAll('[data-operator]').length>0");
      const id=channels[country.prefix][0];
      await evaluate(`document.querySelector('[data-operator="${id}"]').click()`);
      assert((await evaluate("document.querySelector('[data-deposit-amount]').textContent")).includes(country.currency));
      assert.equal(await evaluate("document.querySelector('[data-deposit-prefix]').textContent"),country.prefix);
      assert((await evaluate("document.querySelector('.deposit-form-warning').textContent")).includes(String(country.length)));
      await evaluate("document.fonts.ready");
      await waitFor("[...document.images].every(i=>i.complete)");
       if(country.prefix==="+227") await screenshot("merchant-ne-entry");
      for(const width of [320,390,472,1280]) {
        await call("Emulation.setDeviceMetricsOverride",{width,height:774,deviceScaleFactor:1,mobile:width<700});
        assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),`${country.prefix} entry overflow ${width}`);
        const geometry=await evaluate(`(()=>{
          const input=document.querySelector('#deposit-phone');
          const buttons=[...document.querySelectorAll('[data-operator]')].map(n=>n.getBoundingClientRect());
          const logos=[...document.querySelectorAll('[data-operator] .operator-logo')].map(n=>n.getBoundingClientRect());
          return {font:parseFloat(getComputedStyle(input).fontSize),height:input.getBoundingClientRect().height,
            overlaps:logos.some((r,i)=>buttons.some((b,j)=>i!==j&&r.top<b.bottom&&r.bottom>b.top&&r.left<b.right&&r.right>b.left))};
        })()`);
        assert(geometry.font>=16&&geometry.height>0);
        assert(!geometry.overlaps,`${country.prefix} operator/logo overlap ${width}`);
        assert.equal(await evaluate("getComputedStyle(document.querySelector('.deposit-phone-wrap')).borderTopWidth"),"2px");
      }
      await evaluate("document.querySelector('#deposit-phone').value='123';document.querySelector('#deposit-operator-form').requestSubmit()");
      await waitFor("document.querySelector('[data-deposit-status]').textContent.includes('chiffres')");
      await evaluate(`document.querySelector('#deposit-phone').value=${JSON.stringify(phone)};document.querySelector('#deposit-operator-form').requestSubmit()`);
      await waitFor("location.pathname==='/confirmation-depot' && document.body?.classList.contains('merchant-reference-page') && document.querySelector('[data-deposit-result]')?.disabled===false");
      assert.equal(await evaluate("document.querySelector('[data-merchant-name]').textContent"),"MARCHAND TEST");
      assert.equal(await evaluate("document.querySelector('[data-merchant-account]').textContent"),"1234567");
      assert.equal(await evaluate("document.querySelector('[data-ussd-code]').textContent"),"1. Composez *126*14*1234567*5000#");
      assert.equal(await evaluate("document.querySelector('[data-deposit-phone]').textContent"),country.prefix+" "+phone);
       assert(await evaluate("document.querySelector('.merchant-reference-instructions').textContent.includes('menu sécurisé de votre opérateur')"));
      await evaluate("document.querySelector('[data-deposit-language]').click()");
      assert.equal(await evaluate("document.documentElement.lang"),"en");
      assert.equal(await evaluate("document.querySelector('[data-merchant-name]').textContent"),"MARCHAND TEST");
      await evaluate("document.querySelector('[data-deposit-language]').click()");
      await call("Page.bringToFront");
      await call("Browser.grantPermissions",{origin:base,permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
      await evaluate("document.querySelector('.deposit-action[data-copy=\"ussd\"]').click()");
      await waitFor("document.querySelector('[data-deposit-status]').textContent==='Copié.'");
      assert.equal(await evaluate("navigator.clipboard.readText()"),"*126*14*1234567*5000#");
      for(const width of [320,390,472,1280]) {
        await call("Emulation.setDeviceMetricsOverride",{width,height:774,deviceScaleFactor:1,mobile:width<700});
        assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),`${country.prefix} confirmation overflow ${width}`);
        assert(await evaluate(`(()=>{
          const a=document.querySelector('[data-deposit-language]').getBoundingClientRect();
          const b=document.querySelector('.deposit-close').getBoundingClientRect();
          return a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top;
        })()`),`language/close overlap at ${width}`);
        if(country.prefix==="+227") {
          await screenshot(`merchant-ne-confirmation-${width}`);
          if(width===472) {
            const metrics=await call("Page.getLayoutMetrics");
            const capture=await call("Page.captureScreenshot",{format:"png",captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.min(metrics.cssContentSize.height,6000),scale:1}});
            fs.writeFileSync("/tmp/merchant-ne-confirmation-full.png",Buffer.from(capture.data,"base64"));
          }
        }
      }
      if(process.argv.includes("--merchant-visual")) continue;
      await evaluate("document.querySelector('[data-deposit-modify]').click()");
      await waitFor("location.pathname==='/choisir-operateur' && document.querySelector('[data-operator]')");
      assert.equal(await evaluate("document.querySelector('#deposit-phone').value"),phone);
      await evaluate("document.querySelector('#deposit-operator-form').requestSubmit()");
      await waitFor("location.pathname==='/confirmation-depot' && document.querySelector('[data-deposit-result]')?.disabled===false");
       if(country.prefix==="+227") {
        await call("Fetch.enable",{patterns:[{urlPattern:base+"/api/manual-deposits",requestStage:"Request"}]});
        await evaluate("document.querySelector('[data-deposit-result]').click()");
        for(let i=0;i<100&&!paused.get("/api/manual-deposits");i++) await new Promise(r=>setTimeout(r,50));
        assert(paused.get("/api/manual-deposits"));
        await call("Fetch.failRequest",{requestId:paused.get("/api/manual-deposits"),errorReason:"InternetDisconnected"});
        paused.delete("/api/manual-deposits");
        await call("Fetch.disable");
        await waitFor("document.querySelector('[data-deposit-result]').disabled===false");
      }
      await evaluate("document.querySelector('[data-deposit-result]').click();document.querySelector('[data-deposit-result]').click()");
      await waitFor("document.querySelector('[data-deposit-validation]').textContent.includes('transmise')");
      assert.equal(await evaluate("fetch('/api/me').then(r=>r.json()).then(u=>u.balance_fcfa)"),balance);
       if(country.prefix==="+227") await waitFor("location.pathname==='/accueil'",30000);
      await evaluate("fetch('/api/auth/logout',{method:'POST'}).then(()=>sessionStorage.removeItem('shineray-deposit-draft'))");
    }
    console.log(process.argv.includes("--merchant-visual")
       ? "PASS: remaining manual-country layout at 320/390/472/1280, phone border, merchant data, clipboard, English toggle and non-overlapping header controls."
       : "PASS: the Niger manual-deposit flow, configured merchant data, operator/phone length/currency, responsive layout, English toggle, clipboard, edit, interrupted retry and pending declaration without credit.");
  } finally {
    execFileSync("python3",["-c",[
      "import auth_backend,json,sys",
      "with auth_backend.connect() as conn,conn.cursor() as cur:",
      " ids=json.loads(sys.argv[1])",
      " for table in ('shineray_manual_deposits','shineray_transactions','shineray_sonarapay_orders'):",
      "  cur.execute(f'DELETE FROM {table} WHERE user_id=ANY(%s)',(ids,))",
      " cur.execute('DELETE FROM shineray_users WHERE id=ANY(%s)',(ids,))",
      " cur.execute('DELETE FROM shineray_admin_resources WHERE id=ANY(%s)',(json.loads(sys.argv[2]),))",
    ].join("\n"),JSON.stringify(users),JSON.stringify(Object.values(channels).flat())]);
  }
};

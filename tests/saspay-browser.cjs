const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {randomInt}=require("node:crypto");
module.exports=async({call,evaluate,waitFor,navigate,screenshot,paused,base})=>{
  const users=[];
  const channelId=Number(execFileSync("python3",["-c",
    `import auth_backend,json\nwith auth_backend.connect() as c,c.cursor() as q:\n q.execute("INSERT INTO shineray_admin_resources(kind,value) VALUES ('channel',%s::jsonb) RETURNING id",(json.dumps({'countryCode':'+225','operatorName':'Wave','isActive':True,'receiverName':'MARCHAND TEST WAVE','receiverNumber':'0102030405','ussdTemplate':'*123*{amount}*{account}#','sortOrder':-999999}),))\n print(q.fetchone()['id'])`],{encoding:"utf8"}).trim());
  const api=(path,body)=>evaluate(`fetch(${JSON.stringify(path)},{${body?`method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(${JSON.stringify(body)})`:""}}).then(async r=>({status:r.status,data:await r.json()}))`);
  async function mode(body){return(await api("/api/test/saspay",body)).data;}
  async function register(prefix){
    await api("/api/auth/logout",{});
    await evaluate("sessionStorage.removeItem('shineray-deposit-draft');localStorage.setItem('shineray-deposit-language','fr')");
    const phone=prefix==="+229"?"01"+String(randomInt(1e8)).padStart(8,"0"):String(randomInt(1e10)).padStart(10,"0");
    const r=await api("/api/auth/register",{country_code:prefix,phone,password:"isolated-saspay-browser",referral_code:""});
    assert.equal(r.status,201,JSON.stringify(r.data));users.push(r.data.user.id);
    return phone;
  }
  async function choose(network,phone,amount=5000){
    await navigate("/recharger");
    await evaluate(`(() => {
      const preset=document.querySelector('[data-amount-choice="${amount}"]');
      if(preset) preset.click();
      else { const input=document.querySelector('#amount'); input.value=${JSON.stringify(String(amount))}; input.dispatchEvent(new Event('input',{bubbles:true})); }
      document.querySelector('[data-payment-action]').click();
    })()`);
    await waitFor("document.querySelector('[data-operator=\""+network+"\"]')");
    await evaluate(`document.querySelector('[data-operator="${network}"]').click();document.querySelector('#deposit-phone').value=${JSON.stringify(phone)}`);
    assert.equal(await evaluate("document.querySelectorAll('#saspay-first-name,#saspay-last-name,#saspay-email').length"),0);
  }
  async function submit(){await evaluate("document.querySelector('#deposit-operator-form').requestSubmit()");}
  async function pending(){
    await waitFor("location.pathname==='/confirmation-depot' && document.querySelector('.saspay-status-panel') && document.querySelector('[data-saspay-phone]')?.textContent.startsWith('+')");
  }
  async function finish(status){
    await mode({status});
    await evaluate("document.querySelector('.saspay-refresh').click()");
    await waitFor(status==="SUCCESS"?"document.querySelector('.saspay-status-panel')?.dataset.paymentStatus==='successful'":"document.querySelector('.saspay-status-panel')?.dataset.paymentStatus==='failed'");
    const account=await api("/api/me");
    assert.equal(account.data.balance_fcfa,status==="SUCCESS"?6500:1500);
    assert.match(await evaluate("document.querySelector('[data-saspay-redirect]').textContent"), /20 s/);
    const confirmedAt=Date.now();
    await new Promise(resolve=>setTimeout(resolve,10500));
    assert.equal(await evaluate("location.pathname"),"/confirmation-depot");
    await waitFor("location.pathname==='/accueil'",30000);
    assert(Date.now()-confirmedAt>=19000);
  }
  try{
    if(process.argv.includes("--automatic-customer-only")){
      let phone=await register("+229");
      await choose("mtn_bj",phone,2000);
      for(const width of [320,390,472,1280]){
        await call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:width<700});
        assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
        assert.equal(await evaluate("document.querySelectorAll('input[name=firstName],input[name=lastName],input[type=email]').length"),0);
      }
      await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
      await screenshot("automatic-customer-phone-only");
      await submit();await pending();
      assert.equal((await mode({})).calls,1);
      const draft=await evaluate("sessionStorage.getItem('shineray-deposit-draft')");
      assert(!draft.includes("firstName")&&!draft.includes("lastName")&&!draft.includes("@ebike.hair"));
      const balance=(await api("/api/me")).data.balance_fcfa;
      await evaluate("document.querySelector('.saspay-refresh').click()");
      assert.equal((await mode({})).calls,1);
      assert.equal((await api("/api/me")).data.balance_fcfa,balance);
      phone=await register("+225");
      const config=(await api("/api/payment-channels/me")).data;
      assert.deepEqual(config.channels.filter(c=>c.provider==="saspay").map(c=>c.id),["mtn_ci"]);
      await choose(String(channelId),phone,2000);
      assert(await evaluate("document.querySelector('.saspay-customer-fields').hidden"));
      assert.equal(await evaluate("document.querySelector('#deposit-operator-form .submit-rail')"),null);
      assert.equal(await evaluate("document.querySelector('.saspay-customer-fields')?.nextElementSibling?.matches('[type=\"submit\"]')"),true);
      assert.equal((await mode({})).calls,1);
      await choose("mtn_ci",phone,2000);
      await submit();await pending();
      assert.equal((await mode({})).calls,2);
      console.log("PASS: BJ and CI payments submit with phone only; no payer identity inputs; 2000 FCFA minimum, pending does not credit, repeated tracking does not charge, CI MTN-only and manual Wave selection preserved; four responsive widths.");
      return;
    }
    await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
    if(process.argv.includes("--wave-info")){
      const phone=await register("+225");
      await choose(String(channelId),phone,2000);
      await submit();
      await waitFor("document.querySelector('[data-merchant-name]')?.textContent==='MARCHAND TEST WAVE'");
      for (const forbidden of ["jamais sur ce site", "never on this site"]) {
        assert.equal(await evaluate("document.querySelector('.deposit-notice')"), null);
        const pinInstruction = await evaluate("document.querySelector('[data-i18n=\"merchantPinStep\"]').textContent");
        assert(!pinInstruction.includes(forbidden));
        assert(/uniquement dans le menu sécurisé|only in your operator’s secure menu/.test(pinInstruction));
        await evaluate("document.querySelector('[data-deposit-language]').click()");
      }
      await screenshot("manual-transfer-simplified-notices");
      assert.equal(await evaluate("document.querySelector('.wave-transfer-info')"),null);
      assert(await evaluate("!document.querySelector('.deposit-action[data-copy=\"ussd\"]').disabled"));
      execFileSync("python3",["-c",[
        "import auth_backend,sys",
        "with auth_backend.connect() as conn:",
        " conn.execute(\"UPDATE shineray_admin_resources SET value=jsonb_set(value,'{ussdTemplate}','\\\"\\\"'::jsonb) WHERE id=%s\",(int(sys.argv[1]),))",
      ].join("\n"),String(channelId)]);
      await navigate("/confirmation-depot");
      await waitFor("!!document.querySelector('.wave-transfer-info')");
      assert.equal(await evaluate("document.querySelector('.wave-transfer-info').getAttribute('role')"),"note");
      assert(await evaluate("!!document.querySelector('.wave-info-icon svg')"));
      assert(await evaluate("document.querySelector('[data-manual-transfer]').textContent.includes('votre application Wave')"));
      assert(await evaluate("!document.querySelector('[data-manual-transfer]').textContent.includes('Togocel')"));
      assert.equal(await evaluate("document.querySelector('.merchant-reference-instructions')"),null);
      assert(await evaluate("document.querySelector('.deposit-action[data-copy=\"ussd\"]').disabled"));
      assert.equal(await evaluate("document.querySelector('[data-deposit-dial]').getAttribute('href')"),null);
      assert(await evaluate("!document.querySelector('[data-copy=\"merchant_account\"]').disabled"));
      await call("Page.bringToFront");
      await call("Browser.grantPermissions",{origin:base,permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
      assert(await evaluate("(()=>{const r=document.querySelector('.wave-merchant-account > .deposit-copy').getBoundingClientRect();return r.width>=44&&r.height>=44})()"));
      await evaluate("document.querySelector('.wave-merchant-account > .deposit-copy').click()");
      await waitFor("document.querySelector('[data-deposit-status]').textContent==='Copié.'");
      assert.equal(await evaluate("navigator.clipboard.readText()"),"0102030405");
      for(const width of [320,390,1280]){
        await call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:width<700});
        assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
        assert(await evaluate("(()=>{const r=document.querySelector('.wave-transfer-info').getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth})()"));
        if(width===390)await screenshot("wave-ci-no-ussd-info");
      }
      await evaluate("document.querySelector('[data-deposit-language]').click()");
      assert(await evaluate("document.querySelector('.wave-transfer-info').textContent.includes('Important information')&&document.querySelector('[data-manual-transfer]').textContent.includes('your Wave app')"));
      await evaluate("document.querySelector('[data-deposit-language]').click()");
      assert.equal((await mode({})).calls,0);
      await evaluate("document.querySelector('[data-deposit-result]').click()");
      await waitFor("document.querySelector('[data-deposit-validation]')?.textContent.includes('transmise')");
      await evaluate("document.querySelector('.wave-merchant-account > .deposit-copy').click()");
      await waitFor("document.querySelector('[data-deposit-status]').textContent==='Copié.'");
      assert.equal(await evaluate("navigator.clipboard.readText()"),"0102030405");
      assert.equal((await api("/api/me")).data.balance_fcfa,1500);
      assert.equal((await mode({})).calls,0);
      console.log("PASS: configured Wave USSD preserved; absent USSD shows cyan information with icon and correct app instructions; French/English and three widths; manual pending declaration without automatic charge or credit.");
      return;
    }
    if(process.argv.includes("--saspay-minimum")){
      let phone=await register("+229");
      await navigate("/recharger");
      assert.equal(await evaluate("document.querySelector('#amount').min"),"2000");
      await evaluate("document.querySelector('#amount').value='1999';document.querySelector('[data-payment-action]').click()");
      assert(await evaluate("document.querySelector('[data-payment-status]').textContent.replace(/\\s/g,'').includes('2000')"));
      await mode({status:"SUCCESS"});
      await choose("mtn_bj",phone,2000);
      await screenshot("saspay-minimum-2000-form");
      await submit();await pending();
      await waitFor("document.querySelector('.saspay-status-panel')?.dataset.paymentStatus==='successful'");
      assert.equal((await api("/api/me")).data.balance_fcfa,3500);
      assert(await evaluate("document.querySelector('[data-saspay-amount]').textContent.replace(/\\s/g,'').includes('2000FCFA')"));
      await screenshot("saspay-minimum-2000-confirmed");
      phone=await register("+225");
      await choose(String(channelId),phone,2000);
      assert(await evaluate("document.querySelector('.saspay-customer-fields').hidden"));
      await submit();
      await waitFor("document.querySelector('[data-merchant-name]')?.textContent==='MARCHAND TEST WAVE'");
      await evaluate("document.querySelector('[data-deposit-result]').click()");
      await waitFor("document.querySelector('[data-deposit-validation]')?.textContent.includes('transmise')");
      assert.equal((await api("/api/me")).data.balance_fcfa,1500);
      assert.equal((await mode({})).calls,1);
      console.log("PASS: 1999 rejected; 2000 accepted and credited exactly once automatically; Wave manual 2000 recorded without credit or automatic charge.");
      return;
    }
    if(process.argv.includes("--saspay-tracking")){
      const phone=await register("+229");
      await mode({status:"PENDING",createDelay:6});
      await choose("mtn_bj",phone,2000);
      const startedAt=Date.now();
      await submit();await pending();
      assert(Date.now()-startedAt<5000,"Tracking must open before the slow initial provider response");
      assert.equal((await mode({status:"SUCCESS"})).calls,1);
      // No refresh-button click: the tracking page must discover the paid state itself.
      await waitFor("document.querySelector('.saspay-status-panel')?.dataset.paymentStatus==='successful'",15000);
      assert.equal((await api("/api/me")).data.balance_fcfa,3500);
      await screenshot("saspay-automatic-tracking-confirmed");
      await mode({status:"PENDING",createDelay:0});
      await choose("mtn_bj",phone,2000);
      await call("Fetch.enable",{patterns:[{urlPattern:base+"/api/saspay/payments",requestStage:"Response"}]});
      await submit();
      for(let i=0;i<200&&!paused.get("/api/saspay/payments");i++)await new Promise(r=>setTimeout(r,50));
      assert(paused.get("/api/saspay/payments"));
      await call("Fetch.failRequest",{requestId:paused.get("/api/saspay/payments"),errorReason:"InternetDisconnected"});
      paused.delete("/api/saspay/payments");await call("Fetch.disable");
      await pending();
      assert.equal((await mode({})).calls,2);
      // Reopening the old form must resume this same payment without another submit.
      await navigate("/choisir-operateur");
      await pending();
      assert.equal((await mode({status:"FAILED"})).calls,2);
      await evaluate("window.dispatchEvent(new Event('focus'))");
      await waitFor("document.querySelector('.saspay-status-panel')?.dataset.paymentStatus==='failed'");
      assert.equal((await api("/api/me")).data.balance_fcfa,2000);
      const failedAt=Date.now();
      await waitFor("location.pathname==='/accueil'",30000);
      assert(Date.now()-failedAt>=18000);
      console.log("PASS: slow POST opens tracking automatically; status updates without clicking; lost response and reopened form recover without a new charge; failure returns home after 20 seconds.");
      return;
    }
    let phone=await register("+229");
    const config=await api("/api/payment-channels/me");
    assert.deepEqual(config.data.channels.map(c=>c.id).sort(),["moov_bj","mtn_bj"]);
    await choose("mtn_bj",phone);
    await evaluate("document.fonts.ready");
    await screenshot("saspay-payer-mobile");
    for(const width of [320,390,472,1280]){
      await call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:width<700});
      assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
      assert.equal(await evaluate("document.querySelectorAll('#saspay-first-name,#saspay-last-name,#saspay-email').length"),0);
    }
    assert.equal((await mode({})).calls,0);
    // Lose only the response after the server has created the payment.
    await call("Fetch.enable",{patterns:[{urlPattern:base+"/api/saspay/payments",requestStage:"Response"}]});
    await submit();
    for(let i=0;i<200&&!paused.get("/api/saspay/payments");i++)await new Promise(r=>setTimeout(r,50));
    assert(paused.get("/api/saspay/payments"));
    await call("Fetch.failRequest",{requestId:paused.get("/api/saspay/payments"),errorReason:"InternetDisconnected"});
    paused.delete("/api/saspay/payments");await call("Fetch.disable");
    await pending();
    const stored=await evaluate("sessionStorage.getItem('shineray-deposit-draft')");
    assert(!stored.includes("payer@example.test")&&!stored.includes("Payer")&&!stored.includes("firstName"));
    assert.equal((await mode({})).calls,1);
    assert.equal((await mode({})).calls,1);
    assert.equal((await api("/api/me")).data.balance_fcfa,1500);
    assert.equal((await api("/api/activity?kind=recharge")).status,200);
    await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await screenshot("saspay-tracking-mobile");
    await evaluate("document.querySelector('[data-deposit-language]').click()");
    assert.equal(await evaluate("document.documentElement.lang"),"en");
    await evaluate("document.querySelector('[data-deposit-language]').click()");
    for(const width of [320,390,472,1280]){
      await call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:width<700});
      assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
    }
    await finish("SUCCESS");
    await mode({status:"PENDING",lost:true});
    await choose("moov_bj",phone);await submit();await pending();
    assert.equal((await api("/api/me")).data.balance_fcfa,6500);
    await mode({status:"SUCCESS",lost:false});
    await evaluate("document.querySelector('.saspay-refresh').click()");
    await waitFor("document.querySelector('.saspay-status-panel')?.dataset.paymentStatus==='successful'");
    assert.equal((await api("/api/me")).data.balance_fcfa,11500);
    await waitFor("location.pathname==='/accueil'",30000);

    phone=await register("+225");
    await mode({status:"PENDING",lost:false,hosted:false});
    const ci=await api("/api/payment-channels/me");
    assert(ci.data.channels.some(c=>c.id===channelId&&c.provider==="manual"));
    assert.deepEqual(ci.data.channels.filter(c=>c.provider==="saspay").map(c=>c.id).sort(),["moov_ci","mtn_ci","orange_ci"]);
    await choose("mtn_ci",phone);await submit();await pending();await finish("FAILED");
    await mode({status:"PENDING"});
    await choose("moov_ci",phone);await submit();await pending();await finish("SUCCESS");
    await mode({status:"PENDING",hosted:true});
    await choose("orange_ci",phone);
    assert(await evaluate("document.querySelector('.saspay-prepayment').hidden===false"));
    const before=(await mode({})).calls;
    await submit();assert.equal((await mode({})).calls,before);
    await evaluate("document.querySelector('#saspay-otp').value='654321'");
    await submit();await pending();
    assert.equal(await evaluate("document.querySelector('.saspay-payment-link').href"),"https://pay.saspay.me/checkout/browser-fixture");
    assert.equal(await evaluate("document.querySelector('.saspay-payment-link').target"),"_blank");
    assert(!(await evaluate("sessionStorage.getItem('shineray-deposit-draft')")).includes("654321"));
    await mode({status:"SUCCESS",hosted:false});
    await evaluate("document.querySelector('.saspay-refresh').click()");
    await waitFor("document.querySelector('.saspay-status-panel')?.dataset.paymentStatus==='successful'");
    assert.equal((await api("/api/me")).data.balance_fcfa,11500);
    await waitFor("location.pathname==='/accueil'",30000);
    // A manual Wave selection must never request payer email or call SasPay.
    await mode({status:"PENDING"});
    await navigate("/recharger");
    await evaluate("document.querySelector('[data-amount-choice=\"5000\"]').click();document.querySelector('[data-payment-action]').click()");
    await waitFor(`document.querySelector('[data-operator="${channelId}"]')`);
    await evaluate(`document.querySelector('[data-operator="${channelId}"]').click();document.querySelector('#deposit-phone').value=${JSON.stringify(phone)}`);
    assert(await evaluate("document.querySelector('.saspay-customer-fields').hidden"));
    assert.equal(await evaluate("document.querySelector('#deposit-operator-form .submit-rail')"), null);
    assert.equal(await evaluate("document.querySelector('.saspay-customer-fields')?.nextElementSibling?.matches('[type=\"submit\"]')"), true);
    const callsBeforeWave=(await mode({})).calls;
    await submit();
    await waitFor("document.querySelector('[data-merchant-name]')?.textContent==='MARCHAND TEST WAVE'");
    assert.equal(await evaluate("document.querySelector('.saspay-status-panel')"),null);
    await evaluate("document.querySelector('[data-deposit-result]').click()");
    await waitFor("document.querySelector('[data-deposit-validation]')?.textContent.includes('transmise')");
    assert.equal((await mode({})).calls,callsBeforeWave);
    assert.equal((await api("/api/me")).data.balance_fcfa,11500);
    await mode({unavailable:true});
    await evaluate("sessionStorage.removeItem('shineray-deposit-draft')");
    await navigate("/choisir-operateur?amount=5000&channel=2");
    await waitFor("document.querySelector('[data-deposit-status]')?.textContent.includes('temporairement indisponibles')");
    assert.equal(await evaluate("document.querySelectorAll('[data-operator^=\"mtn_\"],[data-operator^=\"moov_\"],[data-operator^=\"orange_\"]').length"),0);
    console.log("PASS: automatic payment tracking, server-generated payer details, phone-only registration, temporary code, safe hosted checkout, response-loss read-only recovery, real pending/success/failure states, single credit, Wave manual, unavailable-provider notice, English and four responsive widths.");
  }finally{
    execFileSync("python3",["-c",[
      "import auth_backend,json,sys",
      "with auth_backend.connect() as c,c.cursor() as q:",
      " ids=json.loads(sys.argv[1])",
      " for table in ('shineray_saspay_orders','shineray_manual_deposits','shineray_first_deposits','shineray_deposit_approvals','shineray_transactions'):",
      "  q.execute(f'DELETE FROM {table} WHERE user_id=ANY(%s)',(ids,))",
      " q.execute('DELETE FROM shineray_users WHERE id=ANY(%s)',(ids,))",
      " q.execute('DELETE FROM shineray_admin_resources WHERE id=%s',(int(sys.argv[2]),))",
    ].join("\n"),JSON.stringify(users),String(channelId)]);
  }
};

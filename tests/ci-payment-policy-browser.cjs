const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {randomInt,randomUUID}=require("node:crypto");

// Run only with the isolated --saspay fixture; all provider traffic is blocked there.
module.exports=async({call,evaluate,waitFor,navigate,screenshot,trackUser})=>{
  const api=(path,body)=>evaluate(`fetch(${JSON.stringify(path)},${body?`{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(${JSON.stringify(body)})}`:"{}"}).then(async r=>({status:r.status,data:await r.json()}))`);
  const channelId=Number(execFileSync("python3",["-c",`
import auth_backend,json
with auth_backend.connect() as c,c.cursor() as q:
 q.execute("INSERT INTO shineray_admin_resources(kind,value) VALUES ('channel',%s::jsonb) RETURNING id",
  (json.dumps({'countryCode':'+225','operatorName':'Wave','isActive':True,'receiverName':None,'receiverNumber':'0700000000','sortOrder':-999999}),))
 print(q.fetchone()['id'])
`],{encoding:"utf8"}).trim());
  const configure=(active=true,number="0700000000")=>execFileSync("python3",["-c",`
import auth_backend,sys
with auth_backend.connect() as c,c.cursor() as q:
 q.execute("UPDATE shineray_admin_resources SET value=%s::jsonb WHERE id=%s",
  (sys.argv[2],int(sys.argv[1])))
`,String(channelId),JSON.stringify({countryCode:"+225",operatorName:"Wave",isActive:active,
      receiverName:"FIXTURE MARCHAND",receiverNumber:number,sortOrder:-999999})]);
  try{
    const phone=String(randomInt(1e10)).padStart(10,"0");
    const registered=await api("/api/auth/register",{country_code:"+225",phone,
      password:"ci-policy-browser-password",referral_code:""});
    assert.equal(registered.status,201);trackUser(registered.data.user.id);
    const before=(await api("/api/me")).data.balance_fcfa;
    let config=(await api("/api/payment-channels/me")).data;
    assert.deepEqual(config.channels.filter(c=>c.provider==="saspay").map(c=>c.id),["mtn_ci"]);
    assert(!config.channels.some(c=>c.id===channelId),"Incomplete merchant must be hidden");
    configure(false);
    assert(!(await api("/api/payment-channels/me")).data.channels.some(c=>c.id===channelId));
    configure(true,"   ");
    assert(!(await api("/api/payment-channels/me")).data.channels.some(c=>c.id===channelId));
    configure();
    config=(await api("/api/payment-channels/me")).data;
    assert.equal(config.channels.find(c=>c.id===channelId)?.provider,"manual");
    for(const network of ["moov_ci","orange_ci"]){
      const result=await api("/api/saspay/payments",{requestId:randomUUID(),amount:2000,
        operatorId:network,phone,firstName:"Test",lastName:"Fixture",email:"fixture@example.invalid"});
      assert.equal(result.status,400,JSON.stringify(result));
    }
    await navigate("/recharger");
    assert(await evaluate("document.title.includes('Scooter')&&!/NARKE/i.test(document.title)"));
    assert.equal(await evaluate("document.querySelector('meta[property=\"og:site_name\"]').content"),"Scooter");
    assert(await evaluate(`fetch('/inscription').then(r=>r.text()).then(html=>{
      const page=new DOMParser().parseFromString(html,'text/html');
      return page.title.includes('Scooter')&&!/NARKE/i.test(page.title)
        &&[...page.querySelectorAll('meta[name="description"],meta[property^="og:"],meta[name^="twitter:"]')]
          .every(meta=>! /NARKE\\s+Industries?/i.test(meta.content));
    })`));
    assert.equal(await evaluate("fetch('/manifest.webmanifest').then(r=>r.json()).then(m=>m.name)"),"Scooter");
    assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-amount-choice]')].map(b=>Number(b.dataset.amountChoice))"),
      [2000,6000,15000,40000,80000]);
    assert.equal(await evaluate("document.querySelector('#amount').min"),"2000");
    for(const amount of [500,1999]){
      await evaluate(`document.querySelector('#amount').value='${amount}';document.querySelector('[data-payment-action]').click()`);
      assert.equal(await evaluate("location.pathname"),"/recharger");
    }
    const lowDeposit=await api("/api/saspay/payments",{requestId:randomUUID(),amount:1999,
      operatorId:"mtn_ci",phone,firstName:"Test",lastName:"Fixture",email:"fixture@example.invalid"});
    assert.equal(lowDeposit.status,400);
    const lowManual=await api("/api/manual-deposits",{request_id:randomUUID(),channel_id:channelId,
      amount_fcfa:1999,phone});
    assert.equal(lowManual.status,400);
    await screenshot("ebike-recharge-minimum-2000");
    await evaluate("document.querySelector('#amount').value='2000';document.querySelector('[data-payment-action]').click()");
    await waitFor("document.querySelector('[data-operator=\"mtn_ci\"]')");
    assert(!await evaluate("Boolean(document.querySelector('[data-operator=\"orange_ci\"],[data-operator=\"moov_ci\"]'))"));
    await evaluate(`document.querySelector('[data-operator="${channelId}"]').click()`);
    assert(await evaluate("document.querySelector('.saspay-customer-fields').hidden"));
    await screenshot("ci-mtn-and-manual-wave");
    await evaluate(`document.querySelector('[data-operator="mtn_ci"]').click();
      document.querySelector('#deposit-phone').value=${JSON.stringify(phone)};
      document.querySelector('#saspay-first-name').value='Test';
      document.querySelector('#saspay-last-name').value='Fixture';
      document.querySelector('#saspay-email').value='fixture@example.invalid';
      document.querySelector('#deposit-operator-form').requestSubmit()`);
    await waitFor("location.pathname==='/confirmation-depot'&&document.querySelector('[data-saspay-phone]')?.textContent.startsWith('+225')");
    assert.equal((await api("/api/me")).data.balance_fcfa,before,"Pending request cannot credit");
    const ident=await evaluate("new URL(location.href).searchParams.get('automaticPayment')");
    assert(ident);
    assert.equal((await api("/api/saspay/payments/"+ident+"?snapshot=1")).data.payment.amount_fcfa,2000);
    await api("/api/test/saspay",{status:"SUCCESS"});
    await evaluate("document.querySelector('.saspay-refresh').click()");
    await waitFor("document.querySelector('.saspay-status-panel')?.dataset.paymentStatus==='successful'");
    assert.equal((await api("/api/me")).data.balance_fcfa,before+2000);
    await api("/api/saspay/payments/"+ident);
    assert.equal((await api("/api/me")).data.balance_fcfa,before+2000,"No duplicate credit");
    await screenshot("ci-verified-fixture-deposit-2000");
    // The requested copy removals must not hide payment controls or change submission.
    await navigate("/recharger");
    await evaluate("document.querySelector('#amount').value='2000';document.querySelector('[data-payment-action]').click()");
    await waitFor(`document.querySelector('[data-operator="${channelId}"]')`);
    await evaluate(`document.querySelector('[data-operator="${channelId}"]').click();
      document.querySelector('#deposit-phone').value=${JSON.stringify(phone)};
      document.querySelector('#deposit-operator-form').requestSubmit()`);
    await waitFor("location.pathname==='/confirmation-depot'&&document.querySelector('.wave-transfer-info')");
    for(let language=0;language<2;language++){
      assert.equal(await evaluate("document.querySelector('.deposit-notice')"),null);
      assert(!await evaluate("/Le dépôt sera vérifié avant tout crédit|Your deposit will be verified before any credit|Coordonnées fournies par l’administration|Details provided by the administrator/.test(document.body.innerText)"));
      assert(await evaluate("document.querySelector('[data-manual-transfer]').textContent.includes('Wave')"));
      assert(!await evaluate("document.querySelector('[data-copy=\"merchant_account\"]').disabled"));
      assert(!await evaluate("document.querySelector('[data-deposit-result]').disabled"));
      if(language===0)await screenshot("ci-wave-simplified-instructions");
      await evaluate("window.depositI18n.toggle()");
    }
    console.log("PASS: only MTN automatic in CI, Wave manual when configured, presets preserved, 500/1999 blocked, 2000 accepted with one fixture credit; no real provider calls.");
  }finally{
    execFileSync("python3",["-c",`import auth_backend,sys
with auth_backend.connect() as c,c.cursor() as q:
 q.execute("DELETE FROM shineray_admin_resources WHERE id=%s",(int(sys.argv[1]),))`,String(channelId)]);
  }
};

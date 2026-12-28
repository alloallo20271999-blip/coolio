const assert = require("node:assert/strict");
const {randomInt, randomUUID} = require("node:crypto");

// Synthetic browser responses only: never create or charge a provider payment.
module.exports = async ({call, evaluate, waitFor, navigate, screenshot, trackUser}) => {
  const registration = await evaluate(`fetch('/api/auth/register',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({country_code:'+228',phone:${JSON.stringify(
      "9"+String(randomInt(1e7)).padStart(7,"0"))},
      password:'payment-copy-test-password',referral_code:''})
  }).then(async r=>({status:r.status,body:await r.json()}))`);
  assert.equal(registration.status,201);
  trackUser(registration.body.user.id);
  const id=randomUUID(), requestId=randomUUID();
  const script=await call("Page.addScriptToEvaluateOnNewDocument",{source:`
    (() => {
      const nativeFetch=window.fetch.bind(window);
      const status=new URL(location.href).searchParams.get('fixtureStatus')||'pending';
      window.__paymentCopyFixture={id:${JSON.stringify(id)},requestId:${JSON.stringify(requestId)},
        amount_fcfa:2000,phone:'+2290190000000',operator:{operatorName:'MTN'},
        status,credited:status==='successful',checkoutUrl:null,debitedAmount:2000};
      window.fetch=(input,options={})=>{
        const url=new URL(typeof input==='string'?input:input.url,location.href);
        if(!url.pathname.startsWith('/api/saspay/payments'))return nativeFetch(input,options);
        const rejected=window.__paymentCopyReject && options.method==='POST';
        return Promise.resolve(new Response(JSON.stringify(rejected?
          {error:'SasPay : paiement refusé'}:{payment:window.__paymentCopyFixture}),
          {status:rejected?400:200,headers:{'Content-Type':'application/json'}}));
      };
    })();`});
  const neutral = async () => {
    assert(!await evaluate("/sas[\\s-]*pay|saasapy/i.test(document.body.innerText)"));
    assert(!await evaluate("/saspay/i.test(location.href)"));
  };
  try {
    for(const status of ["pending","unknown","review","failed","test_successful","successful"]){
      await navigate(`/confirmation-depot?automaticPayment=${id}&fixtureStatus=${status}`);
      await waitFor("document.querySelector('[data-saspay-phone]')?.textContent==='+2290190000000'");
      await neutral();
      await evaluate("document.querySelector('[data-deposit-language]').click()");
      await neutral();
      if(status==="pending")await screenshot("automatic-payment-neutral-copy");
    }
    for(const [oldKey,newKey,ident] of [
      ["saspay","automaticPayment",id],["saspayRequest","automaticRequest",requestId],
    ]){
      await call("Page.navigate",{url:await evaluate("location.origin")+`/confirmation-depot?${oldKey}=${ident}`});
      await waitFor(`location.search.includes(${JSON.stringify(newKey+"="+ident)}) &&
        document.querySelector('[data-saspay-phone]')?.textContent==='+2290190000000'`);
      await neutral();
    }
    for(const language of ["fr","en"]){
      await evaluate(`if(document.documentElement.lang!==${JSON.stringify(language)})window.depositI18n.toggle()`);
      await evaluate(`(() => {document.querySelector('#copy-fixture')?.remove();
        const form=document.createElement('form');form.id='copy-fixture';
        form.innerHTML='<div class="submit-rail"></div><button type="button">Test</button><p role="status"></p>';
        document.querySelector('[data-deposit-content]').append(form);
        window.__copyFields=window.sasPay.fields(form,'live');
        window.__copyFields.select({provider:'saspay',requiresOtp:true,
          otpInstructions:'SasPay : code temporaire — jamais votre PIN'});
        window.__paymentCopyReject=true;})()`);
      assert(!await evaluate("/saspay/i.test(document.querySelector('[data-saspay-otp-instructions]').textContent)"));
      await evaluate(`window.sasPay.start({
        draft:{amount_fcfa:2000,operator:'mtn_bj',phone:'0190000000'},customer:{},
        save:()=>true,button:document.querySelector('#copy-fixture button'),
        status:document.querySelector('#copy-fixture [role=status]'),fields:window.__copyFields
      })`);
      const message=await evaluate("document.querySelector('#copy-fixture [role=status]').textContent");
      assert(message.includes(language==="fr"?"service de paiement":"payment service"),message);
      await neutral();
    }
    assert.equal(await evaluate(`window.sasPay.trackingUrl(${JSON.stringify(id)})`),
      `/confirmation-depot?automaticPayment=${id}`);
    assert.equal(await evaluate(`window.sasPay.trackingUrl(${JSON.stringify(requestId)},true)`),
      `/confirmation-depot?automaticRequest=${requestId}`);
    console.log("PASS: neutral visible FR/EN copy across six statuses, external OTP instructions/errors, neutral tracking URLs and both legacy aliases; no provider payment sent.");
  } finally {
    await call("Page.removeScriptToEvaluateOnNewDocument",{identifier:script.identifier});
  }
};

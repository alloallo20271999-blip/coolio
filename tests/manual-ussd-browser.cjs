const assert = require("node:assert/strict");

module.exports = async ({call, evaluate, navigate, waitFor, screenshot}) => {
  // Public merchant fixtures only. No payment, tel: navigation, or credit call.
  if (!process.argv.includes("--senegal-wave")) for (const template of [
    "*436*1*1*1*account*amount#",
    "*436*1*1*1*{account}*{amount}#",
    " *436*1*1*1*{receiverNumber}*{amount}# ",
    "*436*1*1*1*96900000*2500#",
    "javascript:alert(1)",
  ]) {
    const valid = template !== "javascript:alert(1)";
    const injected = await call("Page.addScriptToEvaluateOnNewDocument", {source: `
      sessionStorage.setItem('shineray-deposit-draft',JSON.stringify({
        amount_fcfa:2500,channel:1,operator:'ussd-fixture',
        phone:'97000000',country_code:'+227',created_at:Date.now()
      }));
      const originalFetch=window.fetch.bind(window);
      window.fetch=(url, options)=>{
        if(url==='/api/payment-channels/me')return Promise.resolve(new Response(JSON.stringify({
          countryCode:'+227',phoneLength:8,channels:[{
            id:'ussd-fixture',operatorName:'AIRTEL',receiverName:'Marchand test',
            receiverNumber:'96900000',ussdTemplate:${JSON.stringify(template)},provider:'manual'
          }]
        }),{status:200,headers:{'Content-Type':'application/json'}}));
        return originalFetch(url, options);
      };
    `});
    try {
      await navigate("/confirmation-depot");
      await waitFor("document.querySelector('[data-deposit-content]')?.getAttribute('aria-busy')==='false'");
      if (valid) {
        const code = "*436*1*1*1*96900000*2500#";
        assert.equal(await evaluate("document.querySelector('[data-ussd-code]').textContent"), code);
        assert.equal(await evaluate("document.querySelector('[data-deposit-dial]').getAttribute('href')"),
          `tel:${encodeURIComponent(code)}`);
        assert.equal(await evaluate("document.querySelector('[data-copy=ussd]').disabled"), false);
        assert.equal(await evaluate("document.querySelector('.signature-code-wrap').hidden"), false);
        for (const width of [320,390,472]) {
          await call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:true});
          assert(await evaluate("document.documentElement.scrollWidth<=innerWidth+1"));
        }
        if (template.includes("*account*")) await screenshot("narke-niger-manual-ussd");
      } else {
        assert.equal(await evaluate("document.querySelector('.signature-code-wrap').hidden"), true);
        assert(await evaluate("document.querySelector('[data-manual-transfer]').textContent.length>0"));
      }
    } finally {
      await call("Page.removeScriptToEvaluateOnNewDocument",{identifier:injected.identifier});
    }
  }
  const draft = JSON.stringify({
    amount_fcfa: 3000, channel: 1, operator: "wave-sn-fixture",
    phone: "444294512", country_code: "+221", created_at: Date.now(),
  });
  const configuration = JSON.stringify({
    countryCode: "+221", phoneLength: 9, automaticUnavailable: false,
    channels: [{
      id: "wave-sn-fixture", operatorName: "Wave", receiverName: "Marchand test",
      receiverNumber: "7700000000", ussdTemplate: "", provider: "manual",
    }],
  });
  const injected = await call("Page.addScriptToEvaluateOnNewDocument", {source: `
    sessionStorage.setItem("shineray-deposit-draft", ${JSON.stringify(draft)});
    const originalFetch=window.fetch.bind(window);
    window.__manualSubmissionCount=0;
    const json=value=>new Response(JSON.stringify(value),{status:200,headers:{"Content-Type":"application/json"}});
    window.fetch=(input,options={})=>{
      const url=typeof input==="string"?input:input.url;
      if(url==="/api/me")return Promise.resolve(json({id:"senegal-manual-fixture"}));
      if(url==="/api/payment-channels/me")return Promise.resolve(json(${configuration}));
      if(url==="/api/manual-deposits"&&options.method==="POST"){
        window.__manualSubmissionCount+=1;
        return Promise.resolve(json({deposit:{reference:"MAN-fixture"}}));
      }
      return originalFetch(input,options);
    };
  `});
  try {
    await navigate("/choisir-operateur?mode=manual");
    await waitFor("document.querySelector('[data-deposit-content]')?.getAttribute('aria-busy')==='false'");
    assert.equal(await evaluate("document.querySelector('[data-deposit-prefix]').textContent"), "+221");
    assert.equal(await evaluate("document.querySelector('#deposit-phone-warning').textContent.includes('9 chiffres')"), true);
    assert.equal(await evaluate("document.querySelector('.saspay-customer-fields')?.nextElementSibling?.matches('[type=\"submit\"]')"), true);
    const waveCard = await evaluate(`(() => {
      const choice = document.querySelector('.deposit-operator-choice').getBoundingClientRect();
      const button = document.querySelector('.deposit-operator').getBoundingClientRect();
      const check = document.querySelector('.deposit-check').getBoundingClientRect();
      return { choiceW: Math.round(choice.width), buttonW: Math.round(button.width), checkW: Math.round(check.width), checkInside: check.right <= button.right + 1 };
    })()`);
    assert(waveCard.choiceW > 200 && Math.abs(waveCard.choiceW - waveCard.buttonW) <= 2, JSON.stringify(waveCard));
    assert(waveCard.checkW >= 32 && waveCard.checkW <= 36 && waveCard.checkInside, JSON.stringify(waveCard));
    await screenshot("senegal-wave-operator");
    await evaluate(`document.querySelector('#deposit-phone').value='4442945120';document.querySelector('#deposit-operator-form').requestSubmit()`);
    assert.equal(await evaluate("document.querySelector('#deposit-phone-status').textContent.includes('9 chiffres')"), true);
    assert.equal(await evaluate("location.pathname"), "/choisir-operateur");
    await evaluate(`document.querySelector('#deposit-phone').value='444294512';document.querySelector('#deposit-operator-form').requestSubmit()`);
    await waitFor("location.pathname==='/confirmation-depot'");
    await waitFor("document.querySelector('[data-deposit-content]')?.getAttribute('aria-busy')==='false'");
    assert.equal(await evaluate("document.querySelector('[data-deposit-phone]').textContent"), "+221 444294512");
    assert.equal(await evaluate("document.querySelector('.lumen-wc-payer-note').textContent.includes('9 chiffres')"), true);
    assert.equal(await evaluate("document.querySelector('[data-deposit-status]').textContent.includes('Impossible de charger votre compte')"), false);
    assert.equal(await evaluate("document.querySelector('[data-deposit-result]').disabled"), false);
    assert.equal(await evaluate("window.__manualSubmissionCount"), 0);
    const infoBox = await evaluate("document.querySelector('.lumen-wc-important').getBoundingClientRect().height");
    assert(infoBox < 260, `Important info card should not have an oversized empty gap (${infoBox}px)`);
    await call("Emulation.setDeviceMetricsOverride", { width: 472, height: 1120, deviceScaleFactor: 1, mobile: true });
    await screenshot("senegal-wave-confirmation");
  } finally {
    await call("Page.removeScriptToEvaluateOnNewDocument",{identifier:injected.identifier});
  }
  console.log("PASS: Niger manual USSD and Senegal Wave; nine digits accepted, ten rejected, confirmation uses nine digits and does not show a false account error; no payment initiated.");
};

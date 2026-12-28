const assert = require("node:assert/strict");

module.exports = async ({call,evaluate,waitFor,navigate,screenshot}) => {
  const amounts=[2000,6000,15000,40000,80000];
  const setAmount=async amount=>evaluate(`(()=>{
    const input=document.querySelector('#amount'); input.value='${amount}';
    input.dispatchEvent(new Event('input',{bubbles:true}));
  })()`);
  await navigate("/recharger");
  assert.match(await evaluate("document.querySelector('link[rel=icon]').getAttribute('href')"),/v=sct-1/);
  const icons=await evaluate(`(async()=>{
    const statuses=await Promise.all(['/favicon.ico','/favicon.png','/apple-touch-icon.png']
      .map(async url=>(await fetch(url)).status));
    const manifest=await(await fetch('/manifest.webmanifest')).json();
    const img=new Image(); img.src='/favicon.png?v=sct-1'; await img.decode();
    const canvas=document.createElement('canvas'); canvas.width=img.naturalWidth; canvas.height=img.naturalHeight;
    const context=canvas.getContext('2d'); context.drawImage(img,0,0);
    const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
    let white=0;
    for(let i=0;i<pixels.length;i+=4) if(pixels[i]>200&&pixels[i+1]>200&&pixels[i+2]>200) white++;
    return {statuses,width:img.naturalWidth,height:img.naturalHeight,white,manifest};
  })()`);
  assert.deepEqual(icons.statuses,[200,200,200]);
  assert.equal(icons.width,64); assert.equal(icons.height,64);
  assert(icons.white>40,"The SCT favicon must include a readable white mark");
  assert(icons.manifest.icons.every(icon=>icon.src.endsWith('?v=sct-1')));
  assert.equal(await evaluate("document.querySelector('#amount').min"),"2000");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-amount-choice]')].map(e=>Number(e.dataset.amountChoice))"),amounts);
  for (const amount of amounts) {
    await evaluate(`document.querySelector('[data-amount-choice="${amount}"]').click()`);
    assert.equal(await evaluate("Number(document.querySelector('#amount').value)"),amount);
    assert.equal(await evaluate("document.querySelectorAll('[data-amount-choice][aria-pressed=true]').length"),1);
  }
  await setAmount(3555);
  assert.equal(await evaluate("document.querySelectorAll('[data-amount-choice][aria-pressed=true]').length"),0);
  await setAmount(2500);
  assert.equal(await evaluate("document.querySelectorAll('[data-amount-choice][aria-pressed=true]').length"),0);
  for (const width of [320,390,393,430,472,768,1280]) {
    await call("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:width<700});
    await waitFor("[...document.images].every(i=>i.complete&&i.naturalWidth>0)");
    await waitFor("document.getAnimations().every(a=>a.effect.getComputedTiming().iterations===Infinity||a.playState==='finished')");
    assert(await evaluate("document.body.classList.contains('btl-recharge-page')"));
    assert(await evaluate("document.documentElement.scrollWidth<=innerWidth+1"),`Overflow at ${width}`);
    assert(await evaluate("parseFloat(getComputedStyle(document.querySelector('.recharge-amount')).borderBottomWidth)>=1"),"Amount field boundary must remain visible");
    assert(await evaluate(`(()=>{
      const title=document.querySelector('.finance-header h1').getBoundingClientRect();
      const header=document.querySelector('.finance-header').getBoundingClientRect();
      return Math.abs((title.left+title.width/2)-(header.left+header.width/2))<2 &&
        header.height===64;
    })()`),"Page title must remain centered in the header");
    assert(await evaluate("[...document.querySelectorAll('[data-amount-choice],[data-channel-choice]')].every(e=>e.scrollWidth<=e.clientWidth+1)"),`Clipped choice at ${width}`);
    assert.equal(await evaluate("document.querySelectorAll('.instructions li').length"),3);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.amount-options')).gridTemplateColumns.split(' ').length"),3);
    assert.equal(await evaluate("document.querySelector('[data-history-link]').getAttribute('href')"),"/historique-recharges");
    await evaluate("document.querySelector('#amount').focus()");
    assert(await evaluate(`(()=>{
      const s=getComputedStyle(document.querySelector('#amount'));
      return parseFloat(s.fontSize)>=16 && s.outlineStyle==='none' && s.boxShadow==='none';
    })()`),"Avoid iPhone input zoom and colored focus rings");
    await evaluate("document.querySelector('#amount').blur()");
    if(width===472||width===1280) await screenshot(`narke-recharge-${width}`);
  }
  await call("Emulation.setDeviceMetricsOverride",{width:472,height:1000,deviceScaleFactor:1,mobile:true});
  for (const amount of [0,300,1999,1999.5]) {
    await setAmount(amount);
    await evaluate("document.querySelector('[data-payment-action]').click()");
    assert.equal(await evaluate("location.pathname"),"/recharger");
    assert.equal(await evaluate("document.querySelector('#amount').getAttribute('aria-invalid')"),"true");
    assert(await evaluate("document.querySelector('[data-payment-status]').textContent.replace(/\\s/g,'').includes('2000')"));
  }
  await screenshot("narke-recharge-invalid");
  await evaluate("document.querySelector('[data-amount-choice=\"80000\"]').click()");
  assert.equal(await evaluate("document.querySelector('#amount').hasAttribute('aria-invalid')"),false);
  assert.equal(await evaluate("document.querySelector('[data-payment-status]').textContent"),"");
  await evaluate("document.querySelector('[data-channel-choice=\"1\"]').click()");
  assert.equal(await evaluate("document.querySelector('[data-channel-choice=\"1\"]').getAttribute('aria-pressed')"),"true");
  await setAmount(3555);
  await evaluate("document.querySelector('[data-payment-action]').click()");
  await waitFor("location.pathname==='/choisir-operateur' && document.querySelector('[data-deposit-content]')?.getAttribute('aria-busy')==='false'");
  assert.equal(await evaluate("new URLSearchParams(location.search).get('amount')"),"3555");
  assert.equal(await evaluate("new URLSearchParams(location.search).get('channel')"),"1");
  assert.deepEqual(await evaluate("(()=>{const d=JSON.parse(sessionStorage.getItem('shineray-deposit-draft'));return [d.amount_fcfa,d.channel]})()"),[3555,1]);
  await navigate("/recharger");
  assert.equal(await evaluate("document.querySelector('#amount').value"),"3555");
  assert.equal(await evaluate("document.querySelector('[data-channel-choice=\"1\"]').getAttribute('aria-pressed')"),"true");
  await setAmount(2500);
  await evaluate("document.querySelector('[data-channel-choice=\"2\"]').click();document.querySelector('[data-payment-action]').click()");
  await waitFor("location.pathname==='/choisir-operateur' && document.querySelector('[data-deposit-content]')?.getAttribute('aria-busy')==='false'");
  assert.equal(await evaluate("new URLSearchParams(location.search).get('amount')"),"2500");
  assert.equal(await evaluate("new URLSearchParams(location.search).get('channel')"),"2");
  await navigate("/recharger");
  assert.equal(await evaluate("document.querySelector('#amount').value"),"2500");
  assert.equal(await evaluate("document.querySelectorAll('[data-amount-choice][aria-pressed=true]').length"),0);
  await call("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  assert(await evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"));
  console.log("PASS: Scooter recharge at seven widths, five current presets, 2,000-FCFA minimum validation, both channel routes and draft restoration; no payment submitted.");
};

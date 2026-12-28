const assert = require("node:assert/strict");
const { randomInt } = require("node:crypto");

module.exports = async ({ call, evaluate, waitFor, navigate, screenshot, trackUser }) => {
  const phone = "9" + String(randomInt(1e7)).padStart(7, "0");
  const result = await evaluate(`fetch('/api/auth/register',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({country_code:'+228',phone:${JSON.stringify(phone)},
      password:'notification-browser-test-password',referral_code:''})
  }).then(async r=>({status:r.status,body:await r.json()}))`);
  assert.equal(result.status, 201);
  trackUser(result.body.user.id);
  for (const [width, height] of [[390,844],[1280,1024],[320,568]]) {
    await call("Emulation.setDeviceMetricsOverride", {
      width, height, deviceScaleFactor:1, mobile:width < 600,
    });
    await navigate("/accueil");
    await waitFor("document.querySelector('.platform-notification-dialog[open] .notice-list')");
    assert.equal(await evaluate("document.querySelectorAll('.notice-list li').length"), 8);
    assert.equal(await evaluate("document.querySelectorAll('.platform-notification-dialog a[target=_blank]').length"), 4);
    const expectedLinks = [
      "https://t.me/+bowwVWHmZF83N2Y0",
    ];
    assert.deepEqual(await evaluate(
      "[...document.querySelectorAll('.notification-telegram a')].map(a=>a.href)"), expectedLinks);
    assert.equal(await evaluate(
      "document.querySelector('.notice-list a').href"), "https://t.me/ebikeproser");
    assert(await evaluate("document.querySelector('.notice-bonus-strip').innerText.includes('2 000 FCFA')"));
    const geometry = await evaluate(`(() => {
      const d=document.querySelector('.platform-notification-dialog'), r=d.getBoundingClientRect();
      const banner=document.querySelector('.notice-banner');
      return {fits:r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight,
        bannerHeight:banner.getBoundingClientRect().height,
        closeVisible:document.querySelector('.notification-actions button').getBoundingClientRect().bottom<=innerHeight,
        overflow:d.scrollWidth>d.clientWidth+1,
        cardWidth:document.querySelector('.notification-card').getBoundingClientRect().width,
        width:r.width,height:r.height,centerX:r.left+r.width/2,centerY:r.top+r.height/2,
        copyHeight:document.querySelector('.notification-copy').clientHeight,
        copyScrollHeight:document.querySelector('.notification-copy').scrollHeight,
        copyFits:document.querySelector('.notification-copy').scrollHeight<=document.querySelector('.notification-copy').clientHeight+1};
    })()`);
    assert(geometry.fits, JSON.stringify(geometry));
    assert(!geometry.overflow, JSON.stringify(geometry));
    assert(geometry.bannerHeight >= (width < 600 ? 70 : 100), JSON.stringify(geometry));
    assert(geometry.closeVisible, JSON.stringify(geometry));
    if (width > 1000) assert(geometry.cardWidth > 700, JSON.stringify(geometry));
    if (width < 600) {
      assert(geometry.width <= width*.91 && geometry.height <= height*.85, JSON.stringify(geometry));
      assert(Math.abs(geometry.centerX-width/2)<2 && Math.abs(geometry.centerY-height/2)<2, JSON.stringify(geometry));
      if (height >= 800) {
        await screenshot(`ebike-notification-${width}`);
        assert(await evaluate(`(() => {
          const copy=document.querySelector('.notification-copy');
          return copy.scrollHeight<=copy.clientHeight+1 || /auto|scroll/.test(getComputedStyle(copy).overflowY);
        })()`), "Notification text must remain scrollable");
      }
    }
    await screenshot(`ebike-notification-${width}`);
    for (const selector of [".notice-top-close", ".notification-actions button"]) {
      await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
      assert.equal(await evaluate("document.querySelector('.platform-notification-dialog').open"), false);
      await evaluate("document.querySelector('[data-notification-open]').click()");
      await waitFor("document.querySelector('.platform-notification-dialog').open");
    }
    await call("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
    await call("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
    await waitFor("!document.querySelector('.platform-notification-dialog').open");
  }
  await navigate("/service-client");
  assert.deepEqual(await evaluate(
    "[...document.querySelectorAll('.reference-contact-list a')].map(a=>a.href)"), [
      "https://t.me/ebikeproser",
      "https://t.me/+bowwVWHmZF83N2Y0",
    ]);
  assert(await evaluate("document.documentElement.scrollWidth<=innerWidth+1"));
  await screenshot("ebike-service-contacts");
  await navigate("/recharger");
  assert.equal(await evaluate("document.querySelector('#amount').min"), "2000");
  await evaluate(`document.querySelector('#amount').value='1999';document.querySelector('[data-payment-action]').click()`);
  assert(await evaluate("document.querySelector('[data-payment-status]').innerText.replace(/\\s/g,'').includes('2000')"));
  await evaluate(`document.querySelector('[data-amount-choice=\"2000\"]').click()`);
  assert.equal(await evaluate("document.querySelector('#amount').value"), "2000");
  await screenshot("ebike-deposit-2000");
  console.log("PASS: popup at 320/390/1280px, Telegram group and support without WhatsApp links, service contacts, closings, 1999 rejected and 2000 preset selectable.");
};

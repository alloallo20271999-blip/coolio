const assert = require("node:assert/strict");

module.exports = async ({call, evaluate, navigate, waitFor, screenshot}) => {
  const group = "https://t.me/+bowwVWHmZF83N2Y0";
  const support = "https://t.me/ebikeproser";
  for (const width of [320, 390, 472]) {
    await call("Emulation.setDeviceMetricsOverride", {width, height:844, deviceScaleFactor:1, mobile:true});
    await navigate("/accueil");
    await waitFor("Boolean(document.querySelector('.platform-notification-dialog[open]'))");
    const popup = await evaluate(`(() => {
      const d=document.querySelector('.platform-notification-dialog');
      const close=d.querySelector('[data-notification-close]').getBoundingClientRect();
      return {text:d.textContent, links:[...d.querySelectorAll('a')].map(a=>({
        text:a.textContent, href:a.href, target:a.target, rel:a.rel
      })), fits:document.documentElement.scrollWidth<=innerWidth && close.bottom<=innerHeight};
    })()`);
    assert(popup.text.includes("2 000 FCFA"));
    assert(popup.text.includes("toutes les 24 heures après l’achat"));
    assert(popup.text.includes("09 h à 18 h"));
    assert(!popup.text.includes("références non activées"));
    assert(!popup.text.includes("à tout moment"));
    assert(!popup.text.includes("Chaîne Telegram"));
    assert.deepEqual(popup.links.map(a=>a.href), [support, group]);
    assert(!/whats.?app/i.test(popup.text));
    assert(popup.links.every(a=>a.target==="_blank" && a.rel.includes("noopener")));
    assert(popup.fits, "Popup fits screen");
    if (width === 390) await screenshot("iveco-notification-contacts");
    await evaluate("document.querySelector('[data-notification-close]').click()");
    await navigate("/service-client");
    await waitFor("document.querySelectorAll('.reference-contact[href]').length===2");
    const contacts = await evaluate(`({
      links:[...document.querySelectorAll('.reference-contact')].map(a=>a.href),
      text:document.body.textContent,
      fits:document.documentElement.scrollWidth<=innerWidth
    })`);
    assert.deepEqual(contacts.links, [support, group]);
    assert(!/whats.?app/i.test(contacts.text));
    assert(contacts.text.includes("@ebikeproser"));
    assert(!contacts.text.includes("Contact indisponible"));
    assert(!contacts.text.includes("Chaîne Telegram"));
    assert(contacts.fits, "Contacts fit screen");
    if (width === 390) await screenshot("iveco-service-contacts");
  }
  console.log("PASS: no WhatsApp mentions or links; Telegram group and support preserved in popup and service page; minimum 2000; no overflow at320/390/472px. External destinations were not contacted.");
};

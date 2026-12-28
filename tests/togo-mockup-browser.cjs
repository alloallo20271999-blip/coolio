/* Isolated design preview: never calls a payment API or changes account data.
   Run with Node >=22 and the sandbox workflow running. */
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const profile = fs.mkdtempSync("/tmp/togo-mockup-");
const browser = spawn("chromium", ["--headless", "--no-sandbox", "--disable-dev-shm-usage", "--remote-debugging-port=9243", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
let socket;
(async () => {
  let tabs;
  for (let i = 0; i < 80; i++) {
    try { tabs = await (await fetch("http://127.0.0.1:9243/json/list")).json(); if (tabs.length) break; } catch {}
    await pause(100);
  }
  socket = new WebSocket(tabs.find(t => t.type === "page").webSocketDebuggerUrl);
  await new Promise(resolve => socket.addEventListener("open", resolve, { once: true }));
  let id = 0;
  const pending = new Map();
  const errors = [];
  socket.addEventListener("message", event => {
    const msg = JSON.parse(event.data);
    if (msg.id) { pending.get(msg.id)?.(msg); pending.delete(msg.id); }
    if (msg.method === "Runtime.exceptionThrown") errors.push(msg.params.exceptionDetails.text);
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const next = ++id;
    pending.set(next, msg => msg.error ? reject(msg.error) : resolve(msg.result));
    socket.send(JSON.stringify({ id: next, method, params }));
  });
  const run = async expression => {
    const result = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    assert(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  await call("Runtime.enable");
  await call("Page.enable");
  await call("Emulation.setDeviceMetricsOverride", { width: 390, height: 740, deviceScaleFactor: 1, mobile: true });
  await call("Page.navigate", { url: "http://127.0.0.1:23636/__mockup/preview/togo-payment/Phone" });
  for (let i = 0; i < 80; i++) { if (await run("!!document.querySelector('#tp-phone')")) break; await pause(100); }
  assert(await run("document.querySelector('.tp-next').disabled"));
  await run(`(() => { const el=document.querySelector('#tp-phone'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'90123456'); el.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await pause(80);
  assert.equal(await run("document.querySelector('.tp-next').disabled"), false);
  await run("document.querySelector('.tp-next').click()");
  await pause(80);
  assert(await run("document.querySelector('.tp-content').textContent.includes('90123456')"));
  assert(await run("document.querySelector('.tp-finish').disabled"));
  await run("document.querySelector('.tp-demo-toggle').click()");
  await pause(80);
  assert.equal(await run("document.querySelector('.tp-finish').disabled"), false);
  await run("document.querySelector('.tp-finish').click()");
  await pause(80);
  assert(await run("document.querySelector('.tp-status').textContent.includes('Aucun paiement envoyé ni solde crédité')"));
  await run("document.querySelector('.tp-edit-button').click()");
  await pause(90);
  assert.equal(await run("document.activeElement.id"), "tp-phone");
  assert.equal(await run("document.querySelector('#tp-phone').value"), "90123456");
  await run("document.querySelector('.tp-close').click()");
  await pause(60);
  await run("document.querySelectorAll('.tp-amount-option')[1].click()");
  await pause(60);
  await run("document.querySelector('.tp-start-submit').click()");
  await pause(60);
  assert(await run("!!document.querySelector('#tp-phone')"));
  assert.equal(await run("document.querySelector('.tp-amount-value strong').textContent.replace(/\\D/g,'')"), "5000");
  for (const width of [320, 390, 1280]) {
    await call("Emulation.setDeviceMetricsOverride", { width, height: 740, deviceScaleFactor: 1, mobile: true });
    await pause(60);
    assert(await run("document.documentElement.scrollWidth<=innerWidth"), `overflow at ${width}`);
  }
  assert.deepEqual(errors, []);
  console.log("PASS: phone validation, navigation, retained phone/amount, edit focus, unconfigured guard, explicit demo acknowledgement, responsive widths; no payments initiated.");
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
  socket?.close();
  const exited = new Promise(resolve => browser.once("exit", resolve));
  browser.kill("SIGTERM");
  await Promise.race([exited, pause(3000)]);
  await pause(300);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

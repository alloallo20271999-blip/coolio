/* Run with: node --experimental-websocket tests/auth-height-browser.cjs
   CSS regression check. Auth responses are intercepted in the browser:
   no accounts are created and no authentication requests reach the server. */
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "auth-height-"));
  const chrome = spawn("chromium", [
    "--headless", "--no-sandbox", "--disable-dev-shm-usage",
    "--remote-debugging-port=9241", `--user-data-dir=${profile}`, "about:blank",
  ], { stdio: "ignore" });
  let socket;
  try {
    let targets;
    for (let i = 0; i < 80; i++) {
      try {
        targets = await (await fetch("http://127.0.0.1:9241/json")).json();
        if (targets.length) break;
      } catch {}
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    socket = new WebSocket(targets.find(target => target.type === "page").webSocketDebuggerUrl);
    await new Promise(resolve => socket.addEventListener("open", resolve, { once: true }));
    let id = 0;
    const pending = new Map();
    socket.addEventListener("message", ({ data }) => {
      const message = JSON.parse(data);
      const callback = pending.get(message.id);
      if (callback) {
        pending.delete(message.id);
        message.error ? callback.reject(message.error) : callback.resolve(message.result);
      }
    });
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async expression => {
      const result = await call("Runtime.evaluate", {
        expression, returnByValue: true, awaitPromise: true,
      });
      if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
      return result.result.value;
    };
    const waitFor = async expression => {
      for (let i = 0; i < 100; i++) {
        if (await evaluate(expression)) return;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      throw new Error(`Timed out: ${expression}`);
    };
    const base = `https://${process.env.REPLIT_DEV_DOMAIN}`;
    const dimensions = `(() => ({ height: document.documentElement.scrollHeight,
      width: document.documentElement.scrollWidth, overlay: document.querySelector(".auth-submit-loading") }))()`;
    await call("Page.enable");
    for (const [width, height] of [[320, 568], [390, 844], [1280, 800]]) {
      await call("Emulation.setDeviceMetricsOverride", {
        width, height, deviceScaleFactor: 1, mobile: width < 600,
      });
      for (const route of ["/connexion", "/inscription"]) {
        await call("Page.navigate", { url: base + route });
        await waitFor(`location.pathname === ${JSON.stringify(route)}
          && document.readyState === "complete" && typeof window.submitAuthForm === "function"`);
        await evaluate("document.fonts.ready.then(() => true)");
        const before = await evaluate(dimensions);
        assert.equal(before.overlay, null, "Authentication pages must not create a loading overlay");
        assert(before.width <= width, "No horizontal overflow");
        await evaluate(`(() => {
          const original = window.fetch.bind(window);
          window.fetch = (url, options) => String(url).startsWith("/api/auth/")
            ? new Promise(resolve => { window.rejectTestAuth = () => resolve(new Response(
                JSON.stringify({error:"Erreur de test sans requête serveur"}),
                {status:400, headers:{"Content-Type":"application/json"}}
              )); })
            : original(url, options);
          const form = document.querySelector("[data-auth-form]");
          form.elements.phone.value = "0190123456";
          form.elements.password.value = "test-layout-password";
          const confirmation = document.querySelector("#signup-confirm");
          if (confirmation) confirmation.value = form.elements.password.value;
          form.elements.phone.focus();
          form.elements.password.focus();
          form.requestSubmit();
        })()`);
        await waitFor("document.querySelector('[data-auth-form]').getAttribute('aria-busy')==='true'");
        const during = await evaluate(dimensions);
        assert.equal(during.height, before.height, "Submitting must not lengthen the page");
        assert.equal(during.width, before.width);
        assert.equal(during.overlay, null);
        assert(await evaluate("document.querySelector('button[type=submit]').disabled"));
        await evaluate("window.rejectTestAuth()");
        await waitFor("document.querySelector('.demo-notice').textContent.includes('Erreur de test')");
        const after = await evaluate(dimensions);
        assert(after.height <= before.height + 90, "Only the error text may add height");
        assert(await evaluate("!document.querySelector('button[type=submit]').disabled"));
        console.log(JSON.stringify({ route, viewport: [width, height],
          heights: [before.height, during.height, after.height], overlay: "removed" }));
      }
    }
    console.log("PASS: login and registration height, focus, submission and error recovery at three sizes.");
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    socket?.close();
    chrome.kill("SIGTERM");
    await new Promise(resolve => chrome.exitCode !== null ? resolve() : chrome.once("exit", resolve));
    try {
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    } catch (error) {
      console.warn(`Temporary browser profile could not be removed: ${error.code}`);
    }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

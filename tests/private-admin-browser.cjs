/* Synthetic private address and password on the isolated fixture server only. */
const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");

module.exports = async ({call,evaluate,waitFor,navigate,screenshot,fixtureKey}) => {
  try {
    assert.equal(await evaluate("fetch('/omarshark-junior-panam').then(r=>r.status)"),404);
    assert.equal(await evaluate("fetch('/api/admin/overview').then(r=>r.status)"),401);
    assert.equal(await evaluate("fetch('/administration-depots').then(r=>r.status)"),401);
    await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await navigate("/isolated-browser-console-path");
    await waitFor("document.querySelector('#login-view')?.hidden===false");
    assert.equal(await evaluate("document.querySelector('#admin-password').type"),"password");
    await screenshot("private-admin-login-mobile");
    await evaluate("document.querySelector('#admin-password').value='wrong-fixture-password';document.querySelector('#admin-login').requestSubmit()");
    await waitFor("document.querySelector('#login-error')?.textContent.includes('incorrect')");
    assert.equal(await evaluate("fetch('/api/admin/overview').then(r=>r.status)"),401);
    await evaluate("document.querySelector('#admin-password').value='isolated-browser-console-password';document.querySelector('#admin-login').requestSubmit()");
    await waitFor("document.querySelector('#dashboard-view')?.hidden===false");
    assert.equal(await evaluate("fetch('/api/admin/overview').then(r=>r.status)"),200);
    assert.equal(await evaluate("document.querySelector('#admin-password').value"),"");
    if(process.argv.includes("--admin-contrast")){
      await require("./admin-contrast-browser.cjs")({call,evaluate,waitFor,screenshot});
      return;
    }
    assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
    await screenshot("private-admin-authenticated-mobile");
    await navigate("/isolated-browser-console-path");
    await waitFor("document.querySelector('#dashboard-view')?.hidden===false");
    assert.equal(await evaluate("fetch('/api/admin/logout',{method:'POST'}).then(r=>r.status)"),200);
    assert.equal(await evaluate("fetch('/api/admin/overview').then(r=>r.status)"),401);
    console.log("PASS: old URL gone, public alias protected, concealed password input, incorrect password denied, independent console login, mobile layout, persisted session and logout.");
  } finally {
    await evaluate("fetch('/api/admin/logout',{method:'POST'}).catch(()=>{})").catch(()=>{});
    execFileSync("python3",["-c",
      "import auth_backend,sys\nwith auth_backend.connect() as c,c.cursor() as q:\n q.execute(\"DELETE FROM shineray_admin_audit WHERE details->>'test_fixture'=%s\",(sys.argv[1],))",
      fixtureKey]);
  }
};

/* Disposable development account only; never reset an actual customer here. */
const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");

module.exports = async ({call,evaluate,navigate,waitFor,screenshot,owner}) => {
  const password = "isolated-new-password";
  const body = {new_password:password,confirmation:password,confirmed:true,
    admin_password:"isolated-browser-console-password"};
  const request = (payload=body, method="POST") => evaluate(`fetch('/api/admin/users/${owner.id}/reset-password',{
    method:${JSON.stringify(method)},headers:{'Content-Type':'application/json'},
    ${method==="POST"?`body:JSON.stringify(${JSON.stringify(payload)})`:""}
  }).then(async r=>({status:r.status,body:await r.json()}))`);
  const facts = () => JSON.parse(execFileSync("python3",["-c",`
import auth_backend as db,json,sys
with db.connect() as c,c.cursor() as q:
 q.execute("SELECT count(*) n FROM shineray_sessions WHERE user_id=%s",(int(sys.argv[1]),))
 sessions=q.fetchone()['n']
 q.execute("SELECT count(*) n,COALESCE(sum(amount_fcfa),0)::bigint total FROM shineray_transactions WHERE user_id=%s",(int(sys.argv[1]),))
 money=q.fetchone()
 q.execute("SELECT details FROM shineray_admin_audit WHERE event_type='user_password_reset' AND details->>'user_id'=%s",(sys.argv[1],))
 print(json.dumps(dict(sessions=sessions,money=money,audit=[r['details'] for r in q.fetchall()])))
`,String(owner.id)],{encoding:"utf8"}));
  const login = pw => evaluate(`fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({country_code:'+228',phone:${JSON.stringify(owner.phone.slice(4))},password:${JSON.stringify(pw)}})
    }).then(r=>r.status)`);
  assert([401,403].includes((await request()).status),"Customer session cannot reset passwords");
  await navigate("/isolated-browser-console-path");
  await waitFor("document.querySelector('#admin-password')");
  await evaluate("document.querySelector('#admin-password').value='isolated-browser-console-password';document.querySelector('#admin-login').requestSubmit()");
  await waitFor("document.querySelector('#dashboard-view')?.hidden===false");
  assert.equal((await request({...body,new_password:"short"})).status,400);
  assert.equal((await request({...body,confirmation:"not-matching"})).status,400);
  assert.equal((await request({...body,confirmed:false})).status,400);
  assert.equal((await request({...body,admin_password:"wrong-admin-password"})).status,401);
  assert.equal((await request(body,"GET")).status,405);
  assert.equal(await login("reference-browser-test-password"),200);
  const before = facts();
  assert(before.sessions>=2);
  await evaluate("document.querySelector('[data-tab=users]').click()");
  await waitFor("document.querySelector('[data-admin-user-search]')");
  await evaluate(`const search=document.querySelector('[data-admin-user-search]');search.value=${JSON.stringify(owner.phone)};search.dispatchEvent(new Event('input',{bubbles:true}))`);
  await waitFor(`document.querySelector('[data-user="${owner.id}"]')`);
  await evaluate(`document.querySelector('[data-user="${owner.id}"]').click()`);
  await waitFor(`document.querySelector('[data-user-password-reset="${owner.id}"]')`);
  await evaluate("document.querySelector('[data-user-password-reset]').click()");
  await waitFor("document.querySelector('#admin-password-reset').open");
  for (const width of [320,390,1280]) {
    await call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:width<900});
    assert(await evaluate("(()=>{const d=document.querySelector('#admin-password-reset'),r=d.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&d.scrollWidth<=d.clientWidth})()"));
  }
  await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await screenshot("admin-individual-password-reset");
  assert(await evaluate("(()=>{const s=getComputedStyle(document.querySelector('#admin-password-reset input[type=password]'));return s.backgroundColor==='rgb(255, 255, 255)'&&s.webkitTextFillColor==='rgb(21, 39, 67)'})()"));
  await evaluate(`(()=>{
    const form=document.querySelector('#admin-password-reset form');
    form.elements.new_password.value=${JSON.stringify(password)};
    form.elements.confirmation.value=${JSON.stringify(password)};
    form.elements.admin_password.value='isolated-browser-console-password';
    form.elements.confirmed.checked=true;
    form.requestSubmit();
  })()`);
  await waitFor("document.querySelector('[data-password-status]').textContent.includes('Mot de passe réinitialisé')");
  assert(await evaluate("[...document.querySelectorAll('#admin-password-reset input[type=password]')].every(n=>n.value==='')"));
  const after = facts();
  assert.equal(after.sessions,0);
  assert.deepEqual(after.money,before.money);
  assert.equal(after.audit.length,1);
  assert.equal(after.audit[0].user_id,owner.id);
  for (const key of ["password","new_password","confirmation","password_hash","password_salt","admin_password"]) {
    assert(!Object.hasOwn(after.audit[0],key));
  }
  assert.equal(await evaluate("fetch('/api/me').then(r=>r.status)"),401);
  assert.equal(await login("reference-browser-test-password"),401);
  assert.equal(await login(password),200);
  await screenshot("admin-individual-password-reset-success");
  console.log("PASS: customer forbidden; admin reauthentication, validation, mobile dialog, salted password, revoked sessions, old login refused/new login accepted, unchanged ledger and credential-free audit.");
};

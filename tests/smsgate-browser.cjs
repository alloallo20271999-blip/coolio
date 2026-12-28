const assert = require("node:assert/strict");
const {createHmac,randomUUID} = require("node:crypto");
const {execFileSync} = require("node:child_process");
const KEY = "isolated-fixture-signing-key-not-a-real-secret";

module.exports = async ({call,evaluate,waitFor,navigate,screenshot,base}) => {
  const prefix="smsgate-fixture-"+randomUUID();
  const endpoint=base+"/api/webhooks/smsgate";
  const anonymous=async(path)=>fetch(base+path).then(r=>r.status);
  const api=async(path)=>evaluate(`fetch(${JSON.stringify(path)}).then(async r=>({status:r.status,body:await r.json()}))`);
  const send=async(value,options={})=>{
    const raw=typeof value==="string"?value:JSON.stringify(value,null,2);
    const timestamp=String(Math.floor(Date.now()/1000)+(options.age||0));
    const signature=options.signature||createHmac("sha256",KEY).update(raw+timestamp).digest("hex");
    const response=await fetch(endpoint,{method:"POST",headers:{
      "Content-Type":options.contentType||"application/json","X-Timestamp":timestamp,
      "X-Signature":signature},body:raw});
    return{status:response.status,body:await response.json()};
  };
  const event={deviceId:prefix,event:"sms:received",id:prefix+"-event",
    webhookId:prefix+"-webhook",payload:{messageId:prefix+"-message",
      sender:"TEST-BENIN",recipient:null,simNumber:1,
      message:"Test SMSGate Bénin — aucune opération financière.",
      receivedAt:"2026-11-26T09:00:00+01:00",extraDiagnostic:"preserved"}};
  try{
    assert.equal(await anonymous("/api/admin/smsgate"),401);
    assert.equal((await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"})).status,401);
    await navigate("/isolated-browser-console-path");
    await waitFor("document.querySelector('#login-view')?.hidden===false");
    await evaluate("document.querySelector('#admin-password').value='isolated-browser-console-password';document.querySelector('#admin-login').requestSubmit()");
    await waitFor("document.querySelector('#dashboard-view')?.hidden===false");
    const baseline=(await api("/api/admin/smsgate")).body.stats;
    const start=Date.now();
    const first=await send(event);
    assert.equal(first.status,200);
    assert.equal(first.body.duplicate,false);
    assert(Date.now()-start<10000,"Acknowledgement must not wait for any processing");
    assert.equal((await send(event)).body.duplicate,true);
    assert.equal((await send({...event,id:prefix+"-new-envelope"})).body.duplicate,true);
    const concurrent=await Promise.all([send(event),send(event),send(event)]);
    assert(concurrent.every(result=>result.status===200&&result.body.duplicate));
    assert.equal((await send({...event,deviceId:prefix+"-second-device"})).body.duplicate,false);
    assert.equal((await send({...event,event:"system:ping",id:prefix+"-ping",payload:{health:{status:"ok"}}})).status,200);
    const xss={...event,id:prefix+"-xss",payload:{...event.payload,messageId:prefix+"-xss-message",
      message:'<img src=x onerror="window.smsgateExecuted=true"> Test non sensible.'}};
    assert.equal((await send(xss)).status,200);
    assert.equal((await send(event,{signature:"0".repeat(64)})).status,401);
    assert.equal((await send(event,{age:-601})).status,401);
    assert.equal((await send(event,{age:601})).status,401);
    assert.equal((await send(event,{contentType:"text/plain"})).status,415);
    assert.equal((await send("not-json")).status,400);
    assert.equal((await send({message:"undocumented root shape"})).status,400);
    assert.equal((await send({...event,padding:"x".repeat(66000)})).status,413);
    const saved=(await api("/api/admin/smsgate?view=all")).body;
    const owned=saved.events.filter(row=>row.device_id.startsWith(prefix));
    assert.equal(owned.length,4);
    assert.equal(owned.filter(row=>row.status==="received").length,3);
    assert(Number(saved.stats.sms)>=Number(baseline.sms)+3);
    assert(Number(saved.stats.duplicates)>=Number(baseline.duplicates)+5);
    assert.equal(JSON.stringify(saved.configuration).includes(KEY),false);
    const original=owned.find(row=>row.event_id===event.id&&row.device_id===prefix);
    assert.equal(original.deliveries,6);
    assert.equal(await anonymous(`/api/admin/smsgate/events/${original.id}`),401);
    const detail=(await api(`/api/admin/smsgate/events/${original.id}`)).body;
    assert.equal(detail.raw_payload,JSON.stringify(event,null,2));
    assert.deepEqual(detail.payload_json,event);
    assert.equal((await api("/api/admin/smsgate?before=-1")).status,400);
    await evaluate("document.querySelector('[data-smsgate-tab]').click()");
    await waitFor("document.querySelectorAll('[data-smsgate-event]').length>=3");
    assert.equal(await evaluate("window.smsgateExecuted"),undefined);
    assert(await evaluate("document.querySelector('.smsgate-content').textContent.includes('<img')"));
    assert.equal(await evaluate("document.querySelector('.smsgate-card img')"),null);
    await evaluate("document.querySelector('.smsgate-card details').open=true");
    await waitFor("document.querySelector('.smsgate-card pre').textContent.includes('messageId')");
    assert.equal(await evaluate("window.smsgateExecuted"),undefined);
    for(const width of [320,390,1280]){
      await call("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<700});
      assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),`overflow at ${width}`);
      if(width===390){
        await evaluate("document.querySelector('.smsgate-panel').scrollIntoView({block:'start'})");
        await screenshot("smsgate-admin-mobile");
      }
    }
    await evaluate("document.querySelector('[data-tab=history]').click()");
    assert(await evaluate("document.querySelector('.smsgate-panel').hidden"));
    await evaluate("document.querySelector('[data-smsgate-tab]').click()");
    await waitFor("!document.querySelector('.smsgate-panel').hidden&&document.querySelector('[data-smsgate-event]')");
    await evaluate("document.querySelector('[data-smsgate-view]').value='all';document.querySelector('[data-smsgate-view]').dispatchEvent(new Event('change'))");
    await waitFor("document.querySelector('.smsgate-panel').textContent.includes('system:ping')");
    console.log("PASS: signed anonymous webhook, tampering/stale/oversized/malformed refusals, atomic duplicate and cross-device behavior, exact raw payload, authenticated admin, safe SMS rendering, three widths, no payment processing.");
  }finally{
    await evaluate("fetch('/api/admin/logout',{method:'POST'}).catch(()=>{})").catch(()=>{});
    execFileSync("python3",["-c","import auth_backend,sys\nwith auth_backend.connect() as c:\n c.execute('DELETE FROM shineray_smsgate_events WHERE device_id LIKE %s',(sys.argv[1]+'%',))",prefix]);
  }
};

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");

module.exports = async ({ userId, call, evaluate, navigate, waitFor, screenshot }) => {
  async function checkReadability() {
    await evaluate("document.fonts.ready");
    await waitFor("[...document.querySelectorAll('.mission-card')].every(n=>Number(getComputedStyle(n).opacity)===1)");
    const failures=await evaluate(`(()=>{
      const rgba=value=>{const a=value.match(/[\\d.]+/g)?.map(Number)||[];return [a[0]||0,a[1]||0,a[2]||0,a.length>3?a[3]:1];};
      const blend=(c,b)=>c.slice(0,3).map((v,i)=>v*c[3]+b[i]*(1-c[3]));
      const luminance=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
      const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
      const selectors=['.missions-intro h1','.intro-copy','.summary-label','[data-claimed-total]',
        '.mission-tab','.mission-title','.mission-description','.mission-metric strong',
        '.mission-metric span','.mission-action','.section-heading .eyebrow'];
      return selectors.flatMap(selector=>[...document.querySelectorAll(selector)].flatMap(node=>{
        const style=getComputedStyle(node);if(!node.getClientRects().length)return[];
        let backgrounds=[[255,255,255]],opacity=1;
        const ancestors=[];for(let p=node;p;p=p.parentElement)ancestors.unshift(p);
        for(const ancestor of ancestors){
          const s=getComputedStyle(ancestor);opacity*=Number(s.opacity);
          const color=rgba(s.backgroundColor);backgrounds=backgrounds.map(b=>blend(color,b));
          if(s.backgroundImage.includes('linear-gradient')){
            const stops=s.backgroundImage.match(/rgba?\\([^)]*\\)/g)||[];
            // A white image pixel is the conservative case beneath the dark hero overlay.
            if(stops.length)backgrounds=stops.map(c=>blend(rgba(c),[255,255,255]));
          }
        }
        const ink=rgba(style.color);ink[3]*=opacity;
        const contrast=Math.min(...backgrounds.map(bg=>ratio(blend(ink,bg),bg)));
        const large=parseFloat(style.fontSize)>=24||(parseFloat(style.fontSize)>=18.66&&Number(style.fontWeight)>=700);
        return contrast+0.01<(large?3:4.5)?[{selector,text:node.textContent.trim().slice(0,45),contrast}]:[];
      }));
    })()`);
    assert.deepEqual(failures,[],"Neutral mission text and disabled actions must remain readable");
  }
  await navigate("/equipe");
  await waitFor("document.querySelector('a[href=\"/tasks\"]')");
  assert.equal(await evaluate("document.querySelector('a[href=\"/tasks\"]').textContent.trim()"), "Centre des tâches ›");
  await navigate("/tasks");
  await waitFor("document.querySelectorAll('.mission-card').length === 3");
  assert.equal(await evaluate("document.querySelectorAll('.mission-action:not(:disabled)').length"), 0);
  await checkReadability();
  for(const width of [320,390,472,900]){
    await call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:width<500});
    assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
  }
  await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await screenshot("iveco-missions-invitations");
  await navigate("/missions-vip");
  await waitFor("document.querySelectorAll('.mission-card').length === 6");
  assert.equal(await evaluate("document.querySelectorAll('.mission-action:not(:disabled)').length"), 0);
  await checkReadability();
  execFileSync("python3", ["-c", `import auth_backend as db
from psycopg.types.json import Jsonb
with db.connect() as c,c.cursor() as cur:
 cur.execute("""INSERT INTO shineray_transactions
 (user_id,kind,label,amount_fcfa,provider_reference,details)
 VALUES (%s,'purchase','Mission browser purchase',-1,%s,%s)""",
 (${Number(userId)},'mission-browser:${Number(userId)}',Jsonb({'vip':4,'product_code':'VIP4'})))
`]);
  await navigate("/missions-vip");
  await waitFor("document.querySelectorAll('.mission-action:not(:disabled)').length === 1");
  await checkReadability();
  const before = await evaluate("(async()=> (await (await fetch('/api/me')).json()).balance_fcfa)()");
  await evaluate("document.querySelector('.mission-action:not(:disabled)').click()");
  await waitFor("document.querySelector('.mission-card .mission-action').textContent === 'Réclamé'");
  await checkReadability();
  assert.equal(await evaluate("(async()=> (await (await fetch('/api/me')).json()).balance_fcfa)()"), before+500);
  assert.equal(await evaluate("(async()=> (await (await fetch('/api/missions/claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mission_id:'purchase-vip4'})})).json()).already_claimed)()"), true);
  assert.equal(await evaluate("(async()=> (await (await fetch('/api/me')).json()).balance_fcfa)()"), before+500);
  for (const width of [390, 900]) {
    await call("Emulation.setDeviceMetricsOverride", {width,height:844,deviceScaleFactor:1,mobile:width<500});
    assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
  }
  await call("Emulation.setDeviceMetricsOverride", {width:390,height:844,deviceScaleFactor:1,mobile:true});
  await screenshot("iveco-missions-vip-claimed");
  assert.equal(await evaluate("(async()=> (await fetch('/api/missions/claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mission_id:'invite-3'})})).status)()"), 409);
  console.log("PASS: Tasks alias, both real pages, locked progress, VIP claim credits exactly500, retry no doublecredit, unmet409, mobile/desktop fit.");
};

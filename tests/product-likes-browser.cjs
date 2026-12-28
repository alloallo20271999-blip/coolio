const assert = require("node:assert/strict");
const {randomInt} = require("node:crypto");
module.exports = async ({call,evaluate,waitFor,navigate,screenshot,trackUser}) => {
  const api = (url,body) => evaluate(`fetch(${JSON.stringify(url)},${JSON.stringify(body===undefined?{}:{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)
  })}).then(async r=>({status:r.status,body:await r.json()}))`);
  const password="product-like-browser-password";
  const register=async()=>{
    const phone="9"+String(randomInt(1e7)).padStart(7,"0");
    const result=await api("/api/auth/register",{country_code:"+228",phone,password,referral_code:""});
    assert.equal(result.status,201,JSON.stringify(result.body));
    trackUser(result.body.user.id);
    return phone;
  };
  assert.equal((await api("/api/products/likes")).status,401);
  const firstPhone=await register();
  const catalog=(await api("/api/products/catalog")).body.products;
  const code=catalog.find(p=>p.active).code;
  const baseline=(await api("/api/products/likes")).body.likes.find(p=>p.code===code).count;
  await navigate("/accueil");
  await waitFor("!!document.querySelector('.product-card [data-like-count]')&&!document.querySelector('[data-favorite]').disabled");
  await evaluate("document.querySelector('[data-notification-close]')?.click()");
  const target=`document.querySelector('.product-card[data-vip="${code}"]')`;
  await evaluate(`${target}.querySelector('[data-favorite]').click()`);
  await waitFor(`${target}.querySelector('[data-favorite]').getAttribute('aria-pressed')==='true'`);
  assert.equal((await api("/api/products/likes")).body.likes.find(p=>p.code===code).count,baseline+1);
  assert.equal((await api("/api/products/likes",{code,liked:true})).body.count,baseline+1);
  await navigate("/accueil");
  await waitFor(`${target}?.querySelector('[data-favorite]').getAttribute('aria-pressed')==='true'`);
  await register();
  assert.equal((await api("/api/products/likes")).body.likes.find(p=>p.code===code).liked,false);
  assert.equal((await api("/api/products/likes",{code,liked:true})).body.count,baseline+2);
  assert.equal((await api("/api/products/likes",{code,liked:false})).body.count,baseline+1);
  assert.equal((await api("/api/products/likes",{code,liked:"true"})).status,400);
  assert.equal((await api("/api/products/likes",{code:"NOT_A_PRODUCT",liked:true})).status,404);
  assert.equal((await api("/api/products/likes",{code,liked:true,count:1200})).status,400);
  assert.equal((await api("/api/auth/login",{country_code:"+228",phone:firstPhone,password})).status,200);
  assert.equal((await api("/api/products/likes",{code,liked:false})).body.count,baseline);
  await navigate("/accueil");
  await waitFor("!!document.querySelector('[data-like-count]')&&!document.querySelector('[data-favorite]').disabled");
  await evaluate("document.querySelector('[data-notification-close]')?.click()");
  // Exercise a failed request without changing persisted counts.
  await evaluate(`window.likesRealFetch=window.fetch;window.fetch=(url,options)=>
    String(url).includes('/api/products/likes')?Promise.resolve(new Response(JSON.stringify({error:'fixture unavailable'}),{status:503})):window.likesRealFetch(url,options);
    ${target}.querySelector('[data-favorite]').click()`);
  await waitFor("!document.querySelector('.product-likes-retry').hidden");
  assert.equal((await evaluate("document.querySelector('[data-like-count]').textContent")).includes("J’aime"),true);
  await evaluate("window.fetch=window.likesRealFetch;document.querySelector('.product-likes-retry').click()");
  await waitFor("!document.querySelector('[data-favorite]').disabled");
  assert.equal((await api("/api/products/likes")).body.likes.find(p=>p.code===code).count,baseline);
  // Format example is response-only; no synthetic likes are written to the database.
  await evaluate(`window.fetch=async(url,options)=>{
    const response=await window.likesRealFetch(url,options);
    if(String(url).includes('/api/products/likes')&&(!options?.method||options.method==='GET')){
      const body=await response.json();body.likes=body.likes.map(row=>row.code===${JSON.stringify(code)}?{...row,count:1234}:row);
      return new Response(JSON.stringify(body),{headers:{'Content-Type':'application/json'}});
    }return response;};
    document.querySelector('.product-likes-retry').click()`);
  await waitFor(`${target}.querySelector('[data-like-count]').textContent.includes('1,2')`);
  assert.match(await evaluate(`${target}.querySelector('[data-like-count]').textContent`),/1,2\s*k J’aime/);
  for(const width of [320,390,1280]){
    await call("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<700});
    assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"));
    if(width===390){
      await evaluate(`${target}.scrollIntoView({block:'start'})`);
      await screenshot("product-like-count-mobile");
    }
  }
  await evaluate("window.fetch=window.likesRealFetch");
  console.log("PASS: real per-account likes, distinct people, idempotency, unlike, reload persistence, invalid payloads, failure/retry, 1.2k formatting, mobile/desktop; no financial changes.");
};

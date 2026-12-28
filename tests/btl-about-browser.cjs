const assert=require("node:assert/strict");
const {randomInt}=require("node:crypto");

module.exports=async({call,evaluate,waitFor,navigate,screenshot,trackUser})=>{
  const registration=await evaluate(`fetch('/api/auth/register',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({country_code:'+228',phone:'9'+${JSON.stringify(String(randomInt(1e7)).padStart(7,"0"))},
      password:'btl-about-browser-password',referral_code:''})
  }).then(async response=>({status:response.status,data:await response.json()}))`);
  assert.equal(registration.status,201);
  trackUser(registration.data.user.id);
  for(const width of [412,390,1280]){
    await call("Emulation.setDeviceMetricsOverride",{width,height:width===412?744:870,deviceScaleFactor:width===412?1.75:1,mobile:width<700});
    await navigate("/a-propos");
    await evaluate("document.fonts.ready");
    await waitFor("[...document.images].every(image=>image.complete)");
    const headings=await evaluate("[...document.querySelectorAll('.info-section h2')].map(heading=>heading.textContent)");
    assert.deepEqual(headings,["Qui sommes-nous ?","Notre histoire","Notre mission","Notre vision","Comment ça marche ?","Sécurité","Nos valeurs"]);
    assert(await evaluate("[...document.querySelectorAll('.info-section')].every(section=>{const box=section.getBoundingClientRect();return box.left>=0&&box.right<=innerWidth})"));
    await screenshot(`btl-about-upper-${width}`);
    await evaluate("window.scrollTo(0,650)");
    await evaluate("new Promise(resolve=>setTimeout(resolve,100))");
    assert.equal(await evaluate("Math.round(document.querySelector('.btl-info-header').getBoundingClientRect().top)"),0);
    await screenshot(`btl-about-middle-${width}`);
    await evaluate("window.scrollTo(0,document.documentElement.scrollHeight)");
    await screenshot(`btl-about-lower-${width}`);
  }
  console.log("PASS: all seven BTL about sections, unclipped cards and sticky header at three widths.");
};

/* Geometry/opacity regression checks against the user's supplied BTL screens.
   Provider transport is isolated by --saspay. No live payment is attempted. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {randomInt}=require("node:crypto");

module.exports=async({call,evaluate,waitFor,navigate,screenshot,trackUser})=>{
  const reference="attached_assets/WhatsApp_Image_2026-12-04_at_11.56.65_1796385437280.jpeg";
  const data=fs.readFileSync(reference).toString("base64");
  const colors=await evaluate(`(async()=>{
    const image=new Image();image.src='data:image/jpeg;base64,${data}';await image.decode();
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
    const context=canvas.getContext('2d');context.drawImage(image,0,0);
    function sample(x,y,w,h){
      const pixels=context.getImageData(x,y,w,h).data,hist={};
      for(let i=0;i<pixels.length;i+=4){const color=[pixels[i],pixels[i+1],pixels[i+2]].join(',');hist[color]=(hist[color]||0)+1;}
      return Object.entries(hist).sort((a,b)=>b[1]-a[1]).slice(0,3);
    }
    return {width:image.width,height:image.height,header:sample(4,115,12,60),body:sample(3,215,8,60),card:sample(24,220,8,30)};
  })()`);
  console.log("REFERENCE PIXELS",JSON.stringify(colors));
  const original=fs.readFileSync("attached_assets/Screenshot_20261204-112903_1796381671909.png").toString("base64");
  const originalMetrics=await evaluate(`(async()=>{
    const image=new Image();image.src='data:image/png;base64,${original}';await image.decode();
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
    const context=canvas.getContext('2d');context.drawImage(image,0,0);
    const pixels=context.getImageData(5,0,1,image.height).data,runs=[];let start=-1;
    for(let y=0;y<image.height;y++){
      const match=pixels[y*4]===104&&pixels[y*4+1]===203&&pixels[y*4+2]===251;
      if(match&&start<0)start=y;
      if(!match&&start>=0){if(y-start>20)runs.push({top:start,height:y-start});start=-1;}
    }
    return{width:image.width,height:image.height,cyanRuns:runs};
  })()`);
  console.log("ORIGINAL GEOMETRY",JSON.stringify(originalMetrics));
  if(process.argv.includes("--samples-only"))return;

  const registered=await evaluate(`fetch('/api/auth/register',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({country_code:'+228',phone:'9'+${JSON.stringify(String(randomInt(1e7)).padStart(7,"0"))},
      password:'btl-reference-test-password',referral_code:''})
  }).then(async response=>({status:response.status,body:await response.json()}))`);
  assert.equal(registered.status,201);
  trackUser(registered.body.user.id);
  for(const width of [412,390,1280]){
    await call("Emulation.setDeviceMetricsOverride",{width,height:width===412?744:872,deviceScaleFactor:width===412?1.75:1,mobile:width<700});
    for(const route of ["/regles","/a-propos","/service-client","/financement","/gestion-compte-bancaire"]){
      await navigate(route);
      await evaluate("document.fonts.ready");
      await waitFor("[...document.images].every(image=>image.complete)");
      await waitFor("![...document.querySelectorAll('[aria-busy]')].some(node=>node.getAttribute('aria-busy')==='true')");
      await screenshot(`btl-precise-${route.slice(1)}-${width}`);
      const measurements=await evaluate(`(()=>{
        const visible=node=>!!(node.getBoundingClientRect().width&&node.getBoundingClientRect().height);
        const header=document.querySelector('main header');
        const style=header&&getComputedStyle(header),bounds=header?.getBoundingClientRect();
        return {overflow:document.documentElement.scrollWidth>innerWidth+1,
          header:header?{height:bounds.height,background:style.backgroundColor,opacity:style.opacity}:null,
          headings:[...document.querySelectorAll('main h2')].map(node=>node.textContent.trim()),
          images:[...document.images].filter(visible).map(image=>({src:image.getAttribute('src'),natural:image.naturalWidth,width:image.getBoundingClientRect().width})),
          nav:!!document.querySelector('.btl-bottom-nav'),
          navBackground:document.querySelector('.btl-bottom-nav')&&getComputedStyle(document.querySelector('.btl-bottom-nav')).backgroundColor,
          walletAdd:document.querySelector('.btl-wallet-add')?.getBoundingClientRect().width,
          supportImage:document.querySelector('.btl-support-link img')?.getBoundingClientRect().width};
      })()`);
      console.log(route,width,JSON.stringify(measurements));
      assert(!measurements.overflow,`${route}: page overflows at ${width}`);
      assert(measurements.header,`${route}: missing reference header`);
      assert.equal(measurements.header.opacity,"1");
      assert.equal(measurements.header.background,"rgb(104, 203, 251)",`${route}: reference cyan must match the source`);
      for(const image of measurements.images)assert(image.natural>0,`${route}: broken image`);
      if(["/regles","/a-propos"].includes(route)){
        assert.equal(measurements.headings.length,7,`${route}: exactly seven reference sections required`);
        assert(measurements.nav,`${route}: missing bottom navigation`);
        assert.equal(measurements.navBackground,"rgb(255, 255, 255)");
        await evaluate("window.scrollTo(0,600)");
        await evaluate("new Promise(resolve=>setTimeout(resolve,80))");
        assert.equal(await evaluate("Math.round(document.querySelector('main header').getBoundingClientRect().top)"),0);
        await screenshot(`btl-precise-${route.slice(1)}-middle-${width}`);
        await evaluate("window.scrollTo(0,document.documentElement.scrollHeight)");
        await screenshot(`btl-precise-${route.slice(1)}-lower-${width}`);
      }else assert(!measurements.nav,`${route}: reference has no bottom navigation`);
      if(width===412&&route==="/regles"){
        assert(Math.abs(measurements.header.height-72)<=1,"Règlement header must match the source component's 72px height");
      }
      if(width===412&&route==="/service-client"){
        assert.equal(measurements.header.height,80);
        assert(Math.abs(measurements.supportImage-129)<=1);
      }
      if(width===412&&route==="/gestion-compte-bancaire")
        assert(Math.abs(measurements.walletAdd-300)<=1);
    }
  }
  await navigate("/financement");
  await waitFor("document.querySelector('[data-activity-list]')?.getAttribute('aria-busy')==='false'");
  const firstCard=await evaluate("document.querySelector('[data-activity-list]')?.innerText");
  console.log("REAL LEDGER ENTRY",JSON.stringify(firstCard));
  assert(firstCard&&/[+]FCFA\s+1[,\s\u00a0\u202f]?500/.test(firstCard),"Ledger must render the real 1500-FCFA registration bonus");
  assert(await evaluate("!document.querySelector('[data-activity-more]')?.hidden"),"The reference More data action should be visible when ledger entries exist");
  const withdrawalsTab=await evaluate(`[...document.querySelectorAll('a,button')].find(node=>node.textContent.includes('Historique des retraits'))?.outerHTML`);
  assert(withdrawalsTab,"The reference withdrawal-history tab must remain actionable");
  await evaluate("document.querySelector('[data-activity-tab=withdrawal]').click()");
  assert.equal(await evaluate("document.querySelector('[data-activity-tab=withdrawal]').getAttribute('aria-pressed')"),"true");
  await evaluate("document.querySelector('[data-activity-tab=income]').click()");
  assert.equal(await evaluate("document.querySelector('[data-activity-tab=income]').getAttribute('aria-pressed')"),"true");
  console.log("PASS: exact reference section counts, opaque surfaces, bounded geometry, real ledger data and responsive supporting screens.");
};

/* Render the unchanged console with synthetic read-only transaction responses.
   No deposits, approvals or withdrawals are created or processed. */
const assert = require("node:assert/strict");
module.exports = async ({call,evaluate,waitFor,screenshot}) => {
  await evaluate(`(()=>{
    const realFetch=window.fetch;
    window.fetch=(url,options)=>{
      if(String(url).includes('/api/admin/transaction-history')){
        const base={userId:7,registrationNumber:'+22890000000',countryCode:'TG',
          operatorName:'Togocel',paymentProvider:'manual',status:'pending',
          amount:1500,paymentAccountReference:'+22890000000',
          createdAt:'2026-11-26T08:00:00Z',initiatedAt:'2026-11-26T08:00:00Z'};
        const transactions=[
          {...base,id:900001,type:'deposit',amount:500,orderNumber:'MAN-contrast-deposit'},
          {...base,id:900002,type:'withdrawal',orderNumber:'MAN-contrast-withdrawal',
            walletHolderName:'TEST RETRAIT',payerNumber:'+22891000000',fee:300,
            netAmount:1200,referralCount:3,referralCommissionAmount:1250},
          {...base,id:900003,type:'withdrawal',orderNumber:'MAN-contrast-assisted',
            adminAssisted:true,hasAdminCredit:true,walletHolderName:'TEST ADMIN',
            payerNumber:'+22892000000',fee:300,netAmount:1200,
            referralCount:2,referralCommissionAmount:750}
        ];
        return Promise.resolve(new Response(JSON.stringify({transactions,total:3,nextCursor:null}),
          {headers:{'Content-Type':'application/json'}}));
      }
      return realFetch(url,options);
    };
    document.querySelector('[data-tab=history]').click();
  })()`);
  await waitFor("document.querySelectorAll('[data-history-list] .admin-transaction-card').length===3");
  for(const width of [320,390,1280]){
    await call("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<700});
    assert(await evaluate("document.documentElement.scrollWidth<=innerWidth"),`overflow at ${width}`);
    const result=await evaluate(`(()=>{
      const rgb=s=>(s.match(/[\\d.]+/g)||[]).slice(0,3).map(Number);
      const lum=c=>rgb(c).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4})
        .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
      const failures=[];let checked=0;
      for(const node of document.querySelectorAll('.admin-detail-grid :is(b,span),.admin-assistance-banner :is(span,strong)')){
        const style=getComputedStyle(node);
        if(!node.textContent.trim()||!node.getBoundingClientRect().height)continue;
        let surface=node;
        while(surface.parentElement && getComputedStyle(surface).backgroundColor==='rgba(0, 0, 0, 0)')
          surface=surface.parentElement;
        const bg=lum(getComputedStyle(surface).backgroundColor);
        const fg=lum(style.webkitTextFillColor||style.color);
        const ratio=(Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05);
        checked++;
        if(!Number.isFinite(ratio)||ratio<4.5)failures.push({text:node.textContent,ratio});
      }
      return{checked,failures};
    })()`);
    assert(result.checked>=50,JSON.stringify(result));
    assert.deepEqual(result.failures,[],JSON.stringify(result.failures));
    if(width===390){
      for(const [index,name] of [[0,"deposit"],[1,"withdrawal"],[2,"assisted-withdrawal"]]){
        await evaluate(`document.querySelectorAll('.admin-transaction-card')[${index}].scrollIntoView({block:'start'})`);
        await screenshot("admin-contrast-"+name);
      }
    }
  }
  console.log("PASS: actual authenticated console deposit, withdrawal and assisted-withdrawal metadata meet 4.5:1 text contrast at 320/390/1280; no financial mutations.");
};

/* Payer aliases are generated server-side; only phone and any required OTP are entered. */
(() => {
  const {set,t} = window.depositI18n;
  const base = "/api/saspay/payments";
  // Technical API names stay stable; only customer-facing copy and URLs change.
  const customerMessage = value => String(value ?? "").replace(
    /\b(?:sas[\s-]*pay|saasapy)\b/gi, t("paymentService"));
  const trackingUrl = (ident, byRequest=false) =>
    "/confirmation-depot?" + (byRequest ? "automaticRequest" : "automaticPayment") +
    "=" + encodeURIComponent(ident);
  async function api(path, payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(base + path, {method:payload ? "POST" : "GET",
        credentials:"include",cache:"no-store",signal:controller.signal,keepalive:Boolean(payload),
        headers:payload ? {"Content-Type":"application/json"} : {},
        ...(payload ? {body:JSON.stringify(payload)} : {})});
      if (response.status === 401) {
        location.replace("/connexion");
        const error=new Error(t("signIn"));error.auth=true;throw error;
      }
      const data = await response.json();
      if (!response.ok || !data.payment) {
        const error = new Error(customerMessage(data.error || t("sasUnknown")));
        error.definitive = [400,403].includes(response.status);
        throw error;
      }
      return data.payment;
    } finally { clearTimeout(timeout); }
  }
  function fields(form, environment) {
    const group = document.createElement("fieldset");
    group.className = "saspay-customer-fields";
    group.hidden = true;
    group.innerHTML = `<div class="saspay-prepayment" hidden><label for="saspay-otp" data-i18n="sonaraOtpLabel"></label><p data-saspay-otp-instructions></p><input id="saspay-otp" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{4,12}" maxlength="12" disabled><p data-i18n="sasPinWarning"></p></div>
      <p data-saspay-test hidden data-i18n="sasSandbox"></p><p data-i18n="sasFees"></p>`;
    const anchor = form.querySelector(".submit-rail") ||
      form.querySelector(".deposit-submit") ||
      form.querySelector('[type="submit"]');
    if (!anchor) throw new Error("SasPay fields cannot be attached to this payment form.");
    anchor.before(group);
    group.querySelectorAll("[data-i18n]").forEach(n=>set(n,n.dataset.i18n));
    group.querySelector("[data-saspay-test]").hidden = environment !== "sandbox";
    let frozen = false;
    function select(channel) {
      group.hidden = channel?.provider !== "saspay";
      group.querySelectorAll("input").forEach(input => {
        input.required = !group.hidden && input.id !== "saspay-otp";
        input.disabled = group.hidden || frozen;
      });
      const area = group.querySelector(".saspay-prepayment");
      const otp = group.querySelector("#saspay-otp");
      area.hidden = group.hidden || !channel?.requiresOtp;
      otp.disabled = area.hidden || frozen;
      otp.required = !area.hidden;
      otp.value = "";
      group.querySelector("[data-saspay-otp-instructions]").textContent = customerMessage(channel?.otpInstructions || t("sasOtpInstructions"));
    }
    return {
      select,
      freeze(value) { frozen=value; group.querySelectorAll("input").forEach(i=>{i.disabled=value||group.hidden||(i.id==="saspay-otp"&&group.querySelector(".saspay-prepayment").hidden);}); },
      read() {
        for (const input of group.querySelectorAll("input:not(:disabled)")) {
          if (!input.value.trim() || !input.checkValidity()) { input.reportValidity(); input.focus(); return null; }
        }
        const data = {};
        const otp = group.querySelector("#saspay-otp");
        if (!otp.disabled && otp.value) data.otp=otp.value.trim();
        otp.value="";
        return data;
      },
    };
  }
  async function start({draft,customer,save,button,status,fields:customerFields}) {
    button.disabled=true;
    if(draft.saspay_request_id) {
      location.assign(trackingUrl(draft.saspay_payment_id||draft.saspay_request_id,
        !draft.saspay_payment_id));
      return;
    }
    let stopped=false,probeBusy=false,probeTimer;
    function stop() {
      stopped=true;clearTimeout(probeTimer);
      document.removeEventListener("visibilitychange",resume);
      window.removeEventListener("pageshow",resume);
    }
    function track(payment) {
      if(stopped)return;
      if(payment?.id) {draft.saspay_payment_id=payment.id;save();}
      stop();
      location.assign(trackingUrl(payment?.id||draft.saspay_request_id, !payment?.id));
    }
    async function probe() {
      if(stopped||probeBusy)return;
      if(document.hidden) {probeTimer=setTimeout(probe,1500);return;}
      probeBusy=true;
      try {
        // Observe the durable local order without waiting for or initiating a provider call.
        const payment=await api("?requestId="+encodeURIComponent(draft.saspay_request_id)+"&snapshot=1");
        track(payment);
      } catch(error) {
        if(error.auth)stop();
        // A transient 404/network error does not prove that the initial POST failed.
      } finally {
        probeBusy=false;
        if(!stopped)probeTimer=setTimeout(probe,1500);
      }
    }
    function resume() {
      if(!document.hidden&&!stopped) {clearTimeout(probeTimer);probe();}
    }
    try {
      draft.saspay_request_id=crypto.randomUUID();
      if (!save()) { delete draft.saspay_request_id; return; }
      customerFields.freeze(true);
      set(status,"sasStarting");
      document.addEventListener("visibilitychange",resume);
      window.addEventListener("pageshow",resume);
      const creation=api("",{requestId:draft.saspay_request_id,amount:draft.amount_fcfa,
        operatorId:draft.operator,phone:draft.phone,...customer});
      probeTimer=setTimeout(probe,500);
      track(await creation);
    } catch(error) {
      if(stopped||error.auth)return;
      if (error.definitive) {
        delete draft.saspay_request_id;
        save();
        customerFields.freeze(false);
        status.textContent=error.message;
        status.removeAttribute("data-i18n");
      } else {
        // Preserve the original identity and recover automatically, never re-POST.
        track();
      }
    } finally {stop();button.disabled=false;}
  }
  function mount(ident, byRequest=false) {
    document.body.classList.add("saspay-active","merchant-reference-page");
    const content=document.querySelector("[data-deposit-content]");
    document.querySelector("[data-deposit-missing]").hidden=true;
    content.hidden=false;
    content.removeAttribute("aria-busy");
    const panel=document.createElement("section");
    panel.className="saspay-status-panel";
    panel.setAttribute("aria-labelledby","saspay-title");
    panel.innerHTML=`<button type="button" class="saspay-language" data-deposit-language></button><h2 id="saspay-title" data-saspay-title></h2>
      <p data-saspay-message role="status" aria-live="polite"></p>
      <dl><div><dt data-i18n="amountLabel"></dt><dd data-saspay-amount>—</dd></div>
      <div><dt data-i18n="operatorLabel"></dt><dd data-saspay-operator>—</dd></div>
      <div><dt data-i18n="phoneLabel"></dt><dd data-saspay-phone>—</dd></div>
      <div data-saspay-debited-row hidden><dt data-i18n="sasDebited"></dt><dd data-saspay-debited></dd></div></dl>
      <p data-saspay-external-help hidden data-i18n="sasHosted"></p>
      <a class="saspay-payment-link" target="_blank" rel="noopener noreferrer" hidden data-i18n="sasContinue"></a>
      <button class="saspay-refresh" type="button" data-i18n="sasRefresh"></button>
      <p data-saspay-error role="alert" aria-live="polite"></p>
      <p data-saspay-redirect hidden></p>
      <a href="/recharger" data-i18n="backRecharge"></a>`;
    content.replaceChildren(panel);
    panel.querySelector("[data-deposit-language]").addEventListener("click",window.depositI18n.toggle);
    window.depositI18n.refresh();
    panel.querySelectorAll("[data-i18n]").forEach(n=>set(n,n.dataset.i18n));
    let payment=null,busy=false,redirectAt=null,redirectTimer;
    const refreshButton=panel.querySelector(".saspay-refresh");
    const errorNode=panel.querySelector("[data-saspay-error]");
    const money=value=>new Intl.NumberFormat(document.documentElement.lang==="en"?"en-GB":"fr-FR",{maximumFractionDigits:2}).format(value)+" FCFA";
    function redirectTick() {
      const seconds=Math.max(0,Math.ceil((redirectAt-Date.now())/1000));
      const node=panel.querySelector("[data-saspay-redirect]");
      node.hidden=false;set(node,"sasRedirect",{seconds});
      if (!seconds) location.replace("/accueil");
    }
    function paint() {
      if (!payment) return;
      const final=payment.credited || ["failed","test_successful"].includes(payment.status);
      const messageKey=payment.credited?"sasSuccessful":payment.status==="failed"?"sasFailed"
        :payment.status==="test_successful"?"sasTestDone"
        :payment.status==="review"?"sasReview":payment.checkoutUrl?"sasHosted":"sasPending";
      set(panel.querySelector("[data-saspay-title]"),payment.credited?"sasSuccessTitle":payment.status==="failed"?"sonaraFailedTitle":"sasTitle");
      set(panel.querySelector("[data-saspay-message]"),messageKey);
      panel.dataset.paymentStatus=payment.credited?"successful":payment.status;
      panel.querySelector("[data-saspay-amount]").textContent=money(payment.amount_fcfa);
      panel.querySelector("[data-saspay-operator]").textContent=customerMessage(payment.operator.operatorName);
      panel.querySelector("[data-saspay-phone]").textContent=payment.phone;
      const charged=payment.debitedAmount;
      panel.querySelector("[data-saspay-debited-row]").hidden=charged===null||charged===""||!Number.isFinite(Number(charged));
      if(charged!==null) panel.querySelector("[data-saspay-debited]").textContent=money(Number(charged));
      const link=panel.querySelector(".saspay-payment-link");
      link.hidden=final||!payment.checkoutUrl;
      link.rel="noopener noreferrer";
      link.referrerPolicy="no-referrer";
      panel.querySelector("[data-saspay-external-help]").hidden=link.hidden;
      if(!link.hidden) {
        try {
          const url=new URL(payment.checkoutUrl);
          if(url.protocol!=="https:"||url.username||url.password) throw new Error();
          link.href=url.href;
        } catch { link.hidden=true; }
      } else link.removeAttribute("href");
      refreshButton.hidden=final;
      if(final&&!redirectAt) {
        redirectAt=Date.now()+20000;
        redirectTick();
        redirectTimer=setInterval(redirectTick,1000);
        // Do not erase a newer recharge selected in another navigation.
        try {
          const draft=JSON.parse(sessionStorage.getItem("shineray-deposit-draft"));
          if(draft?.saspay_payment_id===payment.id||draft?.saspay_request_id===payment.requestId)
            sessionStorage.removeItem("shineray-deposit-draft");
        } catch {}
      }
    }
    async function refresh() {
      if(busy||redirectAt) return;
      busy=true;refreshButton.disabled=true;
      try {
        const result=await api(byRequest?"?requestId="+encodeURIComponent(ident):"/"+encodeURIComponent(ident));
        payment=result;ident=result.id;byRequest=false;
        errorNode.textContent="";errorNode.removeAttribute("data-i18n");paint();
      } catch { set(errorNode,"sasUnknown"); }
      finally {busy=false;refreshButton.disabled=false;}
    }
    refreshButton.addEventListener("click",refresh);
    document.addEventListener("deposit-language-change",()=>{paint();if(redirectAt)redirectTick();});
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
    window.addEventListener("pageshow",()=>refresh());
    window.addEventListener("focus",refresh);
    window.addEventListener("online",refresh);
    const poll=setInterval(()=>{if(!document.hidden)refresh();},8000);
    window.addEventListener("pagehide",()=>{if(redirectAt)clearInterval(redirectTimer);},{once:true});
    refresh();
  }
  window.sasPay={fields,start,mount,trackingUrl};
})();

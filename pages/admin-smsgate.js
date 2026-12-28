/* Read-only console extension. No customer, balance, deposit or payment actions. */
(() => {
  const nav = document.querySelector("#general-admin-nav");
  const original = document.querySelector("#admin-content");
  const dashboard = document.querySelector("#dashboard-view");
  if (!nav || !original || !dashboard) return;
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.smsgateTab = "";
  button.textContent = "Test SMSGate";
  nav.append(button);
  const panel = document.createElement("section");
  panel.className = "smsgate-panel";
  panel.hidden = true;
  panel.innerHTML = `<header><p class="smsgate-eyebrow">DIAGNOSTIC ANDROID</p>
    <h2>Réception SMSGate</h2><p>Test au Bénin · réception et observation uniquement.</p></header>
    <p class="smsgate-warning"><strong>Aucun paiement n’est validé ici.</strong>
    La réception d’un SMS ne crédite aucun solde et ne modifie aucun dépôt.</p>
    <div class="smsgate-config"><strong>Webhook HTTPS · POST</strong>
      <code data-smsgate-url>Chargement…</code><p data-smsgate-signing></p>
      <p>Événement à configurer : <code>sms:received</code></p></div>
    <div class="smsgate-stats">
      <div><span>SMS reçus</span><strong data-smsgate-total>—</strong></div>
      <div><span>Doublons écartés</span><strong data-smsgate-duplicates>—</strong></div>
      <div><span>Notifications conservées</span><strong data-smsgate-events>—</strong></div></div>
    <div class="smsgate-tools"><label>Afficher <select data-smsgate-view>
      <option value="sms">SMS reçus</option><option value="all">Tous les événements</option></select></label>
      <button type="button" data-smsgate-refresh>Actualiser</button></div>
    <p class="smsgate-notice" data-smsgate-notice role="status" aria-live="polite"></p>
    <div data-smsgate-list></div>
    <div class="smsgate-pagination"><button type="button" data-smsgate-first>Les plus récents</button>
      <button type="button" data-smsgate-next disabled>Plus anciens</button></div>
    <p class="smsgate-help">Dates affichées à l’heure du Bénin. Actualisation automatique toutes les
      10 secondes, suspendue pendant la lecture d’un payload. N’envoyez pas de codes OTP ou de SMS
      confidentiels pour ce test.</p>`;
  original.after(panel);
  const find = selector => panel.querySelector(selector);
  const list = find("[data-smsgate-list]");
  const notice = find("[data-smsgate-notice]");
  let selected = false, timer, generation = 0, before = "", nextCursor = null, previousTab;
  const text = (tag, value, className) => {
    const node = document.createElement(tag);
    node.textContent = value ?? "Non renseigné";
    if (className) node.className = className;
    return node;
  };
  const date = value => {
    if (!value) return "Non renseignée";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "Date invalide" :
      parsed.toLocaleString("fr-FR", {timeZone:"Africa/Porto-Novo",hour12:false});
  };
  const request = async url => {
    const response = await fetch(url, {credentials:"same-origin",cache:"no-store"});
    const result = await response.json();
    if (!response.ok) throw new Error(response.status===401 ? "Session expirée. Reconnectez-vous." : "Lecture SMS indisponible. Réessayez.");
    return result;
  };
  const field = (label, value) => {
    const node = text("div", "", "smsgate-field");
    node.append(text("span", label), text("strong", value));
    return node;
  };
  const card = row => {
    const article = document.createElement("article");
    article.className = "smsgate-card";
    article.dataset.smsgateEvent = row.id;
    const header = document.createElement("header");
    header.append(text("h3", row.sender || (row.event==="sms:received" ? "Expéditeur non renseigné" : row.event)),
      text("span", row.status==="received" ? "Reçu · test uniquement" : "Conservé · non traité", "smsgate-badge"));
    article.append(header);
    if(row.event==="sms:received")
      article.append(text("p", row.content || "(SMS vide)", "smsgate-content"));
    const fields = text("div", "", "smsgate-fields");
    fields.append(field("Date du SMS · Bénin",date(row.message_received_at)),
      field("Reçu par le serveur · Bénin",date(row.received_at)),
      field("Destinataire",row.recipient),field("SIM",row.sim_number),
      field("Identifiant du message",row.message_id),field("Appareil Android",row.device_id),
      field("Identifiant de notification",row.event_id),field("Livraisons reçues",row.deliveries));
    article.append(fields);
    const details = document.createElement("details");
    details.append(text("summary","Voir le payload JSON original"));
    const raw = text("pre","Chargement du payload…");
    details.append(raw);
    let loaded = false, fetching = false;
    details.addEventListener("toggle",async()=>{
      if(!details.open || loaded || fetching) return;
      fetching = true;
      try {
        const result = await request(`/api/admin/smsgate/events/${row.id}`);
        if(raw.isConnected) { raw.textContent = result.raw_payload; loaded = true; }
      } catch { raw.textContent = "Payload indisponible. Fermez et rouvrez ce bloc pour réessayer."; }
      finally { fetching = false; }
    });
    article.append(details);
    return article;
  };
  const load = async () => {
    if(!selected || dashboard.hidden) return;
    const current = ++generation;
    notice.textContent = "Chargement…";
    const query = new URLSearchParams({view:find("[data-smsgate-view]").value});
    if(before) query.set("before",before);
    try {
      const result = await request(`/api/admin/smsgate?${query}`);
      if(current!==generation || !selected || dashboard.hidden) return;
      find("[data-smsgate-total]").textContent = Number(result.stats.sms).toLocaleString("fr-FR");
      find("[data-smsgate-duplicates]").textContent = Number(result.stats.duplicates).toLocaleString("fr-FR");
      find("[data-smsgate-events]").textContent = Number(result.stats.notifications).toLocaleString("fr-FR");
      find("[data-smsgate-url]").textContent = result.configuration.webhookUrl || "URL publique non configurée.";
      find("[data-smsgate-signing]").textContent = result.configuration.signingConfigured
        ? "Signature HMAC obligatoire · protection activée."
        : "Clé de signature manquante : les notifications seront refusées tant qu’elle n’est pas configurée.";
      list.replaceChildren(...result.events.map(card));
      nextCursor = result.nextCursor;
      find("[data-smsgate-next]").disabled = !nextCursor;
      find("[data-smsgate-first]").disabled = !before;
      notice.textContent = result.events.length ? "Réception enregistrée en base. Aucun traitement de paiement." : "Aucun message reçu dans cette vue.";
    } catch(error) {
      if(current!==generation || !selected) return;
      list.replaceChildren();
      nextCursor = null;
      find("[data-smsgate-next]").disabled = true;
      notice.textContent = error.message;
    }
  };
  const leave = () => {
    if(!selected) return;
    selected = false;
    generation++;
    clearInterval(timer);
    panel.hidden = true;
    list.replaceChildren();
    original.hidden = false;
    button.classList.remove("active");
    button.removeAttribute("aria-current");
    if(previousTab) previousTab.classList.add("active");
  };
  // An ancestor capture listener also sees other independent extensions' buttons.
  document.addEventListener("click",event=>{
    const other = event.target.closest("#general-admin-nav button");
    if((other && other!==button) || event.target.closest("#logout")) leave();
  },true);
  button.addEventListener("click",event=>{
    event.stopPropagation();
    previousTab = nav.querySelector("[data-tab].active") || previousTab;
    selected = true;
    original.hidden = true;
    panel.hidden = false;
    nav.querySelectorAll("button").forEach(node=>{
      node.classList.toggle("active",node===button);
      node.setAttribute("aria-current",node===button ? "page" : "false");
    });
    before = "";
    clearInterval(timer);
    timer = setInterval(()=>{
      if(!document.hidden && !before && !panel.querySelector("details[open]")) load();
    },10000);
    load();
  });
  find("[data-smsgate-refresh]").addEventListener("click",()=>{before="";load();});
  find("[data-smsgate-view]").addEventListener("change",()=>{before="";load();});
  find("[data-smsgate-next]").addEventListener("click",()=>{if(nextCursor){before=nextCursor;load();}});
  find("[data-smsgate-first]").addEventListener("click",()=>{before="";load();});
  document.querySelector("#refresh")?.addEventListener("click",event=>{
    if(selected){event.stopImmediatePropagation();before="";load();}
  },true);
  window.addEventListener("pagehide",()=>clearInterval(timer));
})();

import { useState } from "react";
import { BookOpen, Clock3, Headphones, Lock, Send, ShieldCheck } from "lucide-react";
import "./_group.css";
import "./_finance.css";
import { SctBackHexButton, SctBrandLogo } from "./_shared/SctChrome";

const channels = [
  { name: "@Services Telegram", sub: "Contacter le support officiel", href: "https://t.me/ebikeproser" },
  { name: "@Groupes Telegram", sub: "Rejoindre nos groupes officiels", href: "https://t.me/+bowwVWHmZF83N2Y0" },
  { name: "@Chaînes Telegram", sub: "Suivre nos annonces officielles", href: "https://t.me/+bowwVWHmZF83N2Y0" },
];

export function ServiceClient() {
  const [toast, setToast] = useState("");
  return (
    <main className="sct-shell sct-sc-page">
      <header className="sct-sc-topbar">
        <SctBackHexButton onClick={() => setToast("Retour au compte")} />
        <SctBrandLogo compact />
        <span style={{ width: 38 }} />
      </header>

      <section className="sct-sc-hero">
        <div className="sct-sc-hero-copy">
          <div className="sct-sc-title-row">
            <Headphones size={28} strokeWidth={2.2} color="#ff961c" />
            <h1 className="sct-display">Service <em>client</em></h1>
          </div>
          <p>Notre équipe est à votre écoute pour vous accompagner.</p>
          <div className="sct-sc-hours">
            <Clock3 size={14} color="#ff9e24" />
            <span>Horaires : 9:00 AM – 7:00 PM</span>
          </div>
        </div>
        <img className="sct-sc-hero-bike" src="/__mockup/images/sct-scooter/sct-black-maxi.png" alt="" />
      </section>

      <section className="sct-sc-panel">
        <div className="sct-sc-tab">
          <Send size={15} fill="#ffffff" />
          <span>Telegram</span>
        </div>
        <div className="sct-sc-body">
          {channels.map((item) => (
            <button
              key={item.name}
              type="button"
              className="sct-sc-tg-row"
              onClick={() => setToast(`Ouverture de ${item.name}`)}
            >
              <span className="sct-sc-tg-cube">
                <Send size={22} fill="#ffffff" color="#ffffff" />
              </span>
              <span className="sct-sc-tg-text">
                <strong>{item.name}</strong>
                <small>{item.sub}</small>
              </span>
              <span className="sct-sc-tg-cta">Cliquez pour accéder ›</span>
            </button>
          ))}
        </div>
      </section>

      <section className="sct-sc-panel">
        <div className="sct-sc-tab">
          <BookOpen size={15} />
          <span>Règles</span>
        </div>
        <div className="sct-sc-body">
          <div className="sct-sc-rule-row">
            <span className="sct-sc-rule-pod"><ShieldCheck size={20} color="#ff9e1c" /></span>
            <p><b>1.</b> Si vous avez des questions, n’hésitez pas à contacter notre service client en ligne ; nous sommes là pour vous aider.</p>
          </div>
          <div className="sct-sc-rule-row">
            <span className="sct-sc-rule-pod"><Lock size={20} color="#ff9e1c" /></span>
            <p><b>2.</b> Veillez à garder votre mot de passe en lieu sûr et ne le divulguez jamais à personne. Le personnel officiel ne vous demandera jamais de communiquer votre mot de passe.</p>
          </div>
        </div>
      </section>

      {toast && <button type="button" className="sct-toast" onClick={() => setToast("")}>{toast} · Fermer</button>}

      <style>{`
        .sct-sc-page{padding:14px 14px 28px;background:radial-gradient(ellipse 80% 35% at 50% 0%,#0f2942 0%,#04101c 55%,#020810 100%);color:#f8fafc;display:flex;flex-direction:column;gap:14px}
        .sct-sc-topbar{display:flex;align-items:center;justify-content:space-between}
        .sct-sc-hero{position:relative;display:flex;align-items:center;min-height:118px;overflow:hidden;padding:4px 2px}
        .sct-sc-hero-copy{position:relative;z-index:2;max-width:74%;display:flex;flex-direction:column;gap:6px}
        .sct-sc-title-row{display:flex;align-items:center;gap:8px}
        .sct-sc-title-row h1{margin:0;font-size:25px;font-weight:900;font-style:italic;color:#ffffff}
        .sct-sc-title-row em{color:#ff9419;font-style:italic}
        .sct-sc-hero-copy p{margin:0;font-size:12px;color:#c7d8e6;line-height:1.38}
        .sct-sc-hours{display:inline-flex;align-items:center;gap:6px;width:fit-content;padding:5px 12px;border-radius:999px;background:rgba(10,25,40,.92);border:1px solid rgba(255,148,32,.72);font-size:11px;font-weight:700;color:#ffffff}
        .sct-sc-hero-bike{position:absolute;right:-16px;bottom:-4px;width:136px;opacity:.75;pointer-events:none}
        .sct-sc-panel{display:flex;flex-direction:column}
        .sct-sc-tab{display:inline-flex;align-items:center;gap:7px;width:fit-content;padding:6px 24px 6px 13px;background:linear-gradient(180deg,#ffa424 0%,#df4a00 100%);clip-path:polygon(8px 0,calc(100% - 16px) 0,100% 100%,0 100%,0 8px);color:#ffffff;font-family:Montserrat,sans-serif;font-size:14px;font-weight:900;font-style:italic;margin-bottom:-1px;z-index:2}
        .sct-sc-body{padding:12px;border-radius:0 16px 16px 16px;background:linear-gradient(170deg,rgba(15,34,52,.95),rgba(6,16,28,.98));border:1px solid rgba(132,206,248,.32);border-bottom:1.5px solid rgba(255,134,20,.75);display:flex;flex-direction:column;gap:10px}
        .sct-sc-tg-row{display:grid;grid-template-columns:46px 1fr;grid-template-rows:auto auto;column-gap:12px;row-gap:6px;align-items:center;padding:10px 12px;border-radius:12px;background:linear-gradient(160deg,rgba(19,41,63,.92),rgba(8,20,34,.98));border:1px solid rgba(132,206,248,.28);border-bottom:1.5px solid rgba(255,140,24,.65);text-align:left;cursor:pointer}
        .sct-sc-tg-cube{grid-row:1/3;width:46px;height:46px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(155deg,#52ceff,#1982d8);border:1px solid rgba(190,238,255,.72);box-shadow:0 4px 12px rgba(255,121,0,.35),0 0 12px rgba(54,191,255,.35)}
        .sct-sc-tg-text{display:flex;flex-direction:column;gap:1px}
        .sct-sc-tg-text strong{font-size:13.5px;font-weight:800;color:#ffffff}
        .sct-sc-tg-text small{font-size:11px;color:#adc2d4}
        .sct-sc-tg-cta{justify-self:end;padding:5px 14px;clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 50%,calc(100% - 8px) 100%,8px 100%,0 50%);background:linear-gradient(180deg,#ffaa28,#e04b00);color:#ffffff;font-size:11px;font-weight:800;white-space:nowrap}
        .sct-sc-rule-row{display:flex;align-items:flex-start;gap:11px;padding:10px 11px;border-radius:12px;background:rgba(8,21,35,.88);border:1px solid rgba(132,206,248,.22)}
        .sct-sc-rule-pod{width:38px;height:38px;border-radius:10px;flex-shrink:0;display:grid;place-items:center;background:linear-gradient(155deg,#17324c,#081624);border:1px solid rgba(132,206,248,.35)}
        .sct-sc-rule-row p{margin:0;font-size:12px;line-height:1.45;color:#dce8f2}
        .sct-sc-rule-row b{color:#ff9e1c}
      `}</style>
    </main>
  );
}

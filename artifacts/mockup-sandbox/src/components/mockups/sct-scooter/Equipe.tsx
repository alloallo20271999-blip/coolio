import React, { useState } from "react";
import { ArrowRight, Copy, Crown, Info, Link2, Target, Users, Coins } from "lucide-react";
import "./_group.css";
import { SctBrandLogo, SctBellButton, SctBottomNav } from "./_shared/SctChrome";

const inviteCode = "B027AAE5A9";

function CopyButton({ value, children }: { value: string; children: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const field = document.createElement("textarea");
      field.value = value;
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button type="button" onClick={copy} className="sct-copy-button">
      <Copy size={15} strokeWidth={2.6} /> {copied ? "COPIÉ !" : children}
    </button>
  );
}

export function Equipe() {
  return (
    <main className="sct-shell sct-team-page">
      <header className="sct-team-header">
        <SctBrandLogo />
        <SctBellButton />
      </header>

      <section className="sct-team-hero">
        <div className="sct-team-copy">
          <h1 className="sct-display">INVITEZ <span>VOS AMIS</span></h1>
          <p>Gérez votre équipe et obtenez de meilleurs rendements</p>
        </div>
        <div className="sct-hero-streak" />
        <img className="sct-hero-scooter" src="/__mockup/images/sct-scooter/sct-orange-scooter.png" alt="Scooter électrique orange" />
      </section>

      <section className="sct-panel sct-team-showcase" aria-label="Collection de scooters">
        <img src="/__mockup/images/sct-scooter/sct-scooter-12.webp" alt="Collection de six scooters SCT" />
        <div className="sct-showcase-dots" aria-label="Diapositive 1 sur 3"><i className="active" /><i /><i /></div>
      </section>

      <section className="sct-panel sct-team-metrics">
        <div className="sct-metric">
          <Users className="sct-orange-icon" size={27} fill="currentColor" />
          <div><strong className="sct-num">0</strong><span>Total des membres</span></div>
        </div>
        <div className="sct-metric">
          <Coins className="sct-amber-icon" size={29} />
          <div><strong className="sct-num metric-currency">FCFA 0</strong><span>Total des récompenses</span></div>
        </div>
      </section>

      <section className="sct-invite-grid">
        <article className="sct-panel sct-invite-card">
          <h2><Link2 size={19} /> LIEN D’INVITATION</h2>
          <p className="sct-invite-url">https://scooter.hair/<br />inscription?c={inviteCode}</p>
          <CopyButton value={`https://scooter.hair/inscription?c=${inviteCode}`}>COPIER LE LIEN</CopyButton>
        </article>
        <article className="sct-panel sct-invite-card sct-code-card">
          <h2><span className="sct-code-mark">◇</span> CODE D’INVITATION</h2>
          <div className="sct-code-pill">{inviteCode}</div>
          <CopyButton value={inviteCode}>COPIER LE CODE</CopyButton>
        </article>
      </section>

      <section className="sct-panel sct-team-levels">
        <div className="sct-team-title">
          <h2><Users size={22} fill="currentColor" /> Mon équipe</h2>
          <button type="button" className="sct-task-pill" onClick={() => document.getElementById("sct-reward-conditions")?.scrollIntoView({ behavior: "smooth" })}>
            <Target size={16} /> Centre des tâches <ArrowRight size={15} />
          </button>
        </div>
        {[
          { level: "Lv1", rate: "40 %", tone: "gold" },
          { level: "Lv2", rate: "2 %", tone: "silver" },
          { level: "Lv3", rate: "1 %", tone: "bronze" },
        ].map((row) => (
          <div className="sct-level-row" key={row.level}>
            <div className={`sct-level-badge ${row.tone}`}><Crown size={18} fill="currentColor" /><b>{row.level}</b></div>
            <div><strong>{row.rate}</strong><span>Commission</span></div>
            <div><strong className="sct-num">0</strong><span>Membres</span></div>
            <div><strong className="sct-num">FCFA 0</strong><span>Récompense</span></div>
          </div>
        ))}
      </section>

      <section id="sct-reward-conditions" className="sct-panel sct-conditions">
        <div className="sct-info-wedge"><Info size={18} fill="currentColor" /></div>
        <h2><Info size={18} /> Conditions des récompenses</h2>
        <ul>
          <li>Lorsqu’un filleul direct effectue son premier dépôt approuvé, une commission de <b>40 %</b> sur son montant est créditée une seule fois.</li>
          <li>Pour chaque filleul du niveau 2, une commission unique de <b>2 %</b> est créditée après validation de son premier dépôt.</li>
          <li>Pour chaque membre du niveau 3, une commission unique de <b>1 %</b> est enregistrée après approbation de son premier dépôt.</li>
        </ul>
      </section>
      <SctBottomNav active="equipe" />
      <style>{`
        .sct-team-page{padding:18px 10px 112px}
        .sct-team-header{display:flex;align-items:center;justify-content:space-between;padding:4px 5px 0}
        .sct-team-hero{height:134px;position:relative;margin:4px -1px 8px;overflow:hidden;display:flex;align-items:center}
        .sct-team-copy{position:relative;z-index:2;width:64%;padding-left:10px}
        .sct-team-copy h1{font-size:20px;line-height:1.08;margin:0 0 8px;color:#f8fafc;white-space:nowrap}
        .sct-team-copy h1 span{color:#ff8610}
        .sct-team-copy p{font-size:12px;line-height:1.35;margin:0;max-width:214px;color:#e2e9f1}
        .sct-hero-scooter{position:absolute;z-index:2;width:62%;height:140px;right:-10px;bottom:-4px;object-fit:contain;filter:drop-shadow(0 8px 8px #000)}
        .sct-hero-streak{position:absolute;left:-10%;right:-10%;height:2px;bottom:16px;transform:rotate(-3deg);background:linear-gradient(90deg,transparent,#31bfff 34%,#ff7900 75%,transparent);box-shadow:0 0 12px #ff7900}
        .sct-team-showcase{height:112px;border-radius:17px;margin-bottom:10px;background:linear-gradient(180deg,#152a3d,#06111d)}
        .sct-team-showcase img{width:100%;height:100%;object-fit:cover;display:block}
        .sct-showcase-dots{position:absolute;bottom:7px;left:0;right:0;display:flex;gap:5px;justify-content:center}
        .sct-showcase-dots i{height:6px;width:6px;border-radius:9px;background:#758492}.sct-showcase-dots i.active{background:#ff8b12;box-shadow:0 0 7px #ff7900}
        .sct-team-metrics{height:74px;border-radius:18px;display:grid;grid-template-columns:1fr 1fr;align-items:center;margin-bottom:10px;background:linear-gradient(115deg,#101f2d,#10283b 50%,#182638)}
        .sct-metric{display:flex;align-items:center;gap:10px;padding:0 13px;min-width:0}
        .sct-metric+ .sct-metric{border-left:1px solid rgba(172,213,239,.35)}
        .sct-metric strong{font-size:21px;display:block;line-height:1.05;font-weight:900}
        .sct-metric .metric-currency{font-size:17px}
        .sct-metric span{font-size:10px;white-space:nowrap;color:#d7e0e8}
        .sct-orange-icon{color:#ff8210}.sct-amber-icon{color:#ffb932;filter:drop-shadow(0 0 5px #f80)}
        .sct-invite-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:10px}
        .sct-invite-card{padding:12px 10px 10px;min-height:130px;border-radius:17px;display:flex;flex-direction:column}
        .sct-invite-card h2{font-family:Montserrat,sans-serif;font-size:11px;line-height:1;display:flex;align-items:center;gap:6px;margin:0 0 9px;font-weight:900;white-space:nowrap}
        .sct-invite-card h2 svg{color:#f5faff;filter:drop-shadow(0 0 4px #4fcaff)}
        .sct-invite-url{font-size:11px;line-height:1.5;margin:0 0 8px;overflow-wrap:anywhere;flex:1;color:#e6edf5}
        .sct-code-mark{color:#ffb52e;font-size:22px;line-height:14px}
        .sct-code-pill{border:1px solid #ff9c21;background:linear-gradient(#06121d,#102237);box-shadow:0 0 10px rgba(255,122,0,.55),inset 0 1px 5px #ff9b2940;border-radius:20px;text-align:center;padding:7px 2px;margin:2px 0 10px;font-size:14px;font-weight:900;letter-spacing:.3px}
        .sct-copy-button{height:32px;min-height:32px;border:1px solid #ffe5a4;border-radius:22px;color:#33200c;background:linear-gradient(180deg,#fff0bd,#ffb83c 66%,#f58214);box-shadow:inset 0 1px 2px #fff,0 0 12px #ff9d22a3;font-family:Montserrat,sans-serif;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;cursor:pointer;transition:transform .15s,filter .15s}
        .sct-copy-button:hover{filter:brightness(1.08);transform:translateY(-1px)}.sct-copy-button:active{transform:scale(.97)}
        .sct-team-levels{padding:12px 10px 9px;margin-bottom:10px;border-radius:18px}
        .sct-team-title{display:flex;align-items:center;justify-content:space-between;margin:0 0 7px;gap:6px}
        .sct-team-title h2{font-family:Montserrat,sans-serif;font-size:15px;margin:0;display:flex;align-items:center;gap:7px;font-weight:900}.sct-team-title h2 svg{color:#ff8a16}
        .sct-task-pill{display:flex;align-items:center;gap:5px;border:1px solid #ff9a28;color:#fff;border-radius:20px;padding:6px 8px;background:linear-gradient(180deg,#172b3d,#071421);font-size:10px;font-weight:800;box-shadow:0 0 10px #ff76004d;white-space:nowrap;cursor:pointer}
        .sct-task-pill svg:first-child{color:#ffad2e}
        .sct-level-row{display:grid;grid-template-columns:78px 1fr 1fr 1.2fr;align-items:center;min-height:43px;border-top:1px solid #a8d6f133;text-align:center}
        .sct-level-row>div:not(:first-child){border-left:1px solid #a8d6f133}
        .sct-level-row strong{display:block;font-size:14px;line-height:1.1;font-weight:900;white-space:nowrap}
        .sct-level-row span{display:block;font-size:9px;color:#d5e0ea;line-height:1.15}
        .sct-level-badge{height:30px;width:71px;border-radius:17px;display:flex;align-items:center;justify-content:center;gap:5px;font-size:14px;text-shadow:0 1px 3px #000;border:1px solid;box-shadow:inset 0 1px #ffffff80,0 0 9px currentColor}
        .sct-level-badge.gold{color:#ffca44;background:linear-gradient(#82520c,#2a1b0b);border-color:#ffb827}.sct-level-badge.silver{color:#d8edff;background:linear-gradient(#50667a,#172331);border-color:#b7dfff}.sct-level-badge.bronze{color:#ffb08a;background:linear-gradient(#6e3825,#211712);border-color:#f69463}
        .sct-conditions{position:relative;padding:12px 15px 12px 16px;border-radius:18px;overflow:hidden}
        .sct-conditions h2{display:flex;align-items:center;gap:7px;color:#ff9c19;font-size:13px;font-family:Montserrat,sans-serif;font-weight:900;margin:0 24px 7px 0}
        .sct-conditions ul{list-style:none;padding:0;margin:0}
        .sct-conditions li{position:relative;padding-left:14px;margin:0 0 4px;font-size:10px;line-height:1.35;color:#e6eaf0}
        .sct-conditions li:last-child{margin-bottom:0}.sct-conditions li:before{content:"";position:absolute;left:0;top:4px;width:6px;height:6px;border-radius:50%;background:#ff9217;box-shadow:0 0 6px #ff7900}
        .sct-conditions li b{color:#ffc060}
        .sct-info-wedge{position:absolute;right:0;top:0;width:44px;height:44px;background:linear-gradient(135deg,#ffc75a,#ff5d00);clip-path:polygon(0 0,100% 0,100% 100%);display:flex;justify-content:flex-end;align-items:flex-start;padding:6px;color:white}
        @media(max-width:360px){.sct-team-copy h1{font-size:18px}.sct-team-copy p{font-size:11px}.sct-metric{padding:0 8px;gap:6px}.sct-metric span{font-size:9px}.sct-invite-card{padding-left:8px;padding-right:8px}.sct-level-row{grid-template-columns:69px 1fr 1fr 1.1fr}.sct-level-badge{width:63px}}
      `}</style>
    </main>
  );
}

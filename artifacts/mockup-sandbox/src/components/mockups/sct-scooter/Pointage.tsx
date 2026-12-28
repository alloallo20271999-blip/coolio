import React, { useState } from "react";
import { CalendarCheck, Coins, Gift, Hand, ChevronRight, Check } from "lucide-react";
import "./_group.css";
import { SctBackHexButton, SctBottomNav, SctBrandLogo } from "./_shared/SctChrome";

export function Pointage() {
  const [checkedIn, setCheckedIn] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  return (
    <main className="sct-shell sct-checkin-page">
      <header className="sct-checkin-header">
        <SctBackHexButton onClick={() => window.history.back()} />
        <div className="sct-checkin-heading"><h1 className="sct-display">Pointage</h1><span /></div>
        <button type="button" className="sct-calendar-button" aria-label="Calendrier de pointage" aria-expanded={calendarOpen} onClick={() => setCalendarOpen((open) => !open)}><CalendarCheck size={21} /></button>
      </header>
      {calendarOpen && <div className="sct-calendar-popover"><CalendarCheck size={17} /><span>Historique du pointage</span><b>{checkedIn ? "Aujourd’hui · validé" : "Aujourd’hui · à effectuer"}</b></div>}

      <section className="sct-chamfer-wrap sct-lineup-frame">
        <div className="sct-chamfer-inner sct-lineup-inner">
          <div className="sct-lineup-brand"><SctBrandLogo compact /></div>
          <img src="/__mockup/images/sct-scooter/sct-scooter-12.webp" alt="Six scooters en présentation" />
        </div>
      </section>

      <section className="sct-chamfer-wrap sct-bonus-frame">
        <div className="sct-chamfer-inner sct-bonus-inner">
          <svg className="sct-laurel" viewBox="0 0 46 70" aria-hidden="true">
            <path d="M35 62C14 48 9 27 13 8" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M31 53C19 53 11 47 8 40c9-1 17 3 23 13ZM24 39C13 37 7 29 7 22c9 2 15 7 20 17ZM18 24C11 20 9 13 12 7c6 4 9 9 8 17Z" fill="currentColor" />
          </svg>
          <Coins size={44} className="sct-bonus-coins" />
          <div className="sct-bonus-copy"><span>Bonus cumulé</span><strong>FCFA 0</strong></div>
          <svg className="sct-laurel sct-laurel-right" viewBox="0 0 46 70" aria-hidden="true">
            <path d="M35 62C14 48 9 27 13 8" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M31 53C19 53 11 47 8 40c9-1 17 3 23 13ZM24 39C13 37 7 29 7 22c9 2 15 7 20 17ZM18 24C11 20 9 13 12 7c6 4 9 9 8 17Z" fill="currentColor" />
          </svg>
        </div>
      </section>

      <section className="sct-chamfer-wrap sct-checkin-stats-frame">
        <div className="sct-chamfer-inner sct-checkin-stats">
          <div className="sct-checkin-stat-list">
            <div className="sct-checkin-stat">
              <span className="sct-icon-box"><Gift size={28} /></span>
              <div><strong className="sct-num">50</strong><span>RÉCOMPENSE DU JOUR</span></div>
            </div>
            <div className="sct-checkin-stat">
              <span className="sct-icon-box"><CalendarCheck size={27} /></span>
              <div><strong className="sct-num">{checkedIn ? "1 jour" : "0 jour"}</strong><span>JOURS DE POINTAGE</span></div>
            </div>
          </div>
          <div className="sct-maxi-cut"><img src="/__mockup/images/sct-scooter/sct-black-maxi.png" alt="Scooter maxi noir" /></div>
        </div>
      </section>

      <div className="sct-cta-hex-wrap sct-checkin-cta">
        <button type="button" className="sct-cta-hex" onClick={() => setCheckedIn((value) => !value)}>
          <span className="sct-target-icon">{checkedIn ? <Check size={29} /> : <><span /><Hand size={21} /></>}</span>
          <span>{checkedIn ? "Pointé aujourd’hui" : "Pointer"}</span>
          {!checkedIn && <ChevronRight className="sct-double-chevron" size={27} />}
        </button>
      </div>
      <p className="sct-checkin-note">{checkedIn ? "Votre pointage du jour est enregistré." : "Un pointage par jour pour garder votre série."}</p>
      <SctBottomNav active="none" />
      <style>{`
        .sct-checkin-page{padding:16px 12px 128px;background-color:#020910;background-image:radial-gradient(ellipse 75% 36% at 50% 18%,rgba(28,96,148,.28),transparent 70%),radial-gradient(ellipse 65% 32% at 50% 82%,rgba(255,112,0,.14),transparent 70%),linear-gradient(180deg,#061524 0%,#030c17 55%,#020810 100%);color:#f8fafc}
        .sct-checkin-header{height:44px;display:grid;grid-template-columns:42px 1fr 42px;align-items:center;margin-bottom:10px}
        .sct-checkin-heading{text-align:center;position:relative}.sct-checkin-heading h1{font-size:26px;line-height:1;margin:0;font-weight:900;color:#ffffff;font-style:italic}.sct-checkin-heading span{display:block;width:82px;height:3px;margin:5px auto 0;border-radius:4px;background:linear-gradient(90deg,transparent,#ff7910,transparent);box-shadow:0 0 8px #f70}
        .sct-calendar-button{height:38px;width:38px;justify-self:end;border-radius:12px;color:#fff;background:linear-gradient(150deg,#1b3449,#07131f);border:1px solid #84c9f166;box-shadow:inset 0 1px #fff3,0 4px 10px #0008;display:grid;place-items:center;cursor:pointer}.sct-calendar-button svg{color:#f4f8ff}
        .sct-calendar-popover{position:absolute;z-index:20;top:59px;right:13px;display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid #ff9b30;border-radius:12px;background:linear-gradient(145deg,#172d40,#06111c);box-shadow:0 8px 20px #000b,0 0 12px #ff790044;color:#f1f6fb;font-size:11px}.sct-calendar-popover svg{color:#ffb435}.sct-calendar-popover b{color:#ffc469;font-size:10px}
        .sct-lineup-frame{height:212px;margin-bottom:10px}
        .sct-lineup-inner{display:flex;flex-direction:column;justify-content:flex-start;padding:0 8px 8px;background-image:linear-gradient(180deg,rgba(4,14,26,.78),rgba(3,11,20,.92)),url("/__mockup/images/sct-scooter/sct-night-skyline.png");background-size:cover;background-position:center}
        .sct-lineup-brand{z-index:1;align-self:center;margin-top:9px;margin-bottom:6px;filter:drop-shadow(0 2px 8px #000)}
        .sct-lineup-inner>img{width:100%;height:152px;object-fit:cover;object-position:center 55%;border-radius:10px;border:1px solid rgba(132,206,248,.28);filter:brightness(.92) contrast(1.06)}
        .sct-bonus-frame{height:84px;margin-bottom:10px}
        .sct-bonus-inner{display:flex;align-items:center;justify-content:center;gap:11px;background:linear-gradient(145deg,#0d2031,#14293b 52%,#06121f)}
        .sct-bonus-coins{color:#ffbb35;fill:#e88915;filter:drop-shadow(0 0 7px #ff9e14);flex:0 0 auto}
        .sct-bonus-copy{text-align:center;display:flex;flex-direction:column}
        .sct-bonus-copy span{font-size:16px;font-weight:700;font-style:italic;color:#dbe8f4}
        .sct-bonus-copy strong{font-family:Montserrat,sans-serif;font-size:32px;line-height:1.05;font-style:italic;font-weight:900;color:#ff9c20;text-shadow:0 2px 0 #772300,0 0 13px #f70}
        .sct-laurel{width:38px;height:58px;color:#ffcd60;filter:drop-shadow(0 0 6px #f80);transform:rotate(-4deg)}
        .sct-laurel-right{transform:scaleX(-1) rotate(-4deg)}
        .sct-checkin-stats-frame{height:196px;margin-bottom:14px}
        .sct-checkin-stats{display:grid;grid-template-columns:1.25fr .95fr;background:linear-gradient(145deg,#0b1c2c,#06121e 70%,#132638)}
        .sct-checkin-stat-list{display:flex;flex-direction:column;justify-content:center;padding:8px 10px 8px 14px;gap:12px}
        .sct-checkin-stat{display:flex;align-items:center;gap:11px;min-height:66px}
        .sct-icon-box{width:50px;height:50px;flex:0 0 50px;color:#ffbb40}
        .sct-icon-box svg{filter:drop-shadow(0 0 5px #ff8a00)}
        .sct-checkin-stat strong{display:block;font-family:Montserrat,sans-serif;font-style:italic;font-size:27px;line-height:1.05;font-weight:900;white-space:nowrap;color:#ffffff}
        .sct-checkin-stat span:not(.sct-icon-box){font-size:9px;white-space:nowrap;letter-spacing:.2px;color:#b8cadb}
        .sct-maxi-cut{position:relative;overflow:hidden;clip-path:polygon(26% 0,100% 0,100% 100%,0 100%);margin-left:-16px}
        .sct-maxi-cut:before{content:"";position:absolute;z-index:1;left:22%;top:-10%;height:120%;width:5px;transform:skew(-18deg);background:linear-gradient(#2fc8ff,#ff7800);box-shadow:0 0 12px #ff7900}
        .sct-maxi-cut img{width:100%;height:100%;object-fit:cover;object-position:center;background:#081624}
        .sct-checkin-cta{margin:0 4px;background:transparent;padding:0;clip-path:none}
        .sct-checkin-cta .sct-cta-hex{min-height:60px;border-radius:999px;clip-path:none;border:1.5px solid #ffd584;font-size:26px;text-shadow:0 2px 4px #a33100;gap:16px;box-shadow:0 6px 22px rgba(255,115,0,.55),inset 0 1px 2px rgba(255,245,220,.65)}
        .sct-target-icon{position:relative;width:40px;height:40px;border:2.5px solid #fff;border-radius:50%;display:grid;place-items:center;box-shadow:0 0 10px #fff8}
        .sct-target-icon>span{position:absolute;width:24px;height:24px;border:1.8px solid #fff;border-radius:50%}.sct-target-icon svg{position:relative;z-index:1;filter:drop-shadow(0 2px 2px #9b3a00)}.sct-double-chevron{stroke-width:3.5}
        .sct-checkin-note{text-align:center;color:#9eb5c8;font-size:10.5px;margin:8px 0 0;min-height:14px}
        @media(max-width:360px){.sct-lineup-frame{height:196px}.sct-lineup-inner>img{height:140px}.sct-checkin-stat{gap:7px}.sct-checkin-stat strong{font-size:24px}.sct-checkin-stat span:not(.sct-icon-box){font-size:8px}.sct-icon-box{width:44px;height:44px;flex-basis:44px}.sct-bonus-copy strong{font-size:28px}.sct-laurel{width:32px}}
      `}</style>
    </main>
  );
}

import React, { useState } from "react";
import { X, Megaphone, CalendarDays, Coins, Gift, Users, Zap, ChartNoAxesColumnIncreasing, Send } from "lucide-react";
import "./_group.css";
import { SctBottomNav, SctBrandLogo } from "./_shared/SctChrome";

export function PopupAvis() {
  const [open, setOpen] = useState(true);
  const rows = [
    { icon: CalendarDays, content: <>Bienvenue sur <b>Scooter.</b> Retrouvez vos produits, votre équipe et le suivi de vos opérations.</> },
    { icon: Coins, content: <>Déposez dès <em>2 000 FCFA</em> ; retirez dès <em>1 500 FCFA</em>, selon les conditions du compte.</> },
    { icon: Gift, content: <>Bonus d’inscription : <em>1 500 FCFA.</em></> },
    { icon: Users, content: <><b>Parrainage :</b> retrouvez vos taux et vos commissions sur la page <em>Équipe.</em></> },
    { icon: Zap, content: <>Revenus des produits achetés crédités toutes les <em>24 h</em>, selon leurs conditions.</> },
    { icon: ChartNoAxesColumnIncreasing, content: <>Consultez le <em>revenu quotidien</em> et la <em>durée</em> sur chaque fiche avant l’achat.</> },
  ];
  return (
    <main className="sct-shell sct-avis-page">
      <div className="sct-avis-backdrop">
        <div className="sct-avis-bg-scooter" />
        <header className="sct-avis-bg-header"><SctBrandLogo /><span>Bienvenue sur votre espace</span></header>
        <div className="sct-avis-bg-cards"><div /><div /><div /></div>
        <SctBottomNav active="accueil" />
      </div>
      {open ? (
        <div className="sct-avis-scrim">
          <section className="sct-avis-modal" role="dialog" aria-modal="true" aria-labelledby="sct-avis-title">
            <div className="sct-avis-metal">
              <div className="sct-avis-crest">
                <SctBrandLogo />
                <button type="button" className="sct-avis-close" aria-label="Fermer l’avis" onClick={() => setOpen(false)}><X size={24} strokeWidth={3} /></button>
              </div>
              <div className="sct-avis-ribbon" id="sct-avis-title"><Megaphone size={27} /><span>AVIS</span></div>
              <div className="sct-avis-rows">
                {rows.map(({ icon: Icon, content }, index) => (
                  <article className="sct-avis-row" key={index}>
                    <div className={`sct-avis-row-icon tint-${index}`}><Icon size={28} strokeWidth={2.3} /></div>
                    <p>{content}</p>
                  </article>
                ))}
              </div>
              <button type="button" className="sct-telegram-cta" onClick={() => window.open("https://t.me/", "_blank", "noopener,noreferrer")}>
                <span className="sct-telegram-icon"><Send size={26} fill="currentColor" /></span>
                <span>Cliquez pour ouvrir Telegram <b>»</b></span>
              </button>
            </div>
          </section>
        </div>
      ) : (
        <button type="button" className="sct-avis-reopen" onClick={() => setOpen(true)}>Afficher l’avis</button>
      )}
      <style>{`
        .sct-avis-page{min-height:100dvh;overflow:hidden}
        .sct-avis-backdrop{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse at 50% 28%,#18344b 0,#07131f 56%,#020810 100%)}
        .sct-avis-bg-scooter{position:absolute;inset:0;background:url("/__mockup/images/sct-scooter/sct-black-maxi.png") center 34%/130% auto no-repeat;opacity:.34;filter:blur(3px) brightness(.72)}
        .sct-avis-bg-header{position:absolute;top:26px;left:18px;right:18px;display:flex;justify-content:space-between;align-items:center;opacity:.48}
        .sct-avis-bg-header>span{font-size:11px;color:#b9c9d5}
        .sct-avis-bg-cards{position:absolute;top:220px;left:15px;right:15px;display:grid;gap:12px;opacity:.42}
        .sct-avis-bg-cards div{height:90px;border-radius:17px;border:1px solid #8abedf;background:linear-gradient(140deg,#1b3347,#091624)}
        .sct-avis-scrim{position:absolute;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;padding:13px;background:rgba(0,5,10,.53);backdrop-filter:blur(4px)}
        .sct-avis-modal{position:relative;width:100%;max-width:392px;padding:4px;background:linear-gradient(135deg,#d7ecff 0%,#ff7d0b 19%,#273f53 28%,#ff7900 51%,#15344b 70%,#ff7c0c 89%,#c6e7ff 100%);clip-path:polygon(11% 0,89% 0,100% 10%,100% 90%,89% 100%,11% 100%,0 90%,0 10%);filter:drop-shadow(0 10px 25px #000)}
        .sct-avis-metal{position:relative;padding:14px 14px 16px;clip-path:polygon(10.5% 0,89.5% 0,100% 10%,100% 90%,89.5% 100%,10.5% 100%,0 90%,0 10%);background:radial-gradient(ellipse at 50% 0%,#1a354b 0,#091724 40%,#06101b 100%);box-shadow:inset 0 0 0 1px #9edbff,inset 0 -5px 14px #ff6b0044;min-height:670px;display:flex;flex-direction:column}
        .sct-avis-metal:before,.sct-avis-metal:after{content:"";position:absolute;top:11%;bottom:9%;width:3px;background:linear-gradient(transparent,#ff5c00 12%,#ff9e20 50%,#ff5100 88%,transparent);box-shadow:0 0 12px #ff6500;pointer-events:none}.sct-avis-metal:before{left:4px}.sct-avis-metal:after{right:4px}
        .sct-avis-crest{height:82px;display:flex;align-items:flex-start;justify-content:center;padding-top:8px;position:relative}
        .sct-avis-crest .inline-flex{transform:scale(1.12);transform-origin:top center}
        .sct-avis-close{position:absolute;right:-4px;top:0;width:43px;height:43px;border:1px solid #ffb743;color:white;background:linear-gradient(145deg,#ff991b,#d63d00 65%,#35180d);clip-path:polygon(28% 0,72% 0,100% 28%,100% 72%,72% 100%,28% 100%,0 72%,0 28%);box-shadow:0 0 12px #ff6900;display:grid;place-items:center;cursor:pointer;transition:transform .15s}.sct-avis-close:hover{transform:rotate(5deg) scale(1.04)}
        .sct-avis-ribbon{position:relative;z-index:1;margin:-1px auto 15px;width:58%;height:54px;display:flex;align-items:center;justify-content:center;gap:12px;color:#fff;background:linear-gradient(180deg,#ffb541,#fc6500 54%,#b93000);border:2px solid #ffd077;clip-path:polygon(12% 0,88% 0,100% 50%,88% 100%,12% 100%,0 50%);box-shadow:inset 0 1px 2px #fff8,0 0 14px #ff6a00}
        .sct-avis-ribbon svg{filter:drop-shadow(0 2px 3px #721800)}.sct-avis-ribbon span{font-family:Montserrat,sans-serif;font-size:25px;font-style:italic;font-weight:900;text-shadow:0 2px 4px #822600}
        .sct-avis-rows{display:flex;flex-direction:column;gap:9px;flex:1}
        .sct-avis-row{position:relative;min-height:62px;display:grid;grid-template-columns:68px 1fr;align-items:stretch;padding:1.5px;background:linear-gradient(135deg,rgba(132,206,248,.5),rgba(20,44,68,.92) 32%,rgba(12,28,44,.96) 72%,rgba(255,140,24,.55));clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 12px,100% calc(100% - 12px),calc(100% - 12px) 100%,12px 100%,0 calc(100% - 12px),0 12px);filter:drop-shadow(0 4px 6px #000)}
        .sct-avis-row-icon{margin:1px;display:grid;place-items:center;color:#77d8ff;background:linear-gradient(145deg,#142c44,#071320);clip-path:polygon(10px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 10px)}
        .sct-avis-row-icon svg{filter:drop-shadow(0 0 5px currentColor)}
        .sct-avis-row-icon.tint-1,.sct-avis-row-icon.tint-2{color:#ffbd3e}.sct-avis-row-icon.tint-3{color:#69cfff}.sct-avis-row-icon.tint-4{color:#ffb324}.sct-avis-row-icon.tint-5{color:#ff7986}
        .sct-avis-row p{position:relative;margin:0;padding:8px 10px 8px 11px;align-self:center;color:#eef4fa;font-size:12px;line-height:1.34;background:linear-gradient(135deg,rgba(15,34,52,.94),rgba(7,18,30,.98))}
        .sct-avis-row p:before{content:"";position:absolute;left:0;top:13%;height:74%;width:2px;background:linear-gradient(transparent,#ff8d1a,transparent);box-shadow:0 0 5px #f70}
        .sct-avis-row b{font-weight:900}.sct-avis-row em{font-style:italic;color:#ff9f20;font-weight:900}
        .sct-telegram-cta{position:relative;display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;margin:12px 0 0;padding:6px 14px;color:white;border:1.5px solid #ffd57b;background:linear-gradient(180deg,#ffad24,#ff6300 55%,#c73500);clip-path:polygon(8% 0,92% 0,100% 50%,92% 100%,8% 100%,0 50%);box-shadow:inset 0 2px 3px #fff9,0 0 15px #ff6800,0 5px 10px #0009;font-family:Montserrat,sans-serif;font-size:13px;font-weight:900;font-style:italic;white-space:nowrap;cursor:pointer;transition:filter .15s,transform .15s}
        .sct-telegram-cta:hover{filter:brightness(1.12);transform:translateY(-1px)}.sct-telegram-cta:active{transform:scale(.985)}
        .sct-telegram-icon{height:38px;width:44px;flex-shrink:0;display:grid;place-items:center;border-right:1px solid #fff7}.sct-telegram-cta b{font-size:20px;margin-left:3px}
        .sct-avis-reopen{position:absolute;z-index:51;left:50%;top:43%;transform:translate(-50%,-50%);border:1px solid #ff9d31;border-radius:24px;padding:12px 22px;color:white;background:linear-gradient(#ff9d23,#e84e00);box-shadow:0 0 14px #ff7b00;cursor:pointer}
        @media(max-height:740px){.sct-avis-scrim{padding:8px}.sct-avis-metal{min-height:0;padding:10px 12px 12px}.sct-avis-crest{height:64px}.sct-avis-ribbon{height:46px;margin-bottom:10px}.sct-avis-rows{gap:6px}.sct-avis-row{min-height:58px}.sct-avis-row p{font-size:11.6px}.sct-telegram-cta{min-height:60px;margin-top:10px}}
        @media(max-width:360px){.sct-avis-row{grid-template-columns:62px 1fr}.sct-avis-row p{font-size:11.4px}.sct-avis-metal{padding-left:10px;padding-right:10px}.sct-telegram-cta{font-size:13px}}
      `}</style>
    </main>
  );
}

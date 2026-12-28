import React, { useState } from "react";
import { ChevronDown, ChevronRight, Copy, Eye, EyeOff, Gift, Info, Headphones, ChartNoAxesColumn, Bookmark, CreditCard, LockKeyhole, ReceiptText, LogOut, Target, ArrowRight, Crown } from "lucide-react";
import "./_group.css";
import { SctBottomNav, SctScooterWordmark } from "./_shared/SctChrome";
import { SctActionDock } from "./_shared/SctBits";

const base = "/__mockup/images/sct-scooter/";
const menu = [
  { label: "À propos de nous", Icon: Info },
  { label: "Service client", Icon: Headphones },
  { label: "Détails du solde", Icon: ChartNoAxesColumn },
  { label: "Règlement", Icon: Bookmark },
  { label: "Lier un compte mobile", Icon: CreditCard },
  { label: "Modifier le mot de passe", Icon: LockKeyhole },
  { label: "Historique des dépôts", Icon: ReceiptText },
  { label: "Historique des retraits", Icon: ReceiptText },
];

export function Moi() {
  const [visible, setVisible] = useState(true);
  const [copied, setCopied] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const copyPhone = async () => {
    try { await navigator.clipboard.writeText("+229 0544220879"); } catch { /* Preview may not grant clipboard access. */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <main className="sct-shell min-h-[100dvh] pb-28">
      <header className="relative h-[126px] overflow-hidden">
        <img src={base + "sct-night-skyline.png"} alt="" className="absolute inset-0 h-full w-full object-cover object-center opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#030d17]/70 via-transparent to-[#030d17]/30" />
        <div className="relative z-10 flex items-start justify-between px-4 pt-4">
          <div><SctScooterWordmark size={23} /><p className="ml-11 mt-0.5 text-[11px] text-slate-200">Bienvenue sur Scooter</p></div>
          <button type="button" onClick={() => setSelected("Déconnexion")} aria-label="Déconnexion" className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300/40 bg-slate-900/60 text-white"><LogOut className="h-4 w-4" /></button>
        </div>
        <img src={base + "sct-orange-rider.png"} alt="" className="absolute -bottom-5 right-1 h-[105px] w-[52%] object-contain object-right-bottom" />
      </header>
      <div className="relative z-10 -mt-1 space-y-3 px-3">
        <section className="sct-panel relative min-h-[160px] overflow-hidden rounded-[22px] border border-orange-300/60 px-5 py-4">
          <div className="absolute inset-y-0 right-0 w-[34%] bg-gradient-to-br from-[#ff9b20]/90 via-[#10253a] to-[#061321]" style={{ clipPath: "polygon(46% 0,100% 0,100% 100%,0 100%)" }} />
          <img src={base + "sct-black-maxi.png"} alt="" className="absolute bottom-0 right-0 h-[126px] w-[42%] object-contain object-bottom opacity-65" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full border-[4px] border-[#ff8e19] bg-gradient-to-br from-white via-slate-100 to-slate-400 shadow-[0_0_18px_rgba(255,132,0,.7)]"><span className="sct-display text-[21px] italic text-[#081a2a]">SCT</span></div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5"><span className="sct-num whitespace-nowrap text-[15px] font-extrabold">+229 0544220879</span><button type="button" onClick={copyPhone} aria-label="Copier le numéro" className="rounded-md bg-slate-950/40 p-1.5 text-white"><Copy className="h-4 w-4" /></button></div>
              <button type="button" onClick={() => setSelected("Niveau VIP")} className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#ffc34d] bg-gradient-to-r from-[#b57410] to-[#3a270b] px-3 py-1 text-[12px] font-bold text-white shadow-[0_0_10px_rgba(255,174,32,.25)]"><Crown className="h-4 w-4 text-amber-200" /> Lv— <ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="relative z-10 mt-3">
            <div className="flex items-center gap-2"><div className="sct-display sct-num text-[26px] leading-none">FCFA <span className="text-[#ff8b1b]">{visible ? "1,500" : "•••••"}</span></div><button type="button" aria-label={visible ? "Masquer le solde" : "Afficher le solde"} onClick={() => setVisible(!visible)} className="rounded-full border border-slate-300/40 bg-slate-950/40 p-1.5">{visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button></div>
            <p className="mt-0.5 text-[14px] text-slate-200">Mon solde</p>
          </div>
          {copied && <span role="status" className="absolute right-4 top-3 z-20 rounded-full bg-orange-500 px-2 py-1 text-[10px] font-bold">Numéro copié</span>}
        </section>
        <SctActionDock />
        <button type="button" onClick={() => setSelected("Centre de missions")} className="sct-panel relative flex h-[104px] w-full items-center overflow-hidden rounded-[19px] px-4 text-left">
          <div className="absolute inset-0 bg-gradient-to-r from-[#071728] via-[#102941] to-[#24150a]" />
          <img src={base + "sct-orange-scooter.png"} alt="Scooter SCT" className="absolute bottom-0 right-14 h-[94px] w-auto object-contain opacity-85" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071728] via-[#071728]/70 to-transparent" />
          <div className="relative z-10 max-w-[65%]">
            <div className="sct-display flex items-center gap-1 text-[17px] italic"><Target className="h-4 w-4 text-[#ff9b22]" /> CENTRE DE <span className="text-[#ff8613]">MISSIONS</span></div>
            <p className="mt-1 text-[10px] leading-tight text-slate-100">Réclamez dès maintenant vos récompenses surprises</p>
          </div>
          <span className="relative z-10 ml-auto rounded-full bg-gradient-to-b from-[#ffb127] to-[#e95000] px-4 py-2 text-[11px] font-extrabold shadow-[0_0_15px_rgba(255,121,0,.5)]">ALLER <ArrowRight className="ml-1 inline h-4 w-4" /></span>
          <div className="absolute bottom-2 left-5 z-10 flex gap-1.5"><i className="h-1.5 w-3 rounded-full bg-[#ff7910]" /><i className="h-1.5 w-1.5 rounded-full bg-white" /><i className="h-1.5 w-1.5 rounded-full bg-white/70" /></div>
        </button>
        <section className="sct-panel rounded-[20px] p-2">
          <div className="divide-y divide-slate-400/25">
            {menu.map(({ label, Icon }) => <button type="button" key={label} onClick={() => setSelected(label)} className="flex min-h-[38px] w-full items-center gap-3 px-2 text-left transition-colors hover:bg-white/5 active:bg-orange-500/10">
              <span className="sct-icon-box flex h-[29px] w-[31px] shrink-0 items-center justify-center"><Icon className="h-[17px] w-[17px] text-[#ffae38]" /></span>
              <span className="flex-1 text-[12px] font-medium">{label}</span><ChevronRight className="h-4 w-4 text-slate-100" />
            </button>)}
          </div>
          <button type="button" onClick={() => setGiftOpen(!giftOpen)} aria-expanded={giftOpen} className="mt-2 flex min-h-[47px] w-full items-center gap-3 rounded-xl border border-orange-300/90 bg-gradient-to-r from-[#41250e] via-[#172332] to-[#371d0b] px-3 text-left shadow-[0_0_13px_rgba(255,121,0,.25),inset_0_1px_0_rgba(255,205,139,.3)]">
            <Gift className="h-6 w-6 text-[#ffae28]" /><span className="flex-1 text-[12px] font-extrabold">Échanger un cadeau</span>{giftOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
          {giftOpen && <div className="px-3 py-3 text-[11px] leading-relaxed text-slate-300">Saisissez votre code cadeau dans votre espace de récompenses pour consulter son éligibilité. <button type="button" onClick={() => setSelected("Échange de cadeau")} className="ml-1 font-bold text-[#ff9a26]">Continuer</button></div>}
        </section>
        {selected && <div role="status" className="sct-panel flex items-center justify-between rounded-xl px-4 py-3 text-xs"><span>{selected} — cette rubrique sera bientôt disponible.</span><button onClick={() => setSelected("")} aria-label="Fermer" className="text-orange-300">Fermer</button></div>}
      </div>
      <SctBottomNav active="moi" />
    </main>
  );
}

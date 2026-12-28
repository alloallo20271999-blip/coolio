import React from "react";
import { ArrowRight, Bell, ChevronRight, Star } from "lucide-react";
import "./_group.css";
import { SctBrandLogo, SctBellButton, SctBottomNav } from "./_shared/SctChrome";
import { SctActionDock, SctMetricIcon } from "./_shared/SctBits";

const img = "/__mockup/images/sct-scooter/";

function StatCard({ amount, label, image, icon }: { amount: string; label: string; image: string; icon: "wallet" | "coins" }) {
  return (
    <div className="sct-panel relative min-h-[118px] overflow-hidden rounded-[20px]">
      <div className="absolute inset-y-0 right-0 w-[52%] overflow-hidden bg-[#061321]" style={{ clipPath: "polygon(20% 0,100% 0,100% 100%,0 100%)" }}>
        <img src={img + image} alt="" className="h-full w-full object-cover object-center" />
        <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(108deg,rgba(255,134,20,.95) 0%,rgba(255,88,0,.45) 5%,transparent 13%)" }} />
      </div>
      <div className="relative z-10 flex h-full min-h-[118px] w-[58%] flex-col justify-center px-5">
        <div className="sct-display sct-num text-[26px] leading-none text-white">FCFA <span className="text-[#ff8515]">{amount}</span></div>
        <div className="mt-1 text-[13.5px] text-slate-200">{label}</div>
        <div className="mt-2"><SctMetricIcon type={icon} /></div>
      </div>
    </div>
  );
}

export function Accueil() {
  return (
    <main className="sct-shell pb-28">
      <section className="relative h-[314px] overflow-hidden">
        <img src={img + "sct-night-skyline.png"} alt="" className="absolute inset-0 h-full w-full object-cover object-center opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020a13]/70 via-transparent to-[#04111e]" />
        <header className="relative z-10 flex items-center justify-between px-5 pt-5">
          <SctBrandLogo />
          <SctBellButton />
        </header>
        <div className="absolute bottom-0 left-0 right-0 h-[214px]">
          <img src={img + "sct-black-maxi.png"} alt="Scooter maxi noir" className="absolute bottom-[-4px] right-[-17px] z-[1] h-[218px] w-[75%] object-contain object-bottom drop-shadow-[0_14px_15px_rgba(0,0,0,.8)]" />
          <div className="absolute left-5 top-7 z-10">
            <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-orange-200/70 bg-gradient-to-r from-[#ff9c1e] to-[#e94e00] px-3 py-1 text-[11px] font-extrabold text-white shadow-[0_0_15px_rgba(255,110,0,.5)]"><Star className="h-3 w-3" /> Nouveauté</div>
            <div className="sct-display text-[37px] italic leading-[.82] text-white">SCT<br /><span className="text-[#ff7910]">SCOOTER</span></div>
          </div>
          <div className="absolute bottom-5 left-7 z-10 flex gap-2"><i className="h-2 w-3 rounded-full bg-[#ff7900] shadow-[0_0_8px_#ff7900]" /><i className="h-1.5 w-1.5 rounded-full bg-white/80" /><i className="h-1.5 w-1.5 rounded-full bg-white/80" /></div>
        </div>
      </section>
      <div className="relative z-10 -mt-1 space-y-3 px-3">
        <SctActionDock />
        <button type="button" className="sct-panel flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-[12px] font-semibold">
          <Bell className="h-5 w-5 shrink-0 text-[#ff9b20] drop-shadow-[0_0_6px_rgba(255,121,0,.7)]" />
          <span className="flex-1">Consultez vos opérations dans l’historique</span><ChevronRight className="h-5 w-5" />
        </button>
        <StatCard amount="1,500" label="Solde du compte" image="sct-black-maxi.png" icon="wallet" />
        <StatCard amount="0" label="Revenus cumulés" image="sct-orange-scooter.png" icon="coins" />
        <button type="button" className="sct-panel relative flex h-[102px] w-full items-center overflow-hidden rounded-[20px] text-left">
          <img src={img + "sct-night-skyline.png"} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
          <img src={img + "sct-orange-rider.png"} alt="Scooter SCT" className="absolute bottom-0 left-2 h-[96px] w-[46%] object-contain object-left-bottom" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#071523]/45 to-[#071523]/95" />
          <div className="relative z-10 ml-auto flex items-center gap-3 pr-4">
            <div><div className="sct-display text-[23px] italic">Scooter</div><div className="text-[11px] text-slate-200">Votre espace membre</div></div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200 bg-gradient-to-br from-[#ffb332] to-[#e54b00] shadow-[0_0_15px_rgba(255,113,0,.7)]"><ArrowRight className="h-5 w-5" /></span>
          </div>
        </button>
      </div>
      <SctBottomNav active="accueil" />
    </main>
  );
}

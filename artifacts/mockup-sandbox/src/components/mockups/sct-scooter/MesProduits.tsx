import React from "react";
import {
  ChevronLeft,
  Box,
  Coins,
  Sun,
  BarChart3,
  Clock,
  ShoppingCart,
  CalendarCheck,
  Home,
  Users,
  User,
  ChevronsRight,
  ChevronDown,
} from "lucide-react";
import "./_ultra.css";

const PRODUCT_ROWS = [
  { Icon: Sun, label: "Revenu quotidien", value: "FCFA 500" },
  { Icon: BarChart3, label: "Revenu total", value: "FCFA 90,000" },
  { Icon: Clock, label: "Période de validité", value: "180 jours" },
  { Icon: ShoppingCart, label: "Heure d’achat", value: "11/12/2026 04:54:55" },
  { Icon: Coins, label: "Revenus déjà versés", value: "FCFA 0" },
  { Icon: CalendarCheck, label: "Prochain versement", value: "12/12/2026 04:54:55" },
];

export default function MesProduits() {
  return (
    <div className="sctu-root flex flex-col justify-between pb-24">
      <div className="sctu-bg-mesh" />
      <div className="sctu-content flex flex-col gap-3.5 px-3 pt-2.5">
        {/* HEADER */}
        <header className="relative overflow-hidden rounded-xl pb-2.5">
          <img
            src="/__mockup/images/sct-scooter/sct-night-skyline.png"
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="relative z-10 flex items-center justify-between pt-1">
            <div className="flex items-center gap-3">
              <button type="button" className="sctu-oct-btn" aria-label="Retour">
                <span>
                  <ChevronLeft className="h-5 w-5" strokeWidth={2.6} />
                </span>
              </button>
              <h1 className="sctu-title text-[24px] leading-none">Mes produits</h1>
            </div>
            <div className="flex flex-col items-end leading-none">
              <span className="sctu-title text-[22px]">SCT</span>
              <span className="h-[3.5px] w-11 -mt-0.5 rounded-full bg-gradient-to-r from-[#ff4d00] via-[#ffa524] to-transparent" />
              <span className="text-[12px] font-extrabold italic tracking-wide text-slate-100 mt-0.5">
                Scooter
              </span>
            </div>
          </div>
          <div className="sctu-laser-orange mt-2.5" />
        </header>

        {/* SPLIT OCTAGONAL SUMMARY DASHBOARD */}
        <section className="sctu-frame-outer">
          <div className="sctu-frame-inner sctu-cyan-glow grid grid-cols-[1fr_2px_1.15fr] items-center gap-2 px-3 py-3.5">
            {/* Left: Quantité achetée */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="relative flex h-11 w-11 items-center justify-center">
                  <span className="absolute bottom-0 h-2.5 w-10 rounded-full bg-[#ff7900]/45 blur-[3px]" />
                  <Box className="relative h-8 w-8 text-[#7be7ff] drop-shadow-[0_0_8px_rgba(69,223,255,0.8)]" strokeWidth={1.8} />
                </div>
                <span className="text-[12.5px] font-bold leading-tight text-slate-100">
                  Quantité<br />achetée
                </span>
              </div>
              <div className="sctu-field-pill sctu-field-pill--gold w-full max-w-[116px]">
                <div className="sctu-gold-num text-center text-[22px] leading-none py-1">1</div>
              </div>
            </div>

            {/* Center incandescent orange divider */}
            <div
              className="h-20 w-[2px] self-center"
              style={{
                background: "linear-gradient(180deg, transparent 0%, #ff8c1a 35%, #ffd275 50%, #ff6a00 65%, transparent 100%)",
                boxShadow: "0 0 10px rgba(255, 121, 0, 0.9)",
              }}
            />

            {/* Right: Mes revenus */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="relative flex h-11 w-11 items-center justify-center">
                  <span className="absolute bottom-0 h-2.5 w-10 rounded-full bg-[#ff7900]/45 blur-[3px]" />
                  <Coins className="relative h-8 w-8 text-[#ffbe3b] drop-shadow-[0_0_8px_rgba(255,180,40,0.85)]" strokeWidth={1.8} />
                </div>
                <span className="text-[12.5px] font-bold leading-tight text-slate-100">
                  Mes revenus
                </span>
              </div>
              <div className="sctu-field-pill sctu-field-pill--gold w-full">
                <div className="sctu-gold-num text-center text-[20px] leading-none py-1">
                  FCFA 0
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ASYMMETRIC PRODUCT VIP CARD */}
        <article className="sctu-frame-outer">
          <div className="sctu-frame-inner sctu-cyan-glow grid grid-cols-[126px_1fr] gap-2.5 p-2.5">
            {/* Left: Vertical Octagonal Scooter Photo Frame */}
            <div
              className="relative flex flex-col justify-end overflow-hidden p-[2px]"
              style={{
                background: "linear-gradient(180deg, #ff9924 0%, #45dfff 48%, #ff6a00 100%)",
                clipPath: "polygon(12px 0%, calc(100% - 12px) 0%, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0% calc(100% - 12px), 0% 12px)",
              }}
            >
              <div
                className="relative flex h-full min-h-[258px] w-full flex-col items-center justify-end overflow-hidden bg-[#061425]"
                style={{
                  clipPath: "polygon(11px 0%, calc(100% - 11px) 0%, 100% 11px, 100% calc(100% - 11px), calc(100% - 11px) 100%, 11px 100%, 0% calc(100% - 11px), 0% 11px)",
                }}
              >
                <img
                  src="/__mockup/images/sct-scooter/sct-night-skyline.png"
                  alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-65"
                />
                <div className="pointer-events-none absolute bottom-4 h-7 w-24 rounded-full border-2 border-[#ff8c1a]/85 bg-[#ff6a00]/30 blur-[2px]" />
                <img
                  src="/__mockup/images/sct-scooter/sct-orange-scooter.png"
                  alt="Scooter VIP1"
                  className="relative z-10 h-[205px] w-[118%] max-w-none object-contain object-bottom drop-shadow-[0_10px_18px_rgba(0,0,0,0.88)]"
                />
              </div>
            </div>

            {/* Right: Product Title + Price + 6 Data Rows */}
            <div className="flex min-w-0 flex-col justify-between py-0.5">
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <h2 className="sctu-title text-[16px] leading-tight truncate">
                    Scooter VIP1
                  </h2>
                  <span
                    className="shrink-0 px-2.5 py-1 text-[11.5px] font-black italic text-white"
                    style={{
                      background: "linear-gradient(180deg, #ff9924 0%, #e04d00 100%)",
                      border: "1px solid rgba(255, 224, 150, 0.7)",
                      clipPath: "polygon(7px 0%, calc(100% - 7px) 0%, 100% 50%, calc(100% - 7px) 100%, 7px 100%, 0% 50%)",
                    }}
                  >
                    FCFA 2,000
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1">
                  <ChevronsRight className="h-3.5 w-3.5 text-[#ff8c1a]" strokeWidth={3} />
                  <div className="sctu-laser-cyan flex-1" />
                </div>
              </div>

              <div className="mt-1.5 flex flex-col gap-1.5">
                {PRODUCT_ROWS.map(({ Icon, label, value }) => (
                  <div key={label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="sctu-icon-oct !h-6 !w-6">
                          <span><Icon className="h-3 w-3 text-[#ffad33]" /></span>
                        </span>
                        <span className="text-[10px] font-semibold leading-[1.15] text-slate-200">
                          {label}
                        </span>
                      </div>
                      <span className="shrink-0 text-[10px] font-extrabold text-white tabular-nums whitespace-nowrap">
                        : {value}
                      </span>
                    </div>
                    <div className="sctu-laser-cyan opacity-40" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>
      </div>

      {/* METALLIC POLYGONAL BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Navigation principale"
        className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 px-2 pb-1.5"
      >
        <div className="relative pt-6">
          {/* Clipped metallic bar background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 top-6"
            style={{
              background: "linear-gradient(180deg, #12283e 0%, #071422 55%, #040c16 100%)",
              borderTop: "1.5px solid rgba(124, 198, 245, 0.55)",
              borderBottom: "2px solid rgba(255, 132, 24, 0.85)",
              clipPath: "polygon(16px 0%, calc(100% - 16px) 0%, 100% 18px, 100% 100%, 0% 100%, 0% 18px)",
              boxShadow: "0 -10px 26px rgba(0, 0, 0, 0.72)",
            }}
          />
          <div className="relative z-10 grid grid-cols-5 items-end px-1 pb-1.5 pt-1">
            <a href="#accueil" className="flex flex-col items-center gap-0.5 py-1 text-slate-300">
              <Home className="h-4 w-4" />
              <span className="text-[10px] font-semibold">Accueil</span>
            </a>
            <a href="#produit" className="flex flex-col items-center gap-0.5 py-1 text-slate-300">
              <ShoppingCart className="h-4 w-4" />
              <span className="text-[10px] font-semibold">Produit</span>
            </a>
            <a href="#mes-produits" className="relative -mt-6 flex flex-col items-center">
              <span
                className="flex h-12 w-12 items-center justify-center p-[2.5px] shadow-[0_0_22px_rgba(255,121,0,0.85)]"
                style={{
                  background: "linear-gradient(180deg, #ffd275 0%, #ff7900 60%, #b83b00 100%)",
                  clipPath: "polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%)",
                }}
              >
                <span
                  className="flex h-full w-full items-center justify-center bg-[#091829]"
                  style={{
                    clipPath: "polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%)",
                  }}
                >
                  <span className="sctu-title text-[14px]">SCT</span>
                </span>
              </span>
              <span
                className="mt-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[9.5px] font-extrabold text-white"
                style={{ background: "linear-gradient(180deg, #ff8c1a, #c94700)" }}
              >
                Mes produits
              </span>
            </a>
            <a href="#equipe" className="flex flex-col items-center gap-0.5 py-1 text-slate-300">
              <Users className="h-4 w-4" />
              <span className="text-[10px] font-semibold">Équipe</span>
            </a>
            <a href="#moi" className="flex flex-col items-center gap-0.5 py-1 text-slate-300">
              <User className="h-4 w-4" />
              <span className="text-[10px] font-semibold">Moi</span>
            </a>
          </div>
        </div>
        <div className="flex justify-center -mt-0.5">
          <ChevronDown className="h-4 w-4 text-[#ff8c1a] drop-shadow-[0_0_6px_rgba(255,121,0,0.9)]" strokeWidth={3} />
        </div>
      </nav>
    </div>
  );
}

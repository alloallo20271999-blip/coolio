import React from "react";
import { Home, ShoppingCart, Layers, Users, User, ChevronLeft, Bell } from "lucide-react";

export function SctBrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2 select-none">
      <div className="relative flex flex-col items-start leading-none">
        <span
          className="sct-display tracking-tight"
          style={{
            fontSize: compact ? 22 : 26,
            background: "linear-gradient(180deg, #ffffff 0%, #d4e0ec 65%, #9cb0c4 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.6))",
          }}
        >
          SCT
        </span>
        <span
          className="block h-[4px] w-11 -mt-0.5 rounded-full"
          style={{
            background: "linear-gradient(90deg, #ff5100 0%, #ff9d1c 80%, transparent 100%)",
            transform: "skewX(-24deg)",
            boxShadow: "0 0 8px rgba(255,121,0,0.8)",
          }}
        />
      </div>
      <span
        className="sct-display text-white uppercase tracking-wide"
        style={{
          fontSize: compact ? 14 : 17,
          textShadow: "0 2px 8px rgba(0,0,0,0.65)",
        }}
      >
        SCOOTER
      </span>
    </div>
  );
}

export function SctScooterWordmark({ size = 24 }: { size?: number }) {
  return (
    <div className="inline-flex items-center gap-2 select-none">
      <svg width={size + 10} height={size} viewBox="0 0 44 28" fill="none" aria-hidden="true">
        <path
          d="M4 22c6-1.5 14-2 22-1.5M9 17c2-5 6.5-8.5 12-8.5h5.5l3.5-5h4.5"
          stroke="#ff7900"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="11" cy="21" r="4.2" stroke="#fff" strokeWidth="2.2" />
        <circle cx="33" cy="21" r="4.2" stroke="#fff" strokeWidth="2.2" />
        <path d="M16 14h11l4 6" stroke="#ffb52e" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span
        className="sct-display text-white"
        style={{ fontSize: size, letterSpacing: "-0.02em", textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}
      >
        Scooter
      </span>
    </div>
  );
}

export function SctBackHexButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Retour"
      className="relative flex h-9 w-9 items-center justify-center text-white transition-transform active:scale-95"
      style={{
        background: "linear-gradient(180deg, rgba(28,48,68,0.92), rgba(7,18,30,0.96))",
        clipPath: "polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%)",
        boxShadow: "inset 0 0 0 1.5px rgba(255,140,26,0.78), 0 0 12px rgba(255,121,0,0.28)",
      }}
    >
      <ChevronLeft className="h-5 w-5 text-white" strokeWidth={2.5} />
    </button>
  );
}

export function SctBellButton() {
  return (
    <button
      type="button"
      aria-label="Notifications"
      className="relative flex h-9 w-9 items-center justify-center rounded-xl text-white"
      style={{
        background: "linear-gradient(160deg, rgba(24,44,64,0.9), rgba(8,20,32,0.95))",
        border: "1px solid rgba(124,188,230,0.38)",
        boxShadow: "inset 0 1px 0 rgba(180,232,255,0.35), 0 4px 12px rgba(0,0,0,0.4)",
      }}
    >
      <Bell className="h-4 w-4 text-slate-100" />
      <span
        className="absolute right-2 top-2 h-2 w-2 rounded-full"
        style={{ background: "#ff6a00", boxShadow: "0 0 6px #ff7900" }}
      />
    </button>
  );
}

export function BeninFlag({ width = 26, height = 18 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 36 24" className="rounded-[3px] shrink-0 shadow-sm">
      <rect x="0" y="0" width="13" height="24" fill="#008751" />
      <rect x="13" y="0" width="23" height="12" fill="#fcd116" />
      <rect x="13" y="12" width="23" height="12" fill="#e8112d" />
    </svg>
  );
}

type NavTab = "accueil" | "produit" | "mes-produits" | "equipe" | "moi" | "none";

export function SctBottomNav({
  active = "accueil",
  variant = "dark",
}: {
  active?: NavTab;
  variant?: "dark" | "light";
}) {
  const isLight = variant === "light";

  const leftItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: "accueil", label: "Accueil", icon: <Home className="h-5 w-5" strokeWidth={2} /> },
    { id: "produit", label: "Produit", icon: <ShoppingCart className="h-5 w-5" strokeWidth={2} /> },
  ];
  const rightItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: "mes-produits", label: "Mes produits", icon: <Layers className="h-5 w-5" strokeWidth={2} /> },
    { id: "equipe", label: "Équipe", icon: <Users className="h-5 w-5" strokeWidth={2} /> },
    { id: "moi", label: "Moi", icon: <User className="h-5 w-5" strokeWidth={2} /> },
  ];

  const renderItem = (item: { id: NavTab; label: string; icon: React.ReactNode }) => {
    const isActive = active === item.id;
    return (
      <button
        key={item.id}
        type="button"
        className="relative flex flex-col items-center justify-center gap-0.5 px-1.5 py-1.5 rounded-xl transition-all"
        style={
          isActive
            ? {
                background: "linear-gradient(180deg, #ff991a 0%, #f05a00 100%)",
                color: "#ffffff",
                boxShadow: "0 0 14px rgba(255,112,0,0.65), inset 0 1px 1px rgba(255,240,210,0.5)",
                minWidth: 56,
              }
            : {
                color: isLight ? "#1e293b" : "#cbd5e1",
                minWidth: 52,
              }
        }
      >
        {item.icon}
        <span className="text-[10px] font-semibold leading-none whitespace-nowrap">{item.label}</span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-2 pb-2 pt-1"
    >
      <div
        className="relative flex items-center justify-between rounded-[22px] px-2.5 py-2"
        style={
          isLight
            ? {
                background: "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(239,244,250,0.98))",
                border: "1px solid rgba(148,163,184,0.35)",
                boxShadow: "0 -6px 24px rgba(15,23,42,0.12), inset 0 1px 0 #fff",
              }
            : {
                background: "linear-gradient(180deg, rgba(16,34,52,0.96) 0%, rgba(5,15,26,0.98) 100%)",
                border: "1px solid rgba(112,182,228,0.38)",
                boxShadow:
                  "0 -8px 28px rgba(0,0,0,0.72), inset 0 1px 0 rgba(164,224,255,0.4), inset 0 -1px 0 rgba(255,121,0,0.35)",
              }
        }
      >
        <div className="flex items-center gap-1">{leftItems.map(renderItem)}</div>

        {/* Center glowing SCT medallion */}
        <div className="relative -mt-7 flex items-center justify-center">
          <div
            className="flex h-[58px] w-[58px] items-center justify-center rounded-full"
            style={{
              background: "radial-gradient(circle at 35% 30%, #173049 0%, #05101b 75%)",
              border: "2.5px solid #ff8c1a",
              boxShadow:
                "0 0 18px rgba(255,121,0,0.75), inset 0 0 10px rgba(54,191,255,0.35), 0 6px 14px rgba(0,0,0,0.65)",
            }}
          >
            {isLight ? (
              <svg width="34" height="24" viewBox="0 0 44 28" fill="none" aria-hidden="true">
                <path
                  d="M4 22c6-1.5 14-2 22-1.5M9 17c2-5 6.5-8.5 12-8.5h5.5l3.5-5h4.5"
                  stroke="#ff7900"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="11" cy="21" r="4" stroke="#fff" strokeWidth="2.4" />
                <circle cx="33" cy="21" r="4" stroke="#fff" strokeWidth="2.4" />
              </svg>
            ) : (
              <div className="flex flex-col items-center leading-none">
                <span className="sct-display text-[17px] text-white tracking-tight">SCT</span>
                <span
                  className="mt-0.5 block h-[3px] w-8 rounded-full"
                  style={{ background: "linear-gradient(90deg, #ff5100, #ffb52e)", transform: "skewX(-20deg)" }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-0.5">{rightItems.map(renderItem)}</div>
      </div>
    </nav>
  );
}

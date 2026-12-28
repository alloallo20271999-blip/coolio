import React, { useId } from "react";
import {
  KrakenArrowBack,
  KrakenBell,
  KrakenHistoryClock,
  KrakenHome,
  KrakenLayers,
  KrakenProfile,
  KrakenShoppingCart,
  KrakenSparkle,
  KrakenTeam,
} from "./icons";

export function KrakenPearl({
  size = 18,
  label,
  className = "",
  style,
}: {
  size?: number;
  label?: string | number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={`kraken-anim-pearl ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: "9999px",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        background:
          "radial-gradient(circle at 32% 28%, #ffffff 0%, #fff2fd 28%, #e8cbff 62%, #b57ae8 100%)",
        border: "1.2px solid rgba(255,255,255,0.95)",
        boxShadow:
          "0 3px 10px rgba(96, 20, 145, 0.25), 0 0 10px rgba(255, 255, 255, 0.8), inset -2px -3px 6px rgba(124, 34, 173, 0.24)",
        fontFamily: "var(--k-font-display)",
        fontWeight: 700,
        fontSize: label !== undefined ? Math.round(size * 0.5) : 0,
        color: "#460b35",
        lineHeight: 1,
        ...style,
      }}
    >
      {label}
    </span>
  );
}

export function KrakenDemoBadge({ text = "Démo", icon = true }: { text?: string; icon?: boolean }) {
  return (
    <span
      className="kraken-nacre-pill"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "3px 10px",
        borderRadius: 999,
        fontSize: 11.5,
        fontWeight: 600,
        color: "#460b35",
        letterSpacing: "0.01em",
      }}
    >
      {icon && <KrakenSparkle size={12} color="#460b35" />}
      <span>{text}</span>
    </span>
  );
}

export function KrakenCircleButton({
  children,
  onClick,
  size = 34,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  size?: number;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="kraken-btn-interactive kraken-nacre-pill"
      style={{
        width: size,
        height: size,
        borderRadius: "9999px",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#460b35",
        flexShrink: 0,
      }}
    >
      {children}
    </button>
  );
}

export function KrakenWordmark({
  compact = false,
  align = "left",
}: {
  compact?: boolean;
  align?: "left" | "center";
}) {
  return (
    <div style={{ textAlign: align, lineHeight: 1 }}>
      <div
        className="kraken-brand-title"
        style={{ fontSize: compact ? 18 : 20, letterSpacing: compact ? "0.24em" : "0.27em" }}
      >
        KRAKEN
      </div>
      <div className="kraken-brand-sub" style={{ marginTop: 2, fontSize: compact ? 7 : 7.5 }}>
        DRONES SOUS-MARINS
      </div>
    </div>
  );
}

export function KrakenTopHeader({
  showDemo = false,
  showBell = false,
  showBack = false,
  showHistory = false,
  centeredBrand = false,
  showCornerOctopus = true,
}: {
  showDemo?: boolean;
  showBell?: boolean;
  showBack?: boolean;
  showHistory?: boolean;
  centeredBrand?: boolean;
  showCornerOctopus?: boolean;
}) {
  return (
    <header style={{ position: "relative", zIndex: 2, padding: "12px 16px 6px" }}>
      {showCornerOctopus && (
        <img
          src="/__mockup/images/kraken/octopus-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 132,
            height: "auto",
            pointerEvents: "none",
            mixBlendMode: "multiply",
            opacity: 0.94,
            maskImage: "radial-gradient(ellipse 86% 86% at 72% 28%, black 58%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 86% 86% at 72% 28%, black 58%, transparent 100%)",
            zIndex: 0,
          }}
        />
      )}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: centeredBrand ? "space-between" : "flex-start",
          gap: 10,
        }}
      >
        {showBack && (
          <KrakenCircleButton size={32} ariaLabel="Retour">
            <KrakenArrowBack size={16} />
          </KrakenCircleButton>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <KrakenWordmark align={centeredBrand ? "center" : "left"} />
          {showDemo && (
            <>
              <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.28)" }} />
              <KrakenDemoBadge />
            </>
          )}
        </div>
        {showBell && (
          <div style={{ marginLeft: centeredBrand ? 0 : "auto" }}>
            <KrakenCircleButton size={34} ariaLabel="Notifications">
              <KrakenBell size={17} />
            </KrakenCircleButton>
          </div>
        )}
        {showHistory && (
          <div style={{ marginLeft: "auto" }}>
            <button
              type="button"
              className="kraken-btn-interactive kraken-nacre-pill"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 12px",
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 600,
                color: "#460b35",
              }}
            >
              <KrakenHistoryClock size={15} />
              <span>Historique</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

/**
 * Multi-layered sculpted KRAKEN Amethyst Button
 * Variants:
 * - "blob": organic figure-eight waisted pebble (Auth Connexion/Inscription, Accueil Dépôt)
 * - "manta": wide sculpted manta-wing silhouette with pointed tips (Dépôt, Retrait, Pointage)
 * - "pill": plump crystal amethyst capsule (Voir le drone, Confirmer, Voir le catalogue, Voir plus)
 */
export function KrakenAmethystButton({
  children,
  variant = "pill",
  height = 48,
  onClick,
  style,
  className = "",
}: {
  children: React.ReactNode;
  variant?: "blob" | "manta" | "pill";
  height?: number;
  onClick?: () => void;
  style?: React.CSSProperties;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");

  const pathByVariant = {
    blob: "M 34 12 C 88 2, 132 18, 170 18 C 208 18, 252 2, 306 12 C 330 16, 338 30, 336 40 C 334 52, 320 62, 296 62 C 244 62, 206 48, 170 48 C 134 48, 96 62, 44 62 C 20 62, 6 52, 4 40 C 2 30, 10 16, 34 12 Z",
    manta: "M 8 36 C 24 14, 58 8, 118 9 C 145 9.5, 160 11, 170 11 C 180 11, 195 9.5, 222 9 C 282 8, 316 14, 332 36 C 312 46, 286 60, 240 60 C 208 60, 186 55, 170 55 C 154 55, 132 60, 100 60 C 54 60, 28 46, 8 36 Z",
    pill: "M 34 8 C 90 4, 250 4, 306 8 C 328 10, 336 22, 336 34 C 336 46, 328 58, 306 60 C 250 64, 90 64, 34 60 C 12 58, 4 46, 4 34 C 4 22, 12 10, 34 8 Z",
  }[variant];

  const highlightPath = {
    blob: "M 44 16 C 92 9, 134 22, 170 22 C 206 22, 248 9, 296 16 C 256 26, 212 29, 170 29 C 128 29, 84 26, 44 16 Z",
    manta: "M 38 22 C 74 13, 122 14, 170 15 C 218 14, 266 13, 302 22 C 266 28, 218 27, 170 27 C 122 27, 74 28, 38 22 Z",
    pill: "M 38 14 C 95 10, 245 10, 302 14 C 255 24, 85 24, 38 14 Z",
  }[variant];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`kraken-btn-interactive ${className}`}
      style={{
        width: "100%",
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#ffffff",
        ...style,
      }}
    >
      <svg
        viewBox="0 0 340 68"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          overflow: "visible",
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#65117e" />
            <stop offset="35%" stopColor="#460559" />
            <stop offset="72%" stopColor="#5a0b75" />
            <stop offset="100%" stopColor="#8920ba" />
          </linearGradient>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="85%" r="60%">
            <stop offset="0%" stopColor="#c457ff" stopOpacity="0.62" />
            <stop offset="65%" stopColor="#72009d" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#430653" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f8e8ff" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#d89eff" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <filter id={`sh-${uid}`} x="-12%" y="-25%" width="124%" height="165%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#430653" floodOpacity="0.34" />
          </filter>
        </defs>
        <path d={pathByVariant} fill={`url(#bg-${uid})`} filter={`url(#sh-${uid})`} />
        <path d={pathByVariant} fill={`url(#glow-${uid})`} />
        <path d={highlightPath} fill="rgba(255,255,255,0.22)" />
        <path d={pathByVariant} fill="none" stroke={`url(#rim-${uid})`} strokeWidth="2" />
      </svg>
      <span
        style={{
          position: "relative",
          zIndex: 2,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          fontFamily: "var(--k-font-display)",
          fontWeight: 700,
          fontSize: 16.5,
          letterSpacing: "0.01em",
          color: "#ffffff",
          textShadow: "0 1px 4px rgba(32, 0, 48, 0.45)",
        }}
      >
        {children}
      </span>
    </button>
  );
}

/**
 * Manta-winged translucent nacre input / selector shell (used on Dépôt & Retrait)
 */
export function KrakenWingedField({
  children,
  height = 50,
  style,
}: {
  children: React.ReactNode;
  height?: number;
  style?: React.CSSProperties;
}) {
  const uid = useId().replace(/:/g, "");
  return (
    <div
      className="kraken-input-wrap"
      style={{
        position: "relative",
        width: "100%",
        height,
        display: "flex",
        alignItems: "center",
        padding: "0 18px",
        ...style,
      }}
    >
      <svg
        viewBox="0 0 340 58"
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`wf-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.86)" />
            <stop offset="55%" stopColor="rgba(241,229,255,0.68)" />
            <stop offset="100%" stopColor="rgba(221,203,252,0.78)" />
          </linearGradient>
          <filter id={`wfs-${uid}`} x="-6%" y="-20%" width="112%" height="150%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#5b2189" floodOpacity="0.16" />
          </filter>
        </defs>
        <path
          d="M 6 29 C 16 12, 36 8, 72 8 L 268 8 C 304 8, 324 12, 334 29 C 324 46, 304 50, 268 50 L 184 50 C 176 50, 173 54, 170 56 C 167 54, 164 50, 156 50 L 72 50 C 36 50, 16 46, 6 29 Z"
          fill={`url(#wf-${uid})`}
          stroke="rgba(255,255,255,0.96)"
          strokeWidth="1.8"
          filter={`url(#wfs-${uid})`}
        />
      </svg>
      <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", width: "100%", gap: 10 }}>
        {children}
      </div>
    </div>
  );
}

/**
 * Exact KRAKEN 5-tab bottom navigation bar.
 * Preserves the exact 5 tab names: Accueil | Produit | Mes produits | Équipe | Moi
 * Supports:
 * - "orb": two sculpted nacre wings flanking the central faceted amethyst crystal orb (Accueil, NosDrones, MesProduits, MonEquipe, HistoriquesAssistance)
 * - "wave": continuous liquid-glass wave bar with purple active pill (MonEspace, Pointage)
 */
export function KrakenBottomNav({
  active,
  variant = "orb",
}: {
  active: "accueil" | "produit" | "mes-produits" | "equipe" | "moi";
  variant?: "orb" | "wave";
}) {
  const uid = useId().replace(/:/g, "");

  if (variant === "wave") {
    const items: Array<{ key: typeof active; label: string; icon: (c: string, a: boolean) => React.ReactNode }> = [
      { key: "accueil", label: "Accueil", icon: (c, a) => <KrakenHome size={19} color={c} filled={a} /> },
      { key: "produit", label: "Produit", icon: (c, a) => <KrakenShoppingCart size={19} color={c} filled={a} /> },
      { key: "mes-produits", label: "Mes produits", icon: (c) => <KrakenLayers size={19} color={c} /> },
      { key: "equipe", label: "Équipe", icon: (c) => <KrakenTeam size={19} color={c} /> },
      { key: "moi", label: "Moi", icon: (c) => <KrakenProfile size={19} color={c} /> },
    ];
    return (
      <nav
        aria-label="Navigation principale"
        style={{
          position: "relative",
          zIndex: 20,
          margin: "8px 10px 10px",
          height: 64,
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          alignItems: "center",
          padding: "0 8px",
        }}
      >
        <svg
          viewBox="0 0 370 68"
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`wnav-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.86)" />
              <stop offset="100%" stopColor="rgba(227,210,255,0.74)" />
            </linearGradient>
          </defs>
          <path
            d="M 4 34 C 18 10, 56 6, 102 10 C 138 13, 152 4, 185 4 C 218 4, 232 13, 268 10 C 314 6, 352 10, 366 34 C 352 58, 314 62, 268 58 C 232 55, 218 64, 185 64 C 152 64, 138 55, 102 58 C 56 62, 18 58, 4 34 Z"
            fill={`url(#wnav-${uid})`}
            stroke="rgba(255,255,255,0.95)"
            strokeWidth="2"
          />
        </svg>
        {items.map((item) => {
          const isActive = item.key === active;
          return (
            <button
              key={item.key}
              type="button"
              className="kraken-btn-interactive"
              style={{
                position: "relative",
                zIndex: 2,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                height: 48,
                borderRadius: 999,
                background: isActive
                  ? "radial-gradient(ellipse at 50% 25%, #9c2fe3 0%, #5c0a7c 70%, #3d0452 100%)"
                  : "transparent",
                boxShadow: isActive ? "0 4px 14px rgba(88, 12, 132, 0.35), inset 0 1px 3px rgba(255,255,255,0.45)" : "none",
                color: isActive ? "#ffffff" : "#460b35",
              }}
            >
              {item.icon(isActive ? "#ffffff" : "#460b35", isActive)}
              <span style={{ fontSize: 9.5, fontWeight: isActive ? 700 : 600, whiteSpace: "nowrap" }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navigation principale"
      style={{
        position: "relative",
        zIndex: 20,
        margin: "6px 8px 8px",
        height: 76,
        display: "grid",
        gridTemplateColumns: "1fr 78px 1fr",
        alignItems: "center",
      }}
    >
      {/* Left wing: Accueil & Produit */}
      <div style={{ position: "relative", height: 60, display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", paddingLeft: 14, paddingRight: 10 }}>
        <svg viewBox="0 0 156 64" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} aria-hidden="true">
          <path
            d="M 4 32 C 26 6, 98 2, 150 10 C 136 22, 136 42, 150 54 C 98 62, 26 58, 4 32 Z"
            fill="rgba(248, 239, 255, 0.78)"
            stroke="rgba(255,255,255,0.96)"
            strokeWidth="2"
          />
        </svg>
        <button type="button" className="kraken-btn-interactive" style={{ zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, color: "#460b35" }}>
          <KrakenHome size={20} color="#460b35" filled={active === "accueil"} />
          <span style={{ fontSize: 10, fontWeight: active === "accueil" ? 700 : 500 }}>Accueil</span>
          {active === "accueil" && <span style={{ width: 4, height: 4, borderRadius: 99, background: "#460b35" }} />}
        </button>
        <button type="button" className="kraken-btn-interactive" style={{ zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, color: "#460b35" }}>
          <KrakenShoppingCart size={20} color="#460b35" filled={active === "produit"} />
          <span style={{ fontSize: 10, fontWeight: active === "produit" ? 700 : 500 }}>Produit</span>
          {active === "produit" && <span style={{ width: 4, height: 4, borderRadius: 99, background: "#460b35" }} />}
        </button>
      </div>

      {/* Center Faceted Amethyst Crystal Orb: Mes produits */}
      <button
        type="button"
        className="kraken-btn-interactive"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          marginTop: -6,
        }}
      >
        <span
          className="kraken-anim-pearl"
          style={{
            position: "relative",
            width: 58,
            height: 58,
            borderRadius: "9999px",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid rgba(255,255,255,0.92)",
            boxShadow: "0 6px 18px rgba(114, 0, 157, 0.45), 0 0 14px rgba(180, 92, 255, 0.65)",
            background: "radial-gradient(circle at 35% 28%, #d88cff 0%, #8614c4 52%, #4a0666 100%)",
          }}
        >
          <img
            src="/__mockup/images/kraken/nav-orb.png"
            alt=""
            aria-hidden="true"
            style={{ position: "absolute", inset: -4, width: "calc(100% + 8px)", height: "calc(100% + 8px)", objectFit: "cover", opacity: 0.92 }}
          />
          <KrakenLayers size={24} color="#ffffff" strokeWidth={2} className="relative z-10" />
        </span>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: active === "mes-produits" ? 700 : 600,
            color: "#460b35",
            whiteSpace: "nowrap",
            borderBottom: active === "mes-produits" ? "2px solid #460b35" : "none",
            paddingBottom: active === "mes-produits" ? 1 : 0,
          }}
        >
          Mes produits
        </span>
      </button>

      {/* Right wing: Équipe & Moi */}
      <div style={{ position: "relative", height: 60, display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", paddingLeft: 10, paddingRight: 14 }}>
        <svg viewBox="0 0 156 64" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} aria-hidden="true">
          <path
            d="M 152 32 C 130 6, 58 2, 6 10 C 20 22, 20 42, 6 54 C 58 62, 130 58, 152 32 Z"
            fill="rgba(248, 239, 255, 0.78)"
            stroke="rgba(255,255,255,0.96)"
            strokeWidth="2"
          />
        </svg>
        <button type="button" className="kraken-btn-interactive" style={{ zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, color: "#460b35" }}>
          <KrakenTeam size={20} color="#460b35" />
          <span style={{ fontSize: 10, fontWeight: active === "equipe" ? 700 : 500 }}>Équipe</span>
          {active === "equipe" && <span style={{ width: 4, height: 4, borderRadius: 99, background: "#460b35" }} />}
        </button>
        <button
          type="button"
          className="kraken-btn-interactive"
          style={{
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            height: 46,
            borderRadius: 999,
            background:
              active === "moi"
                ? "radial-gradient(ellipse at 50% 25%, #9c2fe3 0%, #5c0a7c 70%, #3d0452 100%)"
                : "transparent",
            color: active === "moi" ? "#ffffff" : "#460b35",
          }}
        >
          <KrakenProfile size={20} color={active === "moi" ? "#ffffff" : "#460b35"} />
          <span style={{ fontSize: 10, fontWeight: active === "moi" ? 700 : 500 }}>Moi</span>
        </button>
      </div>
    </nav>
  );
}

export function KrakenBottomCorals() {
  return (
    <img
      src="/__mockup/images/kraken/corals-bottom.png"
      alt=""
      aria-hidden="true"
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        height: 82,
        objectFit: "cover",
        objectPosition: "bottom",
        pointerEvents: "none",
        mixBlendMode: "multiply",
        opacity: 0.92,
        maskImage: "linear-gradient(to top, black 55%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to top, black 55%, transparent 100%)",
        zIndex: 1,
      }}
    />
  );
}

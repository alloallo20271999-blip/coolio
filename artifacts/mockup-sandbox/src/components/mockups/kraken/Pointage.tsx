import React, { useState } from "react";
import "./_group.css";
import {
  KrakenArrowBack,
  KrakenCalendar,
  KrakenCalendarCheck,
  KrakenClock,
  KrakenCoins,
} from "./_shared/icons";
import {
  KrakenAmethystButton,
  KrakenBottomNav,
  KrakenCircleButton,
  KrakenPearl,
  KrakenTopHeader,
} from "./_shared/geometry";

export function Pointage() {
  const [checkedIn, setCheckedIn] = useState(false);

  const ticks = Array.from({ length: 48 }, (_, i) => {
    const angle = (i * 360) / 48;
    const isMajor = i % 12 === 0;
    return { angle, isMajor };
  });

  return (
    <div
      className="kraken-screen kraken-screen--pointage"
      style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}
    >
      <div className="kraken-caustics" />

      {/* Top ocean rays + drone shining spotlight */}
      <img
        src="/__mockup/images/kraken/pointage-ocean-top.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 74,
          left: 0,
          width: "100%",
          height: 126,
          objectFit: "cover",
          pointerEvents: "none",
          opacity: 0.92,
          maskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 75%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 75%, transparent 100%)",
          zIndex: 1,
        }}
      />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showDemo showCornerOctopus />

        {/* Sub-header: ← — Pointage — [calendar] */}
        <div style={{ position: "relative", zIndex: 12, padding: "2px 16px 8px", display: "flex", alignItems: "center", gap: 10 }}>
          <KrakenCircleButton size={34} ariaLabel="Retour">
            <KrakenArrowBack size={16} />
          </KrakenCircleButton>
          <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.3)" }} />
          <h1 className="kraken-serif-heading" style={{ fontSize: 29, margin: 0 }}>
            Pointage
          </h1>
          <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.3)" }} />
          <KrakenCircleButton size={34} ariaLabel="Calendrier">
            <KrakenCalendar size={16} />
          </KrakenCircleButton>
        </div>

        {/* Symmetrical Monumental Centerpiece: Radar + Scalloped Shell + Giant Pearl + Wings + Stem */}
        <div style={{ position: "relative", width: "100%", height: 424, marginTop: 22 }}>
          {/* Concentric Radar SVG */}
          <svg
            viewBox="0 0 390 300"
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 300, pointerEvents: "none" }}
            aria-hidden="true"
          >
            <g transform="translate(195, 148)">
              <circle r="132" fill="none" stroke="rgba(220,234,255,0.35)" strokeWidth="1" />
              <circle r="118" fill="none" stroke="rgba(220,234,255,0.22)" strokeWidth="1" />
              {ticks.map((t) => (
                <line
                  key={t.angle}
                  x1="0"
                  y1={t.isMajor ? -136 : -124}
                  x2="0"
                  y2={t.isMajor ? -112 : -116}
                  stroke={t.isMajor ? "rgba(255,255,255,0.85)" : "rgba(220,234,255,0.45)"}
                  strokeWidth={t.isMajor ? 1.8 : 1}
                  transform={`rotate(${t.angle})`}
                />
              ))}
              {/* Slow sweeping radar beam */}
              <g className="kraken-anim-radar">
                <path d="M 0 0 L 0 -130 A 130 130 0 0 1 56 -117 Z" fill="rgba(210, 232, 255, 0.12)" />
              </g>
            </g>
          </svg>

          {/* Monumental Scalloped Shell + Symmetrical Wings + Tapered Stem SVG */}
          <svg
            viewBox="0 0 390 424"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ptShell" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,248,255,0.92)" />
                <stop offset="48%" stopColor="rgba(235,214,255,0.84)" />
                <stop offset="100%" stopColor="rgba(196,170,248,0.78)" />
              </linearGradient>
              <linearGradient id="ptWing" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.88)" />
                <stop offset="100%" stopColor="rgba(216,196,252,0.78)" />
              </linearGradient>
            </defs>
            {/* Upper scalloped fan behind the giant pearl */}
            <path
              d="M 88 188 C 68 148, 76 92, 118 68 C 138 56, 152 44, 174 44 C 184 34, 206 34, 216 44 C 238 44, 252 56, 272 68 C 314 92, 322 148, 302 188 Z"
              fill="url(#ptShell)"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="2.2"
            />
            {/* Symmetrical wings + tapered stem reaching down to the Pointer button */}
            <path
              d="M 8 238 C 32 188, 108 192, 195 244 C 282 192, 358 188, 382 238 C 362 288, 336 318, 286 318 C 236 318, 208 342, 195 418 C 182 342, 154 318, 104 318 C 54 318, 28 288, 8 238 Z"
              fill="url(#ptWing)"
              stroke="rgba(255,255,255,0.96)"
              strokeWidth="2.2"
            />
            {/* Central spine ridge */}
            <path d="M 195 256 L 195 414" stroke="rgba(255,255,255,0.85)" strokeWidth="2" />
          </svg>

          {/* Giant Luminous Reward Pearl */}
          <div
            className="kraken-anim-pearl"
            style={{
              position: "absolute",
              top: 76,
              left: 0,
              right: 0,
              margin: "0 auto",
              width: 156,
              height: 156,
              borderRadius: "9999px",
              background:
                "radial-gradient(circle at 36% 24%, #ffffff 0%, #fff6fe 32%, #eed9ff 68%, #c79cf2 100%)",
              border: "2.5px solid rgba(255,255,255,0.98)",
              boxShadow:
                "0 10px 30px rgba(72, 12, 118, 0.34), 0 0 28px rgba(255, 255, 255, 0.7), inset 0 -6px 14px rgba(138, 43, 210, 0.2)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              zIndex: 4,
            }}
          >
            <div className="kraken-serif-heading" style={{ fontSize: 31 }}>100 FCFA</div>
            <div style={{ width: 92, height: 1, background: "rgba(70,11,53,0.22)", margin: "6px 0" }} />
            <div style={{ fontFamily: "var(--k-font-display)", fontSize: 13.5, fontWeight: 600, color: "#460b35" }}>
              Récompense du jour
            </div>
          </div>

          {/* Central Junction Pearl */}
          <div style={{ position: "absolute", top: 228, left: "50%", transform: "translateX(-50%)", zIndex: 6 }}>
            <KrakenPearl size={30} />
          </div>

          {/* Left Wing: Bonus cumulé */}
          <div
            style={{
              position: "absolute",
              top: 234,
              left: 34,
              width: 120,
              textAlign: "center",
              zIndex: 5,
            }}
          >
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 3 }}>
              <KrakenCoins size={22} color="#460b35" />
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: "#460b35" }}>Bonus cumulé</div>
            <div className="kraken-serif-heading" style={{ fontSize: 20, marginTop: 2 }}>
              {checkedIn ? "100 FCFA" : "0 FCFA"}
            </div>
          </div>

          {/* Right Wing: Jours de pointage */}
          <div
            style={{
              position: "absolute",
              top: 234,
              right: 34,
              width: 126,
              textAlign: "center",
              zIndex: 5,
            }}
          >
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 3 }}>
              <KrakenCalendar size={22} color="#460b35" />
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: "#460b35" }}>Jours de pointage</div>
            <div className="kraken-serif-heading" style={{ fontSize: 20, marginTop: 2 }}>
              {checkedIn ? "1 jour" : "0 jour"}
            </div>
          </div>
        </div>

        {/* Sculpted Manta Pointer Button */}
        <div style={{ padding: "0 42px", marginTop: -8 }}>
          <KrakenAmethystButton variant="manta" height={56} onClick={() => setCheckedIn(true)}>
            <KrakenCalendarCheck size={23} color="#ffffff" />
            <span style={{ fontSize: 22 }}>{checkedIn ? "Pointé !" : "Pointer"}</span>
          </KrakenAmethystButton>
        </div>

        {/* Daily rule */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            marginTop: 12,
            fontSize: 11.5,
            fontWeight: 600,
            color: "#460b35",
          }}
        >
          <KrakenClock size={15} color="#460b35" />
          <span>Un pointage par jour (+100 FCFA), renouvelé à minuit.</span>
        </div>
      </div>

      <KrakenBottomNav active="moi" variant="wave" />
    </div>
  );
}

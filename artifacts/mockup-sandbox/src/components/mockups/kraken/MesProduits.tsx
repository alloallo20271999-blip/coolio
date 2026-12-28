import React from "react";
import "./_group.css";
import {
  KrakenArrowRight,
  KrakenBars,
  KrakenCalendar,
  KrakenCoins,
  KrakenDroneGlyph,
  KrakenFilter,
  KrakenWallet,
} from "./_shared/icons";
import {
  KrakenAmethystButton,
  KrakenBottomNav,
  KrakenPearl,
  KrakenTopHeader,
} from "./_shared/geometry";

export function MesProduits() {
  return (
    <div className="kraken-screen" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showCornerOctopus />

        {/* Title + Simulation pill */}
        <div style={{ padding: "0 16px 8px", display: "flex", alignItems: "center", gap: 10 }}>
          <h1 className="kraken-serif-heading" style={{ fontSize: 27, margin: 0 }}>
            Mes produits
          </h1>
          <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.3)" }} />
          <span
            className="kraken-nacre-pill"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              color: "#460b35",
            }}
          >
            <KrakenFilter size={14} color="#460b35" />
            <span>Simulation</span>
          </span>
        </div>

        {/* Interlocked Summary Pills: 1 drone actif + Revenus cumulés */}
        <div style={{ padding: "2px 12px 10px", display: "grid", gridTemplateColumns: "1fr 1.08fr", gap: 6 }}>
          <div
            className="kraken-nacre-card"
            style={{
              height: 54,
              borderRadius: "28px 34px 28px 32px",
              display: "flex",
              alignItems: "center",
              padding: "0 12px",
              gap: 8,
            }}
          >
            <KrakenDroneGlyph size={22} color="#460b35" />
            <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.24)" }} />
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "#460b35" }}>1 drone actif</span>
          </div>

          <div
            style={{
              height: 54,
              borderRadius: "32px 28px 34px 26px",
              background: "linear-gradient(135deg, #590a78 0%, #861dc0 60%, #a53ae0 100%)",
              border: "1.6px solid rgba(255,255,255,0.88)",
              boxShadow: "0 6px 18px rgba(88, 12, 132, 0.28), inset 0 1px 4px rgba(255,255,255,0.45)",
              display: "flex",
              alignItems: "center",
              padding: "0 12px",
              gap: 8,
              color: "#ffffff",
            }}
          >
            <KrakenCoins size={20} color="#ffffff" />
            <span style={{ width: 1, height: 24, background: "rgba(255,255,255,0.35)" }} />
            <div>
              <div style={{ fontSize: 10, opacity: 0.9 }}>Revenus cumulés</div>
              <div style={{ fontFamily: "var(--k-font-display)", fontWeight: 700, fontSize: 16 }}>
                1 600 FCFA
              </div>
            </div>
          </div>
        </div>

        {/* Active Drone Card: VIP 1 Horizon */}
        <section style={{ margin: "0 12px 6px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "34px 36px 32px 32px",
              height: 158,
              padding: "14px 16px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-mes-produits.png"
              alt="VIP 1 Horizon"
              className="kraken-anim-drone"
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                width: "66%",
                height: "100%",
                objectFit: "cover",
                pointerEvents: "none",
                maskImage: "linear-gradient(to right, transparent 0%, black 24%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 24%)",
              }}
            />
            <div style={{ position: "relative", zIndex: 3 }}>
              <span
                className="kraken-nacre-pill"
                style={{
                  display: "inline-block",
                  padding: "2px 14px",
                  borderRadius: 999,
                  fontFamily: "var(--k-font-display)",
                  fontWeight: 700,
                  fontSize: 12.5,
                  marginBottom: 8,
                }}
              >
                VIP 1
              </span>
              <h2 className="kraken-serif-heading" style={{ fontSize: 27, margin: "0 0 8px" }}>
                Horizon
              </h2>
              <div style={{ width: 96, height: 1, background: "rgba(70,11,53,0.22)", marginBottom: 7 }} />
              <div className="kraken-serif-heading" style={{ fontSize: 19 }}>
                3 000 FCFA
              </div>
            </div>
          </div>
        </section>

        {/* Monumental Scalloped Nacre Shell with 2% Rendement encaissé Pearl */}
        <section style={{ position: "relative", margin: "4px 10px 8px", padding: "12px 12px 14px" }}>
          <svg
            viewBox="0 0 370 124"
            preserveAspectRatio="none"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="yieldShell" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.88)" />
                <stop offset="55%" stopColor="rgba(241,226,255,0.72)" />
                <stop offset="100%" stopColor="rgba(218,196,252,0.82)" />
              </linearGradient>
            </defs>
            <path
              d="M 8 68 C 12 36, 54 22, 108 26 C 132 10, 156 4, 185 4 C 214 4, 238 10, 262 26 C 316 22, 358 36, 362 68 C 350 96, 300 108, 240 104 C 218 110, 202 120, 185 120 C 168 120, 152 110, 130 104 C 70 108, 20 96, 8 68 Z"
              fill="url(#yieldShell)"
              stroke="rgba(255,255,255,0.96)"
              strokeWidth="2"
            />
          </svg>

          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "grid",
              gridTemplateColumns: "1fr 104px 1fr",
              alignItems: "center",
              gap: 4,
            }}
          >
            <div style={{ paddingLeft: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                <KrakenCoins size={17} color="#460b35" />
                <span style={{ fontSize: 10, lineHeight: 1.15, opacity: 0.88 }}>
                  Revenu
                  <br />
                  quotidien
                </span>
              </div>
              <div className="kraken-serif-heading" style={{ fontSize: 16 }}>800 FCFA</div>
            </div>

            {/* Central Yield Pearl */}
            <div
              className="kraken-anim-pearl"
              style={{
                width: 98,
                height: 98,
                borderRadius: "9999px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background:
                  "radial-gradient(circle at 35% 25%, #ffffff 0%, #fff4fe 38%, #ebd5ff 74%, #c698f0 100%)",
                border: "2px solid rgba(255,255,255,0.96)",
                boxShadow: "0 6px 18px rgba(108, 26, 156, 0.22), inset 0 -4px 10px rgba(145, 58, 208, 0.18)",
                textAlign: "center",
              }}
            >
              <div className="kraken-serif-heading" style={{ fontSize: 27 }}>2 %</div>
              <div style={{ fontSize: 9.5, fontWeight: 600, lineHeight: 1.15, color: "#460b35" }}>
                Rendement
                <br />
                encaissé
              </div>
            </div>

            <div style={{ textAlign: "right", paddingRight: 6 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                <KrakenBars size={15} color="#460b35" />
                <span style={{ fontSize: 10, lineHeight: 1.15, opacity: 0.88, textAlign: "left" }}>
                  Revenu
                  <br />
                  total
                </span>
              </div>
              <div className="kraken-serif-heading" style={{ fontSize: 15.5 }}>72 000 FCFA</div>
            </div>
          </div>

          <div style={{ position: "absolute", bottom: -4, left: "50%", transform: "translateX(-50%)", zIndex: 4 }}>
            <KrakenPearl size={16} />
          </div>
        </section>

        {/* Validité & Déjà versé */}
        <div style={{ margin: "6px 12px 8px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div
            className="kraken-nacre-pill"
            style={{ height: 48, borderRadius: 24, display: "flex", alignItems: "center", padding: "0 12px", gap: 8 }}
          >
            <KrakenCalendar size={19} color="#460b35" />
            <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.22)" }} />
            <div>
              <div style={{ fontSize: 10, opacity: 0.85 }}>Validité</div>
              <div className="kraken-serif-heading" style={{ fontSize: 15 }}>90 jours</div>
            </div>
          </div>

          <div
            className="kraken-nacre-pill"
            style={{ height: 48, borderRadius: 24, display: "flex", alignItems: "center", padding: "0 12px", gap: 8 }}
          >
            <KrakenWallet size={19} color="#460b35" />
            <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.22)" }} />
            <div>
              <div style={{ fontSize: 10, opacity: 0.85 }}>Déjà versé</div>
              <div className="kraken-serif-heading" style={{ fontSize: 15 }}>1 600 FCFA</div>
            </div>
          </div>
        </div>

        {/* Pearl-to-pearl Timeline */}
        <div
          className="kraken-nacre-pill"
          style={{
            margin: "0 12px 10px",
            borderRadius: 24,
            padding: "8px 16px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, fontWeight: 600, opacity: 0.85 }}>
            <span>Acheté le</span>
            <span>Prochain crédit</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "4px 0" }}>
            <KrakenPearl size={11} />
            <div style={{ flex: 1, height: 1.5, background: "linear-gradient(90deg, #9d4edd, #c77dff)" }} />
            <KrakenPearl size={11} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, fontWeight: 700, color: "#460b35" }}>
            <span>18/12/2026 21:56:26</span>
            <span>21/12/2026 21:56:26</span>
          </div>
        </div>

        {/* Voir le catalogue CTA */}
        <div style={{ margin: "0 36px 2px" }}>
          <KrakenAmethystButton variant="pill" height={42}>
            <span style={{ fontSize: 16 }}>Voir le catalogue</span>
            <KrakenArrowRight size={17} color="#ffffff" className="kraken-arrow-shift" />
          </KrakenAmethystButton>
        </div>
      </div>

      <KrakenBottomNav active="mes-produits" variant="orb" />
    </div>
  );
}

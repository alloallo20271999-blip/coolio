import React from "react";
import "./_group.css";
import {
  KrakenArrowRight,
  KrakenBars,
  KrakenSun,
  KrakenTrend,
} from "./_shared/icons";
import {
  KrakenAmethystButton,
  KrakenBottomNav,
  KrakenTopHeader,
} from "./_shared/geometry";

export function NosDrones() {
  return (
    <div className="kraken-screen" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showCornerOctopus />

        <div style={{ padding: "0 16px 8px" }}>
          <h1 className="kraken-serif-heading" style={{ fontSize: 30, margin: "0 0 8px" }}>
            Nos drones
          </h1>

          {/* Mes revenus summary pill */}
          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-pill"
            style={{
              width: "100%",
              height: 36,
              borderRadius: 999,
              display: "flex",
              alignItems: "center",
              padding: "0 14px",
              gap: 10,
              color: "#460b35",
            }}
          >
            <KrakenBars size={17} color="#460b35" />
            <span style={{ width: 1, height: 16, background: "rgba(70,11,53,0.28)" }} />
            <span style={{ fontSize: 12.5, fontWeight: 500 }}>Mes revenus</span>
            <span className="kraken-serif-heading" style={{ fontSize: 18, marginLeft: 8, flex: 1, textAlign: "left" }}>
              1 600 FCFA
            </span>
            <KrakenArrowRight size={15} color="#460b35" className="kraken-arrow-shift" />
          </button>
        </div>

        {/* VIP 1 — Horizon Card */}
        <article style={{ margin: "6px 12px 12px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "36px 40px 36px 36px",
              padding: "14px 14px 12px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-horizon.png"
              alt="Drone sous-marin VIP 1 Horizon"
              className="kraken-anim-drone"
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: "65%",
                height: "84%",
                objectFit: "cover",
                pointerEvents: "none",
                maskImage: "radial-gradient(ellipse 88% 88% at 68% 42%, black 55%, transparent 100%)",
                WebkitMaskImage: "radial-gradient(ellipse 88% 88% at 68% 42%, black 55%, transparent 100%)",
              }}
            />

            <div style={{ position: "relative", zIndex: 3 }}>
              <span
                className="kraken-nacre-pill"
                style={{
                  display: "inline-block",
                  padding: "3px 16px",
                  borderRadius: 999,
                  fontFamily: "var(--k-font-display)",
                  fontWeight: 700,
                  fontSize: 13,
                  color: "#460b35",
                  marginBottom: 8,
                }}
              >
                VIP 1
              </span>

              <h2 className="kraken-serif-heading" style={{ fontSize: 29, margin: "0 0 6px" }}>
                Horizon
              </h2>
              <div style={{ width: 102, height: 1, background: "rgba(70,11,53,0.22)", marginBottom: 7 }} />
              <div className="kraken-serif-heading" style={{ fontSize: 20, marginBottom: 14 }}>
                3 000 FCFA
              </div>

              {/* Metrics ribbon */}
              <div
                className="kraken-nacre-pill"
                style={{
                  borderRadius: 24,
                  padding: "7px 14px",
                  display: "grid",
                  gridTemplateColumns: "1fr auto 1fr",
                  alignItems: "center",
                  gap: 10,
                  maxWidth: "82%",
                  marginBottom: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <KrakenTrend size={18} color="#460b35" />
                  <div>
                    <div style={{ fontSize: 9.5, opacity: 0.8 }}>Total</div>
                    <div className="kraken-serif-heading" style={{ fontSize: 13.5, whiteSpace: "nowrap" }}>72 000 FCFA</div>
                  </div>
                </div>
                <span style={{ width: 1, height: 24, background: "rgba(70,11,53,0.22)" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <KrakenSun size={18} color="#460b35" />
                  <div>
                    <div style={{ fontSize: 9.5, opacity: 0.8 }}>Jour</div>
                    <div className="kraken-serif-heading" style={{ fontSize: 13.5, whiteSpace: "nowrap" }}>800 FCFA</div>
                  </div>
                </div>
              </div>

              <div style={{ maxWidth: "74%", marginLeft: 10 }}>
                <KrakenAmethystButton variant="pill" height={40}>
                  <span style={{ fontSize: 15 }}>Voir le drone</span>
                  <KrakenArrowRight size={16} color="#ffffff" className="kraken-arrow-shift" />
                </KrakenAmethystButton>
              </div>
            </div>
          </div>
        </article>

        {/* VIP 2 — Patio Card (mirrored layout: drone left, info right) */}
        <article style={{ margin: "0 12px 6px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "40px 36px 36px 36px",
              padding: "14px 14px 12px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-patio.png"
              alt="Drone sous-marin VIP 2 Patio"
              className="kraken-anim-drone"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "66%",
                height: "84%",
                objectFit: "cover",
                pointerEvents: "none",
                maskImage: "radial-gradient(ellipse 88% 88% at 32% 42%, black 55%, transparent 100%)",
                WebkitMaskImage: "radial-gradient(ellipse 88% 88% at 32% 42%, black 55%, transparent 100%)",
              }}
            />

            <div style={{ position: "relative", zIndex: 3, display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <span
                className="kraken-nacre-pill"
                style={{
                  display: "inline-block",
                  padding: "3px 16px",
                  borderRadius: 999,
                  fontFamily: "var(--k-font-display)",
                  fontWeight: 700,
                  fontSize: 13,
                  color: "#460b35",
                  marginBottom: 8,
                }}
              >
                VIP 2
              </span>

              <h2 className="kraken-serif-heading" style={{ fontSize: 29, margin: "0 0 6px" }}>
                Patio
              </h2>
              <div style={{ width: 92, height: 1, background: "rgba(70,11,53,0.22)", marginBottom: 7 }} />
              <div className="kraken-serif-heading" style={{ fontSize: 20, marginBottom: 14 }}>
                6 000 FCFA
              </div>

              {/* Metrics ribbon */}
              <div
                className="kraken-nacre-pill"
                style={{
                  borderRadius: 24,
                  padding: "7px 14px",
                  display: "grid",
                  gridTemplateColumns: "1fr auto 1fr",
                  alignItems: "center",
                  gap: 10,
                  width: "84%",
                  marginBottom: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <KrakenTrend size={18} color="#460b35" />
                  <div>
                    <div style={{ fontSize: 9.5, opacity: 0.8 }}>Total</div>
                    <div className="kraken-serif-heading" style={{ fontSize: 13.5, whiteSpace: "nowrap" }}>162 000 FCFA</div>
                  </div>
                </div>
                <span style={{ width: 1, height: 24, background: "rgba(70,11,53,0.22)" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <KrakenSun size={18} color="#460b35" />
                  <div>
                    <div style={{ fontSize: 9.5, opacity: 0.8 }}>Jour</div>
                    <div className="kraken-serif-heading" style={{ fontSize: 13.5, whiteSpace: "nowrap" }}>1 800 FCFA</div>
                  </div>
                </div>
              </div>

              <div style={{ width: "74%", marginRight: 10 }}>
                <KrakenAmethystButton variant="pill" height={40}>
                  <span style={{ fontSize: 15 }}>Voir le drone</span>
                  <KrakenArrowRight size={16} color="#ffffff" className="kraken-arrow-shift" />
                </KrakenAmethystButton>
              </div>
            </div>
          </div>
        </article>
      </div>

      <KrakenBottomNav active="produit" variant="orb" />
    </div>
  );
}

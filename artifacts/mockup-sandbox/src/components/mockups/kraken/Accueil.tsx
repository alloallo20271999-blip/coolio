import React from "react";
import "./_group.css";
import {
  KrakenArrowRight,
  KrakenBell,
  KrakenDeposit,
  KrakenWithdraw,
} from "./_shared/icons";
import {
  KrakenAmethystButton,
  KrakenBottomNav,
  KrakenTopHeader,
} from "./_shared/geometry";

export function Accueil() {
  return (
    <div className="kraken-screen" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showBell showCornerOctopus={false} />

        {/* Live Ticker Pill */}
        <div style={{ padding: "4px 14px 10px" }}>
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
            <KrakenBell size={16} color="#460b35" />
            <span style={{ width: 1, height: 16, background: "rgba(70,11,53,0.28)" }} />
            <span style={{ fontSize: 12.5, fontWeight: 500, flex: 1, textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              +221****712 a perçu 1 800 FCFA
            </span>
            <KrakenArrowRight size={15} color="#460b35" className="kraken-arrow-shift" />
          </button>
        </div>

        {/* Balance Organic Shell Card + Perched Crystal Octopus */}
        <section style={{ position: "relative", margin: "0 12px 12px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "36px 46px 38px 34px",
              padding: "18px 16px 14px",
              position: "relative",
              overflow: "visible",
            }}
          >
            <img
              src="/__mockup/images/kraken/octopus-accueil.png"
              alt="Pieuvre cristalline KRAKEN"
              style={{
                position: "absolute",
                top: -12,
                right: -12,
                width: 198,
                height: "auto",
                pointerEvents: "none",
                mixBlendMode: "multiply",
                zIndex: 3,
                maskImage: "radial-gradient(ellipse 84% 84% at 62% 44%, black 60%, transparent 100%)",
                WebkitMaskImage: "radial-gradient(ellipse 84% 84% at 62% 44%, black 60%, transparent 100%)",
              }}
            />

            <div style={{ position: "relative", zIndex: 4 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: "#460b35", opacity: 0.9 }}>
                Solde du compte
              </div>
              <div
                className="kraken-serif-heading"
                style={{ fontSize: 31, marginTop: 2, letterSpacing: "-0.02em" }}
              >
                3 300 FCFA
              </div>
              <div style={{ width: 128, height: 1, background: "rgba(70,11,53,0.16)", margin: "9px 0" }} />
              <div style={{ fontSize: 11.5, fontWeight: 600, color: "#460b35", opacity: 0.86 }}>
                Revenus cumulés
              </div>
              <div
                className="kraken-serif-heading"
                style={{ fontSize: 21, marginTop: 2 }}
              >
                1 600 FCFA
              </div>

              {/* Dépôt & Retrait sculpted organic buttons */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
                <KrakenAmethystButton variant="blob" height={50}>
                  <KrakenDeposit size={19} color="#ffffff" />
                  <span style={{ fontSize: 16 }}>Dépôt</span>
                </KrakenAmethystButton>

                <button
                  type="button"
                  className="kraken-btn-interactive kraken-nacre-pill"
                  style={{
                    height: 50,
                    borderRadius: "28px 22px 30px 20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    color: "#460b35",
                    fontFamily: "var(--k-font-display)",
                    fontWeight: 700,
                    fontSize: 16,
                  }}
                >
                  <KrakenWithdraw size={19} color="#460b35" />
                  <span>Retrait</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Drones sous-marins Hero Card */}
        <section style={{ margin: "0 12px 12px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "34px 28px 34px 28px",
              height: 152,
              position: "relative",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              padding: "16px 16px",
              background:
                "linear-gradient(108deg, rgba(246,233,255,0.92) 0%, rgba(226,204,255,0.78) 42%, rgba(28,62,138,0.88) 72%, rgba(12,35,92,0.95) 100%)",
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-accueil.png"
              alt="Drone sous-marin KRAKEN"
              className="kraken-anim-drone"
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                height: "100%",
                width: "62%",
                objectFit: "cover",
                objectPosition: "center",
                pointerEvents: "none",
                maskImage: "linear-gradient(to right, transparent 0%, black 26%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 26%)",
              }}
            />

            <div style={{ position: "relative", zIndex: 3, maxWidth: "56%" }}>
              <h2 className="kraken-serif-heading" style={{ fontSize: 22, margin: "0 0 10px" }}>
                Drones
                <br />
                sous-marins
              </h2>
              <button
                type="button"
                className="kraken-btn-interactive"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 999,
                  background: "linear-gradient(135deg, #4b075f 0%, #7d15a8 100%)",
                  border: "1.2px solid rgba(255,255,255,0.72)",
                  boxShadow: "0 4px 12px rgba(67,6,83,0.34)",
                  color: "#ffffff",
                  fontFamily: "var(--k-font-display)",
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                <span>Voir les drones</span>
                <KrakenArrowRight size={14} color="#ffffff" className="kraken-arrow-shift" />
              </button>
            </div>
          </div>
        </section>

        {/* Pointage & Aide 3D Crystal Cards */}
        <section style={{ margin: "0 12px 10px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-card"
            style={{
              height: 82,
              borderRadius: "36px 26px 34px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 10px 0 16px",
              textAlign: "left",
            }}
          >
            <span className="kraken-serif-heading" style={{ fontSize: 17.5 }}>Pointage</span>
            <img
              src="/__mockup/images/kraken/icon-3d-calendar.png"
              alt=""
              style={{ width: 68, height: 68, objectFit: "contain", mixBlendMode: "multiply", flexShrink: 0 }}
            />
          </button>

          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-card"
            style={{
              height: 82,
              borderRadius: "26px 36px 28px 34px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 10px 0 18px",
              textAlign: "left",
            }}
          >
            <span className="kraken-serif-heading" style={{ fontSize: 17.5 }}>Aide</span>
            <img
              src="/__mockup/images/kraken/icon-3d-headset.png"
              alt=""
              style={{ width: 70, height: 70, objectFit: "contain", mixBlendMode: "multiply", flexShrink: 0 }}
            />
          </button>
        </section>

        {/* Espace membre ribbon */}
        <section style={{ margin: "0 12px 4px" }}>
          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-card"
            style={{
              width: "100%",
              height: 62,
              borderRadius: "32px 36px 32px 36px",
              display: "flex",
              alignItems: "center",
              padding: "0 18px 0 10px",
              gap: 10,
            }}
          >
            <img
              src="/__mockup/images/kraken/icon-3d-people.png"
              alt=""
              style={{ width: 58, height: 50, objectFit: "contain", mixBlendMode: "multiply", flexShrink: 0 }}
            />
            <span style={{ width: 1, height: 24, background: "rgba(70,11,53,0.24)" }} />
            <span className="kraken-serif-heading" style={{ fontSize: 17.5, flex: 1, textAlign: "left" }}>
              Espace membre
            </span>
            <KrakenArrowRight size={17} color="#460b35" className="kraken-arrow-shift" />
          </button>
        </section>
      </div>

      <KrakenBottomNav active="accueil" variant="orb" />
    </div>
  );
}

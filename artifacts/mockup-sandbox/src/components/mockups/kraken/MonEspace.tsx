import React, { useState } from "react";
import "./_group.css";
import {
  KrakenArrowDiagonal,
  KrakenBars,
  KrakenCalendar,
  KrakenCheck,
  KrakenChevronRight,
  KrakenCopy,
  KrakenDeposit,
  KrakenDocument,
  KrakenHeadset,
  KrakenLock,
  KrakenPhone,
  KrakenWithdraw,
} from "./_shared/icons";
import {
  KrakenBottomNav,
  KrakenDemoBadge,
  KrakenPearl,
  KrakenTopHeader,
} from "./_shared/geometry";

export function MonEspace() {
  const [copied, setCopied] = useState(false);

  return (
    <div className="kraken-screen" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showCornerOctopus />

        {/* Mon espace | Démo */}
        <div style={{ padding: "0 16px 8px", display: "flex", alignItems: "center", gap: 10 }}>
          <h1 className="kraken-serif-heading" style={{ fontSize: 27, margin: 0 }}>
            Mon espace
          </h1>
          <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.28)" }} />
          <KrakenDemoBadge />
        </div>

        {/* Balance Organic Shell with integrated Dépôt / Retrait wings & central pearl */}
        <section style={{ position: "relative", margin: "0 12px 12px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "36px 40px 44px 44px",
              padding: "14px 14px 14px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-horizon.png"
              alt="Drone KRAKEN"
              className="kraken-anim-drone"
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: "60%",
                height: "76%",
                objectFit: "cover",
                pointerEvents: "none",
                maskImage: "radial-gradient(ellipse 90% 88% at 68% 42%, black 55%, transparent 100%)",
                WebkitMaskImage: "radial-gradient(ellipse 90% 88% at 68% 42%, black 55%, transparent 100%)",
              }}
            />

            <div style={{ position: "relative", zIndex: 3, borderLeft: "1.5px solid rgba(70,11,53,0.22)", paddingLeft: 10 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: "#460b35", opacity: 0.9 }}>Mon solde</div>
              <div className="kraken-serif-heading" style={{ fontSize: 27, marginTop: 2 }}>
                3 300 FCFA
              </div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 4, fontSize: 12.5, fontWeight: 600, color: "#460b35" }}>
                <span>+228 •••• 9907</span>
                <button
                  type="button"
                  onClick={() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1400);
                  }}
                  aria-label="Copier l’identifiant"
                  className="kraken-btn-interactive"
                  style={{ color: "#460b35", display: "inline-flex" }}
                >
                  {copied ? <KrakenCheck size={14} color="#72009d" /> : <KrakenCopy size={14} />}
                </button>
              </div>
              <div style={{ fontSize: 11.5, color: "#460b35", opacity: 0.82, marginTop: 2 }}>
                Niveau —
              </div>
            </div>

            {/* Integrated Dépôt & Retrait Wings */}
            <div style={{ position: "relative", zIndex: 3, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
              <button
                type="button"
                className="kraken-btn-interactive kraken-nacre-pill"
                style={{
                  height: 40,
                  borderRadius: 999,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                  fontFamily: "var(--k-font-display)",
                  fontWeight: 700,
                  fontSize: 15.5,
                  color: "#460b35",
                }}
              >
                <KrakenDeposit size={17} color="#460b35" />
                <span>Dépôt</span>
              </button>
              <button
                type="button"
                className="kraken-btn-interactive kraken-nacre-pill"
                style={{
                  height: 40,
                  borderRadius: 999,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                  fontFamily: "var(--k-font-display)",
                  fontWeight: 700,
                  fontSize: 15.5,
                  color: "#460b35",
                }}
              >
                <KrakenWithdraw size={17} color="#460b35" />
                <span>Retrait</span>
              </button>
            </div>
          </div>

          <div style={{ position: "absolute", bottom: -7, left: "50%", transform: "translateX(-50%)", zIndex: 6 }}>
            <KrakenPearl size={18} />
          </div>
        </section>

        {/* Détails du solde ribbon */}
        <div style={{ margin: "0 12px 10px" }}>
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
            <KrakenBars size={16} color="#460b35" />
            <span style={{ flex: 1, textAlign: "left", fontSize: 13, fontWeight: 600 }}>Détails du solde</span>
            <KrakenChevronRight size={15} color="#460b35" />
          </button>
        </div>

        {/* Asymmetric Row: Centre de missions (left) + Stacked Pointage & Aide Shells (right) */}
        <section style={{ margin: "0 12px 10px", display: "grid", gridTemplateColumns: "1.62fr 1fr", gap: 10 }}>
          {/* Centre de missions ocean depth map + compass */}
          <button
            type="button"
            className="kraken-btn-interactive"
            style={{
              position: "relative",
              height: 156,
              borderRadius: "28px 32px 28px 28px",
              overflow: "hidden",
              border: "1.6px solid rgba(255,255,255,0.88)",
              boxShadow: "0 10px 24px rgba(58, 16, 108, 0.25)",
              background: "linear-gradient(140deg, #4f1282 0%, #24196b 48%, #101750 100%)",
              padding: "12px 12px",
              textAlign: "left",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <img
              src="/__mockup/images/kraken/compass-art.png"
              alt="Boussole sous-marine"
              style={{
                position: "absolute",
                right: 0,
                bottom: 0,
                width: "56%",
                height: "92%",
                objectFit: "cover",
                pointerEvents: "none",
                maskImage: "linear-gradient(to right, transparent 0%, black 22%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 22%)",
              }}
            />

            <div style={{ position: "relative", zIndex: 3, color: "#ffffff" }}>
              <div style={{ fontFamily: "var(--k-font-display)", fontWeight: 700, fontSize: 17.5, lineHeight: 1.12 }}>
                Centre de
                <br />
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  missions
                  <KrakenArrowDiagonal size={14} color="#ffffff" className="kraken-arrow-shift" />
                </span>
              </div>
            </div>

            <div style={{ position: "relative", zIndex: 3, fontSize: 8.5, color: "rgba(235,222,255,0.86)", lineHeight: 1.9, fontWeight: 500 }}>
              <div>−500 m</div>
              <div style={{ paddingLeft: 10 }}>−1 000 m</div>
              <div style={{ paddingLeft: 2 }}>−2 000 m</div>
              <div style={{ paddingLeft: 14 }}>−3 000 m</div>
            </div>
          </button>

          {/* Stacked Pointage & Aide Shells */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button
              type="button"
              className="kraken-btn-interactive kraken-nacre-card"
              style={{
                flex: 1,
                borderRadius: "48% 48% 44% 44% / 42% 42% 52% 52%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                position: "relative",
              }}
            >
              <KrakenCalendar size={22} color="#460b35" />
              <span className="kraken-serif-heading" style={{ fontSize: 14 }}>Pointage</span>
              <span style={{ position: "absolute", bottom: -3 }}>
                <KrakenPearl size={10} />
              </span>
            </button>

            <button
              type="button"
              className="kraken-btn-interactive kraken-nacre-card"
              style={{
                flex: 1,
                borderRadius: "48% 48% 44% 44% / 42% 42% 52% 52%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                position: "relative",
              }}
            >
              <KrakenHeadset size={22} color="#460b35" />
              <span className="kraken-serif-heading" style={{ fontSize: 14 }}>Aide</span>
              <span style={{ position: "absolute", bottom: -3 }}>
                <KrakenPearl size={10} />
              </span>
            </button>
          </div>
        </section>

        {/* Mon compte Panel */}
        <section style={{ margin: "0 12px 4px" }}>
          <div className="kraken-nacre-card" style={{ borderRadius: "30px 34px 28px 32px", padding: "12px 16px 8px" }}>
            <h2 className="kraken-serif-heading" style={{ fontSize: 18.5, margin: "0 0 6px" }}>
              Mon compte
            </h2>

            {[
              { icon: <KrakenPhone size={18} color="#460b35" />, label: "Lier un compte mobile" },
              { icon: <KrakenLock size={18} color="#460b35" />, label: "Modifier le mot de passe" },
              { icon: <KrakenDocument size={18} color="#460b35" />, label: "Historiques et assistance" },
            ].map((row, idx) => (
              <button
                key={row.label}
                type="button"
                className="kraken-btn-interactive"
                style={{
                  width: "100%",
                  height: 36,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  color: "#460b35",
                  borderTop: "1px solid rgba(70,11,53,0.12)",
                  paddingTop: idx === 0 ? 2 : 0,
                }}
              >
                {row.icon}
                <span style={{ flex: 1, textAlign: "left", fontSize: 13, fontWeight: 500 }}>{row.label}</span>
                <KrakenChevronRight size={15} color="#460b35" />
              </button>
            ))}
          </div>
        </section>
      </div>

      <KrakenBottomNav active="moi" variant="wave" />
    </div>
  );
}

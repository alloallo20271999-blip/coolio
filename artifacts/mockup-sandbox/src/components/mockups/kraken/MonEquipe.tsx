import React, { useState } from "react";
import "./_group.css";
import {
  KrakenArrowRight,
  KrakenCheck,
  KrakenCopy,
} from "./_shared/icons";
import {
  KrakenBottomNav,
  KrakenTopHeader,
} from "./_shared/geometry";

export function MonEquipe() {
  const [tab, setTab] = useState<1 | 2 | 3>(1);
  const [copied, setCopied] = useState<"link" | "code" | null>(null);

  const handleCopy = (kind: "link" | "code") => {
    setCopied(kind);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="kraken-screen" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showBack showBell centeredBrand showCornerOctopus={false} />

        {/* Top Row: Mon équipe summary + Octopus embracing 3 crystal silhouettes */}
        <section style={{ position: "relative", margin: "4px 12px 10px", display: "grid", gridTemplateColumns: "1.02fr 1fr", gap: 8, alignItems: "center" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "36px 26px 40px 30px",
              padding: "14px 14px 12px",
            }}
          >
            <h1 className="kraken-serif-heading" style={{ fontSize: 21, margin: "0 0 6px" }}>
              Mon équipe
            </h1>
            <div style={{ fontFamily: "var(--k-font-display)", fontWeight: 700, fontSize: 16.5, color: "#460b35" }}>
              3 membres
            </div>
            <div className="kraken-serif-heading" style={{ fontSize: 22, marginTop: 2 }}>
              0 FCFA
            </div>
            <div style={{ fontSize: 10.5, color: "#460b35", opacity: 0.85, marginBottom: 8 }}>
              Récompenses cumulées
            </div>
            <button
              type="button"
              className="kraken-btn-interactive"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 16px",
                borderRadius: 999,
                background: "linear-gradient(135deg, #4f0766 0%, #8618b5 100%)",
                border: "1.2px solid rgba(255,255,255,0.75)",
                color: "#ffffff",
                fontFamily: "var(--k-font-display)",
                fontSize: 13.5,
                fontWeight: 700,
                boxShadow: "0 4px 12px rgba(79,7,102,0.34)",
              }}
            >
              <span>Missions</span>
              <KrakenArrowRight size={14} color="#ffffff" className="kraken-arrow-shift" />
            </button>
          </div>

          <div style={{ position: "relative", height: 148, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img
              src="/__mockup/images/kraken/octopus-team.png"
              alt="Pieuvre cristalline protégeant l’équipe"
              style={{
                width: "112%",
                height: "112%",
                objectFit: "contain",
                mixBlendMode: "multiply",
                pointerEvents: "none",
              }}
            />
          </div>
        </section>

        {/* Invitations Card with Drone carrying Envelope */}
        <section style={{ margin: "0 12px 10px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "32px 44px 36px 28px",
              padding: "12px 14px",
              display: "grid",
              gridTemplateColumns: "118px 1fr",
              gap: 10,
              alignItems: "center",
              overflow: "hidden",
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-envelope.png"
              alt="Drone livrant une invitation"
              className="kraken-anim-drone"
              style={{
                width: 124,
                height: 104,
                objectFit: "cover",
                borderRadius: 22,
                mixBlendMode: "multiply",
              }}
            />
            <div style={{ textAlign: "center" }}>
              <h2 className="kraken-serif-heading" style={{ fontSize: 21, margin: "0 0 6px" }}>
                Invitations
              </h2>
              <div
                className="kraken-nacre-pill"
                style={{
                  padding: "6px 10px",
                  borderRadius: 999,
                  fontFamily: "var(--k-font-display)",
                  fontWeight: 700,
                  fontSize: 14.5,
                  letterSpacing: "0.14em",
                  color: "#460b35",
                  marginBottom: 8,
                }}
              >
                4F57DCEC1B
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                <button
                  type="button"
                  onClick={() => handleCopy("link")}
                  className="kraken-btn-interactive kraken-nacre-pill"
                  style={{
                    height: 30,
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: "#460b35",
                  }}
                >
                  {copied === "link" ? <KrakenCheck size={12} color="#72009d" /> : <KrakenCopy size={12} />}
                  <span>{copied === "link" ? "Copié" : "Copier le lien"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy("code")}
                  className="kraken-btn-interactive kraken-nacre-pill"
                  style={{
                    height: 30,
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: "#460b35",
                  }}
                >
                  {copied === "code" ? <KrakenCheck size={12} color="#72009d" /> : <KrakenCopy size={12} />}
                  <span>{copied === "code" ? "Copié" : "Copier le code"}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Barème des commissions — 3 Crystal Lotus Shell Petals */}
        <section style={{ margin: "0 12px 10px", textAlign: "center" }}>
          <h2 className="kraken-serif-heading" style={{ fontSize: 19, margin: "0 0 8px" }}>
            Barème des commissions
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr 1fr", gap: 6, alignItems: "end" }}>
            {[
              { lvl: "Niveau 1", pct: "40 %", count: "1 membre", fcfa: "0 FCFA", h: 112 },
              { lvl: "Niveau 2", pct: "2 %", count: "2 membres", fcfa: "0 FCFA", h: 126 },
              { lvl: "Niveau 3", pct: "1 %", count: "0 membre", fcfa: "0 FCFA", h: 112 },
            ].map((item, idx) => (
              <div
                key={item.lvl}
                className="kraken-nacre-card"
                style={{
                  height: item.h,
                  borderRadius: idx === 1 ? "50% 50% 42% 42% / 36% 36% 52% 52%" : "48% 48% 40% 40% / 34% 34% 48% 48%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "8px 6px",
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 600, color: "#460b35" }}>{item.lvl}</div>
                <div className="kraken-serif-heading" style={{ fontSize: 22, margin: "2px 0" }}>{item.pct}</div>
                <div style={{ fontSize: 10.5, opacity: 0.85 }}>{item.count}</div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: "#460b35", marginTop: 2 }}>{item.fcfa}</div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 10.5, fontStyle: "italic", color: "#460b35", opacity: 0.85, margin: "6px 0 0" }}>
            Simulation sur le premier dépôt approuvé.
          </p>
        </section>

        {/* Mes filleuls */}
        <section style={{ margin: "0 12px 2px" }}>
          <div className="kraken-nacre-card" style={{ borderRadius: "28px 30px 26px 26px", padding: "12px 14px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <h2 className="kraken-serif-heading" style={{ fontSize: 19, margin: 0 }}>Mes filleuls</h2>
              <button
                type="button"
                className="kraken-btn-interactive"
                style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 700, color: "#460b35" }}
              >
                <span>Tout voir</span>
                <KrakenArrowRight size={13} className="kraken-arrow-shift" />
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 10 }}>
              {[
                { id: 1 as const, label: "Niv. 1 (1)" },
                { id: 2 as const, label: "Niv. 2 (2)" },
                { id: 3 as const, label: "Niv. 3 (0)" },
              ].map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className="kraken-btn-interactive"
                    style={{
                      height: 28,
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 700,
                      background: active
                        ? "linear-gradient(135deg, #4b075f 0%, #8317b2 100%)"
                        : "rgba(255,255,255,0.65)",
                      color: active ? "#ffffff" : "#460b35",
                      border: "1.2px solid rgba(255,255,255,0.88)",
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Member row */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "9999px",
                  background: "radial-gradient(circle at 32% 28%, #d27aff 0%, #7d14b8 60%, #440562 100%)",
                  border: "1.5px solid rgba(255,255,255,0.92)",
                  color: "#ffffff",
                  fontFamily: "var(--k-font-display)",
                  fontWeight: 700,
                  fontSize: 13.5,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                LM
              </span>
              <span style={{ width: 1, height: 26, background: "rgba(70,11,53,0.22)" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "#460b35" }}>75****800</div>
                <div style={{ fontSize: 10.5, opacity: 0.78 }}>18/12/2026 08:43</div>
              </div>
              <span
                className="kraken-nacre-pill"
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: "#460b35",
                }}
              >
                0 FCFA
              </span>
            </div>
          </div>
        </section>
      </div>

      <KrakenBottomNav active="equipe" variant="orb" />
    </div>
  );
}

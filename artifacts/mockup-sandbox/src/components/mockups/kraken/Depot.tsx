import React, { useState } from "react";
import "./_group.css";
import {
  KrakenArrowBack,
  KrakenArrowRight,
  KrakenBankCard,
  KrakenChevronDown,
  KrakenFlagTogo,
  KrakenHistoryClock,
  KrakenLightning,
  KrakenWallet,
} from "./_shared/icons";
import {
  KrakenAmethystButton,
  KrakenBottomCorals,
  KrakenCircleButton,
  KrakenPearl,
  KrakenTopHeader,
  KrakenWingedField,
} from "./_shared/geometry";

const QUICK_AMOUNTS = [3000, 6000, 12000, 30000, 50000, 100000];

function formatFcfa(n: number) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function Depot() {
  const [amount, setAmount] = useState("");
  const [selectedQuick, setSelectedQuick] = useState<number | null>(null);

  return (
    <div className="kraken-screen kraken-screen--ocean-top" style={{ paddingBottom: 24 }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showDemo showCornerOctopus />

        {/* Sub-header: Back — Dépôt — Historique */}
        <div style={{ position: "relative", zIndex: 12, padding: "2px 14px 4px", display: "flex", alignItems: "center", gap: 8 }}>
          <KrakenCircleButton size={34} ariaLabel="Retour">
            <KrakenArrowBack size={16} />
          </KrakenCircleButton>
          <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.28)" }} />
          <h1 className="kraken-serif-heading" style={{ fontSize: 28, margin: 0 }}>
            Dépôt
          </h1>
          <span style={{ flex: 0.6, height: 1, background: "rgba(70,11,53,0.28)" }} />
          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-pill"
            style={{
              height: 32,
              padding: "0 11px",
              borderRadius: 999,
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 12,
              fontWeight: 600,
              color: "#460b35",
            }}
          >
            <KrakenHistoryClock size={14} />
            <span>Historique</span>
          </button>
        </div>

        {/* Underwater Hero Scene */}
        <section
          style={{
            position: "relative",
            height: 146,
            margin: "2px 0 8px",
            padding: "16px 16px",
            display: "flex",
            alignItems: "flex-start",
            overflow: "hidden",
          }}
        >
          <img
            src="/__mockup/images/kraken/hero-depot-art.png"
            alt="Drone KRAKEN et portefeuille cristallin"
            className="kraken-anim-drone"
            style={{
              position: "absolute",
              right: 0,
              top: -6,
              height: 158,
              width: "auto",
              objectFit: "contain",
              pointerEvents: "none",
              maskImage: "radial-gradient(ellipse 92% 92% at 62% 50%, black 60%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 92% 92% at 62% 50%, black 60%, transparent 100%)",
            }}
          />
          <div style={{ position: "relative", zIndex: 3, maxWidth: "52%", paddingTop: 10 }}>
            <h2
              style={{
                fontFamily: "var(--k-font-display)",
                fontWeight: 700,
                fontSize: 22,
                lineHeight: 1.12,
                color: "#ffffff",
                margin: 0,
                textShadow: "0 2px 12px rgba(4, 19, 57, 0.55)",
              }}
            >
              Rechargez
              <br />
              votre compte
            </h2>
            <div
              style={{
                marginTop: 10,
                width: 120,
                height: 2,
                background: "linear-gradient(90deg, rgba(255,255,255,0.85), rgba(220,197,255,0.1))",
                borderRadius: 99,
              }}
            />
          </div>
        </section>

        {/* Form Body */}
        <div style={{ padding: "0 14px" }}>
          <label
            style={{
              display: "block",
              fontFamily: "var(--k-font-display)",
              fontWeight: 700,
              fontSize: 16,
              color: "#460b35",
              marginBottom: 6,
            }}
          >
            Montant du dépôt
          </label>

          <KrakenWingedField height={50}>
            <KrakenWallet size={20} color="#460b35" />
            <input
              type="text"
              inputMode="numeric"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setSelectedQuick(null);
              }}
              placeholder="Saisissez le montant"
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: 14,
                color: "#460b35",
                fontFamily: "var(--k-font-sans)",
              }}
            />
            <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.28)" }} />
            <span className="kraken-serif-heading" style={{ fontSize: 16.5 }}>FCFA</span>
          </KrakenWingedField>

          {/* Montants rapides: 6 identical winged nacre shells with bottom pearls */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "12px 0 8px" }}>
            <KrakenLightning size={16} color="#460b35" />
            <span className="kraken-serif-heading" style={{ fontSize: 15 }}>Montants rapides</span>
            <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.24)" }} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px 8px", marginBottom: 14 }}>
            {QUICK_AMOUNTS.map((val) => {
              const isSelected = selectedQuick === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setSelectedQuick(val);
                    setAmount(String(val));
                  }}
                  className="kraken-btn-interactive"
                  style={{
                    position: "relative",
                    height: 44,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    paddingBottom: 6,
                  }}
                >
                  <svg viewBox="0 0 116 48" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} aria-hidden="true">
                    <path
                      d="M 4 22 C 14 6, 36 4, 58 4 C 80 4, 102 6, 112 22 C 98 30, 74 36, 58 45 C 42 36, 18 30, 4 22 Z"
                      fill={isSelected ? "rgba(130, 24, 184, 0.2)" : "rgba(252, 245, 255, 0.8)"}
                      stroke={isSelected ? "#8b22c9" : "rgba(255,255,255,0.95)"}
                      strokeWidth="1.8"
                    />
                  </svg>
                  <span className="kraken-serif-heading" style={{ position: "relative", zIndex: 2, fontSize: 15 }}>
                    {formatFcfa(val)}
                  </span>
                  <span style={{ position: "absolute", bottom: 1, left: "50%", transform: "translateX(-50%)", zIndex: 3 }}>
                    <KrakenPearl size={10} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mode de paiement */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "0 0 6px" }}>
            <KrakenBankCard size={17} color="#460b35" />
            <span className="kraken-serif-heading" style={{ fontSize: 15 }}>Mode de paiement</span>
            <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.24)" }} />
          </div>

          <KrakenWingedField height={46} style={{ marginBottom: 12 }}>
            <KrakenFlagTogo width={25} height={16} />
            <span style={{ flex: 1, fontSize: 14.5, fontWeight: 700, color: "#460b35" }}>Togo (+228)</span>
            <KrakenChevronDown size={17} color="#460b35" />
          </KrakenWingedField>

          {/* Manta CTA */}
          <KrakenAmethystButton variant="manta" height={52} style={{ marginBottom: 12 }}>
            <span style={{ fontSize: 17 }}>Confirmer le paiement</span>
            <KrakenArrowRight size={18} color="#ffffff" className="kraken-arrow-shift" />
          </KrakenAmethystButton>

          {/* 3-step Numbered Pearl Instructions */}
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "28px 28px 34px 34px",
              padding: "12px 16px",
              position: "relative",
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 29,
                top: 28,
                bottom: 28,
                width: 1.5,
                background: "linear-gradient(180deg, rgba(168,43,237,0.35), rgba(168,43,237,0.18))",
              }}
            />
            {[
              "Dépôt minimum : 3 000 FCFA. Les montants inférieurs ne sont pas crédités.",
              "Suivez les instructions affichées après confirmation.",
              "Le solde est crédité après confirmation du paiement ou validation administrative.",
            ].map((txt, idx) => (
              <div
                key={idx}
                style={{
                  position: "relative",
                  zIndex: 2,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "7px 0",
                  borderBottom: idx < 2 ? "1px solid rgba(70,11,53,0.1)" : "none",
                }}
              >
                <KrakenPearl size={26} label={idx + 1} />
                <span style={{ fontSize: 11.5, lineHeight: 1.32, color: "#460b35", fontWeight: 500 }}>
                  {txt}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <KrakenBottomCorals />
    </div>
  );
}

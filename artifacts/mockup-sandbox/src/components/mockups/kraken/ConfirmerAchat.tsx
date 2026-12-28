import React from "react";
import "./_group.css";
import {
  KrakenCheck,
  KrakenSun,
  KrakenTrend,
} from "./_shared/icons";
import { KrakenAmethystButton } from "./_shared/geometry";

export function ConfirmerAchat() {
  return (
    <div
      className="kraken-screen"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 14px",
        background:
          "radial-gradient(ellipse 100% 60% at 50% 45%, rgba(92, 60, 148, 0.58) 0%, rgba(44, 24, 78, 0.72) 100%)",
      }}
    >
      {/* Subtle blurred Nos drones background cue */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 20% 12%, rgba(232,216,255,0.45), transparent 40%), radial-gradient(circle at 80% 85%, rgba(168,43,237,0.3), transparent 45%)",
          filter: "blur(10px)",
          pointerEvents: "none",
        }}
      />

      {/* Organic Sculpted Modal Shell */}
      <div
        className="kraken-nacre-card"
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "42px 46px 44px 44px",
          padding: "0 0 20px",
          overflow: "visible",
          boxShadow:
            "0 20px 50px rgba(32, 6, 56, 0.45), 0 0 28px rgba(255, 255, 255, 0.6), inset 0 2px 6px rgba(255,255,255,0.92)",
        }}
      >
        {/* Perched Octopus top-right */}
        <img
          src="/__mockup/images/kraken/octopus-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -28,
            right: -12,
            width: 146,
            height: "auto",
            pointerEvents: "none",
            mixBlendMode: "multiply",
            zIndex: 10,
            maskImage: "radial-gradient(ellipse 84% 84% at 68% 36%, black 58%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 84% 84% at 68% 36%, black 58%, transparent 100%)",
          }}
        />

        {/* Top Ocean Drone Hero */}
        <div
          style={{
            position: "relative",
            height: 176,
            borderRadius: "40px 44px 26px 26px",
            overflow: "hidden",
            background: "linear-gradient(120deg, #b89cf2 0%, #3a5fc2 45%, #0c2c7a 100%)",
          }}
        >
          <img
            src="/__mockup/images/kraken/drone-horizon.png"
            alt="Drone VIP 1 Horizon"
            className="kraken-anim-drone"
            style={{
              position: "absolute",
              right: -6,
              top: -8,
              width: "76%",
              height: "112%",
              objectFit: "cover",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, transparent 58%, rgba(242,230,255,0.95) 100%)",
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "relative", zIndex: 3, padding: "86px 20px 0" }}>
            <span
              className="kraken-nacre-pill"
              style={{
                display: "inline-block",
                padding: "2px 14px",
                borderRadius: 999,
                fontFamily: "var(--k-font-display)",
                fontWeight: 700,
                fontSize: 12.5,
                color: "#460b35",
              }}
            >
              VIP 1
            </span>
            <h2 className="kraken-serif-heading" style={{ fontSize: 28, margin: "4px 0 0" }}>
              Horizon
            </h2>
          </div>
        </div>

        {/* Modal Body */}
        <div style={{ padding: "8px 18px 0", textAlign: "center" }}>
          <h1 className="kraken-serif-heading" style={{ fontSize: 28, margin: "0 0 4px" }}>
            Confirmer l’achat
          </h1>
          <p style={{ fontSize: 13.5, fontWeight: 500, color: "#460b35", margin: "0 0 10px", opacity: 0.9 }}>
            Paiement avec le solde du compte
          </p>

          <div
            className="kraken-nacre-pill"
            style={{
              display: "inline-block",
              padding: "4px 16px",
              borderRadius: 999,
              fontFamily: "var(--k-font-serif)",
              fontStyle: "italic",
              fontSize: 13.5,
              fontWeight: 600,
              color: "#460b35",
              marginBottom: 14,
            }}
          >
            Simulation • Revenus non garantis
          </div>

          {/* Daily & Total Income Ribbon */}
          <div
            className="kraken-nacre-pill"
            style={{
              borderRadius: 28,
              padding: "11px 14px",
              display: "grid",
              gridTemplateColumns: "1fr auto 1fr",
              alignItems: "center",
              gap: 10,
              textAlign: "left",
              marginBottom: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <KrakenSun size={22} color="#460b35" />
              <span style={{ width: 1, height: 28, background: "rgba(70,11,53,0.22)" }} />
              <div>
                <div style={{ fontSize: 10.5, opacity: 0.85 }}>Revenu quotidien</div>
                <div className="kraken-serif-heading" style={{ fontSize: 17 }}>800 FCFA</div>
              </div>
            </div>
            <span style={{ width: 1, height: 30, background: "rgba(70,11,53,0.24)" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <KrakenTrend size={22} color="#460b35" />
              <div>
                <div style={{ fontSize: 10.5, opacity: 0.85 }}>Revenu total</div>
                <div className="kraken-serif-heading" style={{ fontSize: 17 }}>72 000 FCFA</div>
              </div>
            </div>
          </div>

          {/* Validité pill with 3D crystal calendar */}
          <div
            className="kraken-nacre-pill"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "6px 26px 6px 14px",
              borderRadius: 999,
              marginBottom: 12,
              textAlign: "left",
            }}
          >
            <img
              src="/__mockup/images/kraken/icon-3d-calendar.png"
              alt=""
              style={{ width: 42, height: 42, objectFit: "contain", mixBlendMode: "multiply" }}
            />
            <span style={{ width: 1, height: 26, background: "rgba(70,11,53,0.22)" }} />
            <div>
              <div style={{ fontSize: 10.5, opacity: 0.85 }}>Validité</div>
              <div className="kraken-serif-heading" style={{ fontSize: 17.5 }}>90 jours</div>
            </div>
          </div>

          {/* Montant à débiter pill with 3D crystal wallet */}
          <div
            className="kraken-nacre-pill"
            style={{
              borderRadius: 34,
              padding: "8px 20px 8px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              marginBottom: 12,
              textAlign: "left",
            }}
          >
            <img
              src="/__mockup/images/kraken/icon-3d-wallet.png"
              alt=""
              style={{ width: 64, height: 56, objectFit: "contain", mixBlendMode: "multiply" }}
            />
            <span style={{ width: 1, height: 40, background: "rgba(70,11,53,0.22)" }} />
            <div>
              <div style={{ fontSize: 12, fontWeight: 500, opacity: 0.88 }}>Montant à débiter</div>
              <div className="kraken-serif-heading" style={{ fontSize: 27 }}>3 000 FCFA</div>
            </div>
          </div>

          <p style={{ fontSize: 12, color: "#460b35", margin: "0 0 14px", opacity: 0.92 }}>
            Le montant sera débité du solde de votre compte.
          </p>

          <KrakenAmethystButton variant="blob" height={54}>
            <span style={{ fontSize: 19 }}>Confirmer</span>
            <KrakenCheck size={20} color="#ffffff" />
          </KrakenAmethystButton>

          <button
            type="button"
            className="kraken-btn-interactive"
            style={{
              marginTop: 12,
              fontFamily: "var(--k-font-display)",
              fontSize: 15,
              fontWeight: 600,
              color: "#460b35",
              borderBottom: "1.4px solid #460b35",
              paddingBottom: 1,
            }}
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

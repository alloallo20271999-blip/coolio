import React from "react";
import "./_group.css";
import {
  KrakenArrowRight,
  KrakenCoins,
  KrakenDroneGlyph,
  KrakenFilter,
} from "./_shared/icons";
import {
  KrakenAmethystButton,
  KrakenBottomNav,
  KrakenTopHeader,
} from "./_shared/geometry";

export function MesProduitsVide() {
  return (
    <div className="kraken-screen" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showCornerOctopus />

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

        {/* Interlocked Summary Pills: 0 drone actif + 0 FCFA */}
        <div style={{ padding: "2px 12px 6px", display: "grid", gridTemplateColumns: "1fr 1.08fr", gap: 6 }}>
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
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "#460b35" }}>0 drone actif</span>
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
                0 FCFA
              </div>
            </div>
          </div>
        </div>

        {/* Centerpiece Crystal Drone over Open Nacre Shell & Pearl */}
        <div style={{ position: "relative", width: "100%", marginTop: 2 }}>
          <img
            src="/__mockup/images/kraken/empty-shell-drone.png"
            alt="Drone cristallin au-dessus d’un coquillage nacré ouvert"
            className="kraken-anim-drone"
            style={{
              width: "100%",
              height: 300,
              objectFit: "cover",
              display: "block",
              maskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
            }}
          />
        </div>

        {/* Empty State Copy & CTA */}
        <div style={{ textAlign: "center", padding: "6px 26px 0" }}>
          <h2 className="kraken-serif-heading" style={{ fontSize: 27, margin: "0 0 8px" }}>
            Aucun drone actif
          </h2>
          <p style={{ fontSize: 14, lineHeight: 1.4, color: "#460b35", margin: "0 0 18px", fontWeight: 500 }}>
            Vos drones et le suivi de vos revenus apparaîtront ici toutes les 24 heures.
          </p>
          <div style={{ padding: "0 20px" }}>
            <KrakenAmethystButton variant="pill" height={46}>
              <span style={{ fontSize: 16.5 }}>Voir le catalogue</span>
              <KrakenArrowRight size={17} color="#ffffff" className="kraken-arrow-shift" />
            </KrakenAmethystButton>
          </div>
        </div>
      </div>

      <KrakenBottomNav active="mes-produits" variant="orb" />
    </div>
  );
}

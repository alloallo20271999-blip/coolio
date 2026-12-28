import React, { useState } from "react";
import "./_group.css";
import {
  KrakenArrowBack,
  KrakenBars,
  KrakenCoins,
  KrakenGift,
  KrakenWalletDown,
  KrakenWithdraw,
} from "./_shared/icons";
import {
  KrakenBottomCorals,
  KrakenCircleButton,
  KrakenDemoBadge,
  KrakenPearl,
  KrakenTopHeader,
} from "./_shared/geometry";

const INCOME_ITEMS = [
  { id: 1, title: "Revenu quotidien\ndu produit", date: "20/12/2026 à 21:56:46", amount: "+800 FCFA", kind: "coins" as const },
  { id: 2, title: "Revenu quotidien\ndu produit", date: "19/12/2026 à 21:56:31", amount: "+800 FCFA", kind: "coins" as const },
  { id: 3, title: "Dépôt approuvé", date: "18/12/2026 à 07:40:22", amount: "+3 000 FCFA", kind: "wallet" as const },
  { id: 4, title: "Bonus de bienvenue", date: "18/12/2026 à 07:08:59", amount: "+1 700 FCFA", kind: "gift" as const },
];

export function DetailsSolde() {
  const [tab, setTab] = useState<"revenus" | "retraits">("revenus");

  return (
    <div className="kraken-screen" style={{ paddingBottom: 56 }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showCornerOctopus />

        {/* Back | Détails du solde */}
        <div style={{ padding: "0 16px 8px", display: "flex", alignItems: "center", gap: 10 }}>
          <KrakenCircleButton size={34} ariaLabel="Retour">
            <KrakenArrowBack size={16} />
          </KrakenCircleButton>
          <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.28)" }} />
          <h1 className="kraken-serif-heading" style={{ fontSize: 27, margin: 0 }}>
            Détails du solde
          </h1>
        </div>

        {/* Hero Balance Card with Drone & Stacked Octopus Coins */}
        <section style={{ margin: "0 12px 14px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "36px 40px 38px 34px",
              height: 170,
              padding: "18px 16px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-coins.png"
              alt="Drone KRAKEN et pièces cristallines"
              className="kraken-anim-drone"
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                width: "56%",
                height: "100%",
                objectFit: "cover",
                pointerEvents: "none",
                maskImage: "linear-gradient(to right, transparent 0%, black 22%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 22%)",
              }}
            />

            <div style={{ position: "relative", zIndex: 3, maxWidth: "56%" }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: "#460b35", opacity: 0.92 }}>
                Solde disponible
              </div>
              <div className="kraken-serif-heading" style={{ fontSize: 29, margin: "4px 0 12px" }}>
                3 300 FCFA
              </div>
              <KrakenDemoBadge />
            </div>
          </div>
        </section>

        {/* Interlocked Revenus / Retraits Tabs joined by central pearl */}
        <section style={{ position: "relative", margin: "0 14px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          <button
            type="button"
            onClick={() => setTab("revenus")}
            className="kraken-btn-interactive"
            style={{
              height: 46,
              borderRadius: "28px 34px 26px 32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 9,
              fontFamily: "var(--k-font-display)",
              fontWeight: 700,
              fontSize: 17,
              background:
                tab === "revenus"
                  ? "linear-gradient(135deg, #4b0766 0%, #861dc0 100%)"
                  : "rgba(255,255,255,0.72)",
              color: tab === "revenus" ? "#ffffff" : "#460b35",
              border: "1.6px solid rgba(255,255,255,0.92)",
              boxShadow: tab === "revenus" ? "0 6px 18px rgba(75,7,102,0.34)" : "0 4px 12px rgba(88,28,135,0.1)",
            }}
          >
            <KrakenBars size={18} color={tab === "revenus" ? "#ffffff" : "#460b35"} />
            <span>Revenus</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("retraits")}
            className="kraken-btn-interactive"
            style={{
              height: 46,
              borderRadius: "34px 28px 32px 26px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 9,
              fontFamily: "var(--k-font-display)",
              fontWeight: 700,
              fontSize: 17,
              background:
                tab === "retraits"
                  ? "linear-gradient(135deg, #4b0766 0%, #861dc0 100%)"
                  : "rgba(255,255,255,0.72)",
              color: tab === "retraits" ? "#ffffff" : "#460b35",
              border: "1.6px solid rgba(255,255,255,0.92)",
              boxShadow: tab === "retraits" ? "0 6px 18px rgba(75,7,102,0.34)" : "0 4px 12px rgba(88,28,135,0.1)",
            }}
          >
            <KrakenWithdraw size={18} color={tab === "retraits" ? "#ffffff" : "#460b35"} />
            <span>Retraits</span>
          </button>

          <div style={{ position: "absolute", bottom: -4, left: "50%", transform: "translateX(-50%)", zIndex: 5 }}>
            <KrakenPearl size={20} />
          </div>
        </section>

        {/* Historique des revenus Timeline */}
        <section style={{ padding: "0 14px" }}>
          <h2 className="kraken-serif-heading" style={{ fontSize: 22, margin: "0 0 12px 4px" }}>
            {tab === "revenus" ? "Historique des revenus" : "Historique des retraits"}
          </h2>

          <div style={{ position: "relative", paddingLeft: 22 }}>
            {/* Vertical violet pearl thread */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 8,
                top: 24,
                bottom: 24,
                width: 1.5,
                background: "linear-gradient(180deg, #8b22c9, #b25de8, #9d4edd)",
              }}
            />

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {INCOME_ITEMS.map((item) => (
                <div key={item.id} style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <div style={{ position: "absolute", left: -22, zIndex: 4 }}>
                    <KrakenPearl size={17} />
                  </div>

                  <div
                    className="kraken-nacre-card"
                    style={{
                      width: "100%",
                      borderRadius: "28px 34px 28px 34px",
                      padding: "11px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <div style={{ flexShrink: 0, color: "#460b35" }}>
                      {item.kind === "coins" && <KrakenCoins size={22} />}
                      {item.kind === "wallet" && <KrakenWalletDown size={22} />}
                      {item.kind === "gift" && <KrakenGift size={22} />}
                    </div>
                    <span style={{ width: 1, height: 32, background: "rgba(70,11,53,0.22)", flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontFamily: "var(--k-font-display)",
                          fontWeight: 700,
                          fontSize: 13.5,
                          lineHeight: 1.18,
                          color: "#460b35",
                          whiteSpace: "pre-line",
                        }}
                      >
                        {item.title}
                      </div>
                      <div style={{ fontSize: 10.5, color: "#460b35", opacity: 0.78, marginTop: 2 }}>
                        {item.date}
                      </div>
                    </div>
                    <div
                      className="kraken-serif-heading"
                      style={{ fontSize: 17, whiteSpace: "nowrap", flexShrink: 0 }}
                    >
                      {item.amount}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fin de l'historique */}
          <div style={{ textAlign: "center", marginTop: 14 }}>
            <div style={{ marginBottom: 4 }}>
              <KrakenPearl size={11} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 20px" }}>
              <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.28)" }} />
              <span style={{ fontFamily: "var(--k-font-serif)", fontStyle: "italic", fontSize: 13.5, fontWeight: 600, color: "#460b35" }}>
                Fin de l’historique
              </span>
              <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.28)" }} />
            </div>
          </div>
        </section>
      </div>

      <KrakenBottomCorals />
    </div>
  );
}

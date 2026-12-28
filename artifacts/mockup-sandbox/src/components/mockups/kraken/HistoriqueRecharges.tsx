import React, { useState } from "react";
import "./_group.css";
import {
  KrakenArrowBack,
  KrakenCalendar,
  KrakenCheck,
  KrakenChevronDown,
  KrakenClock,
  KrakenCopy,
  KrakenFailure,
  KrakenFilter,
  KrakenSearch,
  KrakenWallet,
} from "./_shared/icons";
import {
  KrakenAmethystButton,
  KrakenBottomCorals,
  KrakenCircleButton,
  KrakenDemoBadge,
  KrakenPearl,
  KrakenTopHeader,
} from "./_shared/geometry";

const RECHARGES = [
  { date: "20/12/2026", operator: "Togocel Money", ref: "TXN901225298", time: "12:25:23", amount: "3 000 FCFA" },
  { date: "18/12/2026", operator: "Togocel Money", ref: "TXN063009079", time: "10:49:25", amount: "3 000 FCFA" },
];

export function HistoriqueRecharges() {
  const [query, setQuery] = useState("");
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  const filtered = RECHARGES.filter(
    (r) =>
      !query.trim() ||
      r.ref.toLowerCase().includes(query.toLowerCase()) ||
      r.operator.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="kraken-screen" style={{ paddingBottom: 56 }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showCornerOctopus />

        {/* Back | Two-line Title + Démo */}
        <div style={{ padding: "0 16px 8px", display: "flex", alignItems: "center", gap: 10 }}>
          <KrakenCircleButton size={34} ariaLabel="Retour">
            <KrakenArrowBack size={16} />
          </KrakenCircleButton>
          <span style={{ width: 1, height: 42, background: "rgba(70,11,53,0.28)" }} />
          <div>
            <h1 className="kraken-serif-heading" style={{ fontSize: 24, margin: 0, lineHeight: 1.06 }}>
              Historique des
              <br />
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <span>recharges</span>
                <KrakenDemoBadge />
              </span>
            </h1>
          </div>
        </div>

        {/* Hero Ocean Smartphone + Coins + Drone Card */}
        <section style={{ margin: "2px 12px 12px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "34px 38px 34px 38px",
              height: 162,
              overflow: "hidden",
              padding: 0,
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-smartphone.png"
              alt="Smartphone cristallin, pièces et drone KRAKEN"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>
        </section>

        {/* Search + Circular Amethyst Filter */}
        <div style={{ padding: "0 12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
          <div
            className="kraken-nacre-pill kraken-input-wrap"
            style={{
              flex: 1,
              height: 44,
              borderRadius: 999,
              display: "flex",
              alignItems: "center",
              padding: "0 14px",
              gap: 10,
            }}
          >
            <KrakenSearch size={18} color="#460b35" />
            <span style={{ width: 1, height: 18, background: "rgba(70,11,53,0.28)" }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une référence"
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                background: "transparent",
                color: "#460b35",
                fontFamily: "var(--k-font-display)",
                fontWeight: 600,
                fontSize: 13.5,
              }}
            />
          </div>

          <button
            type="button"
            aria-label="Filtrer"
            className="kraken-btn-interactive"
            style={{
              width: 44,
              height: 44,
              borderRadius: "9999px",
              background: "radial-gradient(circle at 34% 28%, #c66aff 0%, #7d14b8 55%, #460564 100%)",
              border: "1.8px solid rgba(255,255,255,0.92)",
              boxShadow: "0 6px 16px rgba(75, 7, 102, 0.34)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <KrakenFilter size={19} color="#ffffff" />
          </button>
        </div>

        {/* Vertical Pearl Timeline grouped by date */}
        <section style={{ padding: "0 12px" }}>
          <div style={{ position: "relative", paddingLeft: 20 }}>
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 8,
                top: 16,
                bottom: 20,
                width: 1.5,
                background: "linear-gradient(180deg, #8b22c9, #b25de8)",
              }}
            />

            {filtered.map((item) => (
              <div key={item.ref} style={{ marginBottom: 14 }}>
                {/* Date pill */}
                <div style={{ position: "relative", display: "flex", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ position: "absolute", left: -20, zIndex: 4 }}>
                    <KrakenPearl size={16} />
                  </div>
                  <span
                    className="kraken-nacre-pill"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 7,
                      padding: "4px 14px",
                      borderRadius: 999,
                      fontFamily: "var(--k-font-display)",
                      fontWeight: 700,
                      fontSize: 13.5,
                      color: "#460b35",
                    }}
                  >
                    <KrakenCalendar size={15} color="#460b35" />
                    <span>{item.date}</span>
                  </span>
                </div>

                {/* Transaction Card */}
                <div
                  className="kraken-nacre-card"
                  style={{
                    borderRadius: "28px 34px 28px 34px",
                    padding: "12px 14px",
                    display: "grid",
                    gridTemplateColumns: "1fr auto 112px",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <KrakenWallet size={17} color="#460b35" />
                      <span style={{ width: 1, height: 15, background: "rgba(70,11,53,0.22)" }} />
                      <span style={{ fontFamily: "var(--k-font-display)", fontWeight: 700, fontSize: 13.5 }}>
                        {item.operator}
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setCopiedRef(item.ref);
                          setTimeout(() => setCopiedRef(null), 1400);
                        }}
                        aria-label={`Copier ${item.ref}`}
                        className="kraken-btn-interactive"
                        style={{ color: "#460b35", display: "inline-flex" }}
                      >
                        {copiedRef === item.ref ? <KrakenCheck size={16} color="#72009d" /> : <KrakenCopy size={16} />}
                      </button>
                      <span style={{ width: 1, height: 15, background: "rgba(70,11,53,0.22)" }} />
                      <span style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: "0.02em" }}>{item.ref}</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <KrakenClock size={17} color="#460b35" />
                      <span style={{ width: 1, height: 15, background: "rgba(70,11,53,0.22)" }} />
                      <span style={{ fontSize: 12.5, fontWeight: 500 }}>{item.time}</span>
                    </div>
                  </div>

                  <span style={{ width: 1, height: 64, background: "rgba(70,11,53,0.2)" }} />

                  {/* Right side: Amount + Ruby Red Échec Pill */}
                  <div style={{ textAlign: "center" }}>
                    <div className="kraken-serif-heading" style={{ fontSize: 16.5, marginBottom: 8 }}>
                      {item.amount}
                    </div>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        padding: "5px 14px",
                        borderRadius: 999,
                        background:
                          "radial-gradient(ellipse at 50% 18%, #ff5c8a 0%, #c9184a 52%, #7a092b 100%)",
                        border: "1.4px solid rgba(255,220,234,0.92)",
                        boxShadow: "0 4px 12px rgba(154, 15, 58, 0.38), inset 0 1px 3px rgba(255,255,255,0.5)",
                        color: "#ffffff",
                        fontSize: 12.5,
                        fontWeight: 700,
                      }}
                    >
                      <KrakenFailure size={15} color="#ffffff" />
                      <span>Échec</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Voir plus CTA */}
          <div style={{ margin: "12px 66px 0" }}>
            <KrakenAmethystButton variant="pill" height={42}>
              <span style={{ fontSize: 16 }}>Voir plus</span>
              <span style={{ width: 1, height: 16, background: "rgba(255,255,255,0.45)" }} />
              <KrakenChevronDown size={17} color="#ffffff" />
            </KrakenAmethystButton>
          </div>
        </section>
      </div>

      <KrakenBottomCorals />
    </div>
  );
}

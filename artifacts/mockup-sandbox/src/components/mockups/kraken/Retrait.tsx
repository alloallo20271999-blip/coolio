import React, { useState } from "react";
import "./_group.css";
import {
  KrakenArrowBack,
  KrakenArrowRight,
  KrakenCalendar,
  KrakenChevronDown,
  KrakenCoins,
  KrakenHistoryClock,
  KrakenOrangeBadge,
} from "./_shared/icons";
import {
  KrakenAmethystButton,
  KrakenBottomCorals,
  KrakenCircleButton,
  KrakenPearl,
  KrakenTopHeader,
  KrakenWingedField,
} from "./_shared/geometry";

export function Retrait() {
  const [amount, setAmount] = useState("");
  const numeric = Number(amount.replace(/\D/g, "")) || 0;
  const net = Math.max(0, Math.round(numeric * 0.86));
  const netLabel = net.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";

  return (
    <div className="kraken-screen kraken-screen--ocean-top" style={{ paddingBottom: 22 }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showDemo showCornerOctopus />

        {/* Sub-header: Back — Retrait — Historique */}
        <div style={{ position: "relative", zIndex: 12, padding: "2px 14px 4px", display: "flex", alignItems: "center", gap: 8 }}>
          <KrakenCircleButton size={34} ariaLabel="Retour">
            <KrakenArrowBack size={16} />
          </KrakenCircleButton>
          <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.28)" }} />
          <h1 className="kraken-serif-heading" style={{ fontSize: 28, margin: 0 }}>
            Retrait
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
            height: 138,
            margin: "0 0 6px",
            padding: "14px 16px",
            overflow: "hidden",
          }}
        >
          <img
            src="/__mockup/images/kraken/hero-retrait-art.png"
            alt="Drone KRAKEN et portefeuille"
            className="kraken-anim-drone"
            style={{
              position: "absolute",
              right: 0,
              top: -8,
              height: 152,
              width: "auto",
              objectFit: "contain",
              pointerEvents: "none",
              maskImage: "radial-gradient(ellipse 92% 92% at 62% 50%, black 60%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 92% 92% at 62% 50%, black 60%, transparent 100%)",
            }}
          />
          <div style={{ position: "relative", zIndex: 3, maxWidth: "56%", paddingTop: 6 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "rgba(255,255,255,0.92)", textShadow: "0 1px 6px rgba(4,19,57,0.5)" }}>
              Solde disponible
            </div>
            <div
              style={{
                fontFamily: "var(--k-font-display)",
                fontWeight: 700,
                fontSize: 27,
                color: "#ffffff",
                marginTop: 2,
                textShadow: "0 2px 12px rgba(4, 19, 57, 0.55)",
              }}
            >
              3 400 FCFA
            </div>
            <div
              style={{
                marginTop: 8,
                width: 132,
                height: 2,
                background: "linear-gradient(90deg, rgba(255,255,255,0.85), rgba(220,197,255,0.1))",
                borderRadius: 99,
              }}
            />
          </div>
        </section>

        <div style={{ padding: "0 14px" }}>
          <label
            style={{
              display: "block",
              fontFamily: "var(--k-font-display)",
              fontWeight: 700,
              fontSize: 15.5,
              color: "#460b35",
              marginBottom: 5,
            }}
          >
            Montant du retrait
          </label>

          <KrakenWingedField height={48}>
            <KrakenCoins size={20} color="#460b35" />
            <input
              type="text"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Saisissez le montant"
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: 13.5,
                color: "#460b35",
              }}
            />
            <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.28)" }} />
            <span className="kraken-serif-heading" style={{ fontSize: 16 }}>FCFA</span>
          </KrakenWingedField>

          {/* Monumental 3-Part Sculpture: Left Wing (Minimum) | Center Amethyst Orb (Montant net) | Right Wing (Frais) */}
          <div
            style={{
              position: "relative",
              height: 112,
              margin: "8px -4px 8px",
              display: "grid",
              gridTemplateColumns: "1fr 112px 1fr",
              alignItems: "center",
            }}
          >
            {/* Left & Right Symmetrical Nacre Wings SVG */}
            <svg
              viewBox="0 0 370 112"
              preserveAspectRatio="none"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="retWing" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.88)" />
                  <stop offset="100%" stopColor="rgba(222,203,254,0.75)" />
                </linearGradient>
              </defs>
              {/* Left wing */}
              <path
                d="M 4 50 C 18 18, 66 10, 140 20 L 140 86 C 98 84, 72 94, 58 104 C 44 88, 18 68, 4 50 Z"
                fill="url(#retWing)"
                stroke="rgba(255,255,255,0.96)"
                strokeWidth="1.8"
              />
              {/* Right wing */}
              <path
                d="M 366 50 C 352 18, 304 10, 230 20 L 230 86 C 272 84, 298 94, 312 104 C 326 88, 352 68, 366 50 Z"
                fill="url(#retWing)"
                stroke="rgba(255,255,255,0.96)"
                strokeWidth="1.8"
              />
            </svg>

            <div style={{ position: "relative", zIndex: 2, textAlign: "center", paddingRight: 8, paddingBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#460b35", opacity: 0.9 }}>Minimum</div>
              <div className="kraken-serif-heading" style={{ fontSize: 14.5, marginTop: 2 }}>1 500 FCFA</div>
              <div style={{ position: "absolute", bottom: -4, left: "54%", transform: "translateX(-50%)" }}>
                <KrakenPearl size={11} />
              </div>
            </div>

            {/* Center Amethyst Sphere */}
            <div style={{ position: "relative", zIndex: 4, display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  width: 102,
                  height: 102,
                  borderRadius: "9999px",
                  background:
                    "radial-gradient(circle at 36% 24%, #d37aff 0%, #8614c4 45%, #470562 88%, #340249 100%)",
                  border: "2.2px solid rgba(255,255,255,0.94)",
                  boxShadow: "0 8px 22px rgba(72, 6, 102, 0.42), 0 0 18px rgba(190, 96, 255, 0.55)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.95 }}>Montant net</div>
                <div style={{ fontFamily: "var(--k-font-display)", fontWeight: 700, fontSize: 21, marginTop: 2 }}>
                  {netLabel}
                </div>
              </div>
              <div style={{ position: "absolute", bottom: -5, left: "50%", transform: "translateX(-50%)", zIndex: 5 }}>
                <KrakenPearl size={15} />
              </div>
            </div>

            <div style={{ position: "relative", zIndex: 2, textAlign: "center", paddingLeft: 8, paddingBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#460b35", opacity: 0.9 }}>Frais</div>
              <div className="kraken-serif-heading" style={{ fontSize: 16.5, marginTop: 2 }}>14 %</div>
              <div style={{ position: "absolute", bottom: -4, left: "46%", transform: "translateX(-50%)" }}>
                <KrakenPearl size={11} />
              </div>
            </div>
          </div>

          {/* Compte de retrait */}
          <div className="kraken-serif-heading" style={{ fontSize: 15.5, marginBottom: 5 }}>
            Compte de retrait
          </div>
          <KrakenWingedField height={44} style={{ marginBottom: 8 }}>
            <KrakenOrangeBadge size={22} />
            <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600, color: "#460b35" }}>
              ORANGE · +22855258552
            </span>
            <KrakenChevronDown size={17} color="#460b35" />
          </KrakenWingedField>

          {/* Daily quota note */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "2px 10px 8px" }}>
            <KrakenCalendar size={20} color="#460b35" />
            <span style={{ width: 1, height: 24, background: "rgba(70,11,53,0.26)" }} />
            <div style={{ fontSize: 11, lineHeight: 1.3, color: "#460b35", fontWeight: 500 }}>
              3 demandes sur 3 disponibles aujourd’hui
              <br />
              Renouvellement à minuit, heure du Maroc.
            </div>
          </div>

          {/* Manta CTA */}
          <KrakenAmethystButton variant="manta" height={48} style={{ marginBottom: 10 }}>
            <span style={{ fontSize: 17 }}>Confirmer le retrait</span>
            <KrakenArrowRight size={18} color="#ffffff" className="kraken-arrow-shift" />
          </KrakenAmethystButton>

          {/* Conditions de retrait (4 linked numbered pearls) */}
          <div className="kraken-nacre-card" style={{ borderRadius: "28px 28px 34px 34px", padding: "10px 14px 12px", position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.22)" }} />
              <span className="kraken-serif-heading" style={{ fontSize: 15 }}>Conditions de retrait</span>
              <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.22)" }} />
            </div>

            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 26,
                top: 46,
                bottom: 24,
                width: 1.5,
                background: "rgba(168,43,237,0.28)",
              }}
            />

            {[
              "Minimum de retrait : 1 500 FCFA.",
              "Frais : 14 % du montant demandé.",
              "De 09 h à 18 h, jusqu’à 3 demandes par jour.",
              "Produit VIP actif et solde suffisant requis. Le montant net est affiché avant l’envoi.",
            ].map((txt, idx) => (
              <div
                key={idx}
                style={{
                  position: "relative",
                  zIndex: 2,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "5px 0",
                  borderBottom: idx < 3 ? "1px solid rgba(70,11,53,0.1)" : "none",
                }}
              >
                <KrakenPearl size={24} label={idx + 1} />
                <span style={{ fontSize: 11, lineHeight: 1.3, color: "#460b35", fontWeight: 500 }}>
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

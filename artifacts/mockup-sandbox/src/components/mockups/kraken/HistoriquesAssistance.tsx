import React, { useState } from "react";
import "./_group.css";
import {
  KrakenArrowBack,
  KrakenArrowRight,
  KrakenChevronDown,
  KrakenChevronRight,
  KrakenDeposit,
  KrakenDocument,
  KrakenInfo,
  KrakenLogout,
  KrakenWithdraw,
} from "./_shared/icons";
import {
  KrakenBottomNav,
  KrakenCircleButton,
  KrakenPearl,
  KrakenTopHeader,
} from "./_shared/geometry";

export function HistoriquesAssistance() {
  const [giftOpen, setGiftOpen] = useState(false);

  return (
    <div className="kraken-screen" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showCornerOctopus />

        {/* Back | Historiques et assistance */}
        <div style={{ padding: "0 14px 10px", display: "flex", alignItems: "center", gap: 10 }}>
          <KrakenCircleButton size={34} ariaLabel="Retour">
            <KrakenArrowBack size={16} />
          </KrakenCircleButton>
          <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.28)" }} />
          <h1 className="kraken-serif-heading" style={{ fontSize: 22.5, margin: 0 }}>
            Historiques et assistance
          </h1>
        </div>

        {/* Two Infinity-Interlocked Liquid Glass Bubbles: Historique des dépôts & Historique des retraits */}
        <section style={{ margin: "0 10px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}>
          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-card"
            style={{
              height: 132,
              borderRadius: "50% 44% 44% 50% / 50% 50% 50% 50%",
              marginRight: -8,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "10px 14px",
              textAlign: "center",
            }}
          >
            <span
              className="kraken-nacre-pill"
              style={{
                width: 48,
                height: 48,
                borderRadius: "9999px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 14px rgba(108, 26, 156, 0.2), inset 0 2px 5px rgba(255,255,255,0.95)",
              }}
            >
              <KrakenDeposit size={22} color="#460b35" />
            </span>
            <span className="kraken-serif-heading" style={{ fontSize: 15.5, lineHeight: 1.15 }}>
              Historique
              <br />
              des dépôts
            </span>
          </button>

          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-card"
            style={{
              height: 132,
              borderRadius: "44% 50% 50% 44% / 50% 50% 50% 50%",
              marginLeft: -8,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "10px 14px",
              textAlign: "center",
            }}
          >
            <span
              className="kraken-nacre-pill"
              style={{
                width: 48,
                height: 48,
                borderRadius: "9999px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 14px rgba(108, 26, 156, 0.2), inset 0 2px 5px rgba(255,255,255,0.95)",
              }}
            >
              <KrakenWithdraw size={22} color="#460b35" />
            </span>
            <span className="kraken-serif-heading" style={{ fontSize: 15.5, lineHeight: 1.15 }}>
              Historique
              <br />
              des retraits
            </span>
          </button>
        </section>

        {/* Service client Ocean Banner with Headset Drone */}
        <section style={{ margin: "0 12px 14px" }}>
          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-card"
            style={{
              width: "100%",
              height: 126,
              borderRadius: "36px 28px 36px 28px",
              overflow: "hidden",
              position: "relative",
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              background: "linear-gradient(112deg, #3c2280 0%, #1d3584 48%, #0c2463 100%)",
              textAlign: "left",
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-headset.png"
              alt="Drone service client"
              className="kraken-anim-drone"
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                width: "66%",
                height: "100%",
                objectFit: "cover",
                pointerEvents: "none",
                maskImage: "linear-gradient(to right, transparent 0%, black 22%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 22%)",
              }}
            />
            <div style={{ position: "relative", zIndex: 3, color: "#ffffff" }}>
              <div style={{ fontFamily: "var(--k-font-display)", fontWeight: 700, fontSize: 22, lineHeight: 1.12 }}>
                Service
                <br />
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  client
                  <KrakenArrowRight size={18} color="#ffffff" className="kraken-arrow-shift" />
                </span>
              </div>
            </div>
          </button>
        </section>

        {/* Sculpted Shell Card: À propos de nous & Règlement with bottom pearl */}
        <section style={{ position: "relative", margin: "0 12px 18px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "42px 42px 44px 44px",
              padding: "8px 20px 14px",
            }}
          >
            <button
              type="button"
              className="kraken-btn-interactive"
              style={{
                width: "100%",
                height: 44,
                display: "flex",
                alignItems: "center",
                gap: 12,
                color: "#460b35",
                borderBottom: "1px solid rgba(70,11,53,0.14)",
              }}
            >
              <KrakenInfo size={21} color="#460b35" />
              <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.22)" }} />
              <span className="kraken-serif-heading" style={{ flex: 1, textAlign: "left", fontSize: 16 }}>
                À propos de nous
              </span>
              <KrakenChevronRight size={16} color="#460b35" />
            </button>

            <button
              type="button"
              className="kraken-btn-interactive"
              style={{
                width: "100%",
                height: 44,
                display: "flex",
                alignItems: "center",
                gap: 12,
                color: "#460b35",
              }}
            >
              <KrakenDocument size={21} color="#460b35" />
              <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.22)" }} />
              <span className="kraken-serif-heading" style={{ flex: 1, textAlign: "left", fontSize: 16 }}>
                Règlement
              </span>
              <KrakenChevronRight size={16} color="#460b35" />
            </button>
          </div>

          <div style={{ position: "absolute", bottom: -8, left: "50%", transform: "translateX(-50%)", zIndex: 5 }}>
            <KrakenPearl size={20} />
          </div>
        </section>

        {/* Échanger un cadeau with protruding 3D Amethyst Gift Box */}
        <section style={{ position: "relative", margin: "0 12px 14px", paddingTop: 10 }}>
          <img
            src="/__mockup/images/kraken/icon-3d-giftbox.png"
            alt="Coffret cadeau KRAKEN"
            style={{
              position: "absolute",
              left: 4,
              top: -16,
              width: 104,
              height: 104,
              objectFit: "contain",
              mixBlendMode: "multiply",
              pointerEvents: "none",
              zIndex: 6,
            }}
          />

          <button
            type="button"
            onClick={() => setGiftOpen((v) => !v)}
            className="kraken-btn-interactive kraken-nacre-card"
            style={{
              width: "100%",
              height: 66,
              borderRadius: "34px 40px 34px 36px",
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              padding: "0 20px 0 112px",
              gap: 10,
              color: "#460b35",
            }}
          >
            <span className="kraken-serif-heading" style={{ flex: 1, textAlign: "left", fontSize: 17 }}>
              Échanger un cadeau
            </span>
            <KrakenChevronDown
              size={18}
              color="#460b35"
              className={giftOpen ? "rotate-180 transition-transform" : "transition-transform"}
            />
          </button>
        </section>

        {/* Se déconnecter pill */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 4 }}>
          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-pill"
            style={{
              height: 40,
              padding: "0 26px",
              borderRadius: 999,
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              color: "#460b35",
              fontFamily: "var(--k-font-display)",
              fontWeight: 700,
              fontSize: 15.5,
            }}
          >
            <KrakenLogout size={18} color="#460b35" />
            <span style={{ width: 1, height: 18, background: "rgba(70,11,53,0.25)" }} />
            <span>Se déconnecter</span>
          </button>
        </div>
      </div>

      <KrakenBottomNav active="moi" variant="orb" />
    </div>
  );
}

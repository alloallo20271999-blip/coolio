import React from "react";
import "./_group.css";
import {
  KrakenArrowBack,
  KrakenArrowDiagonal,
  KrakenClock,
  KrakenGroupThree,
  KrakenLock,
  KrakenMegaphone,
  KrakenShieldCheck,
  KrakenTelegram,
} from "./_shared/icons";
import {
  KrakenBottomCorals,
  KrakenCircleButton,
  KrakenPearl,
  KrakenTopHeader,
} from "./_shared/geometry";

export function ServiceClient() {
  return (
    <div className="kraken-screen" style={{ paddingBottom: 34 }}>
      <div className="kraken-caustics" />

      <div style={{ position: "relative", zIndex: 5 }}>
        <KrakenTopHeader showDemo showCornerOctopus />

        {/* Back | Service client */}
        <div style={{ padding: "2px 16px 10px", display: "flex", alignItems: "center", gap: 10 }}>
          <KrakenCircleButton size={34} ariaLabel="Retour">
            <KrakenArrowBack size={16} />
          </KrakenCircleButton>
          <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.28)" }} />
          <h1 className="kraken-serif-heading" style={{ fontSize: 28, margin: 0 }}>
            Service client
          </h1>
        </div>

        {/* Hero Ocean Card with Headset Drone & Integrated Amethyst Contact CTA */}
        <section style={{ margin: "0 12px 16px" }}>
          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "38px 42px 38px 38px",
              padding: "16px 16px 12px",
              position: "relative",
              overflow: "hidden",
              background:
                "linear-gradient(115deg, #273e8f 0%, #1c3a8a 45%, #0d266b 100%)",
            }}
          >
            <img
              src="/__mockup/images/kraken/drone-headset.png"
              alt="Drone KRAKEN service client"
              className="kraken-anim-drone"
              style={{
                position: "absolute",
                right: -6,
                top: -4,
                width: "66%",
                height: "80%",
                objectFit: "cover",
                pointerEvents: "none",
                maskImage: "linear-gradient(to right, transparent 0%, black 22%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 22%)",
              }}
            />

            <div style={{ position: "relative", zIndex: 3, maxWidth: "52%", padding: "6px 0 26px" }}>
              <h2
                style={{
                  fontFamily: "var(--k-font-display)",
                  fontWeight: 700,
                  fontSize: 21,
                  lineHeight: 1.16,
                  color: "#ffffff",
                  margin: "0 0 12px",
                  textShadow: "0 2px 10px rgba(4,19,57,0.5)",
                }}
              >
                Notre équipe
                <br />
                est à votre
                <br />
                écoute.
              </h2>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#ffffff", fontSize: 13.5, fontWeight: 600 }}>
                <KrakenClock size={17} color="#ffffff" />
                <span style={{ width: 1, height: 15, background: "rgba(255,255,255,0.45)" }} />
                <span>09 h – 19 h</span>
              </div>
            </div>

            {/* Integrated Contact Button */}
            <button
              type="button"
              className="kraken-btn-interactive"
              style={{
                position: "relative",
                zIndex: 4,
                width: "100%",
                height: 54,
                borderRadius: 999,
                background: "linear-gradient(135deg, #4b0766 0%, #7d15b4 60%, #9b29d4 100%)",
                border: "1.8px solid rgba(255,255,255,0.88)",
                boxShadow: "0 6px 20px rgba(40, 4, 62, 0.45), inset 0 1px 4px rgba(255,255,255,0.45)",
                display: "flex",
                alignItems: "center",
                padding: "0 18px",
                gap: 12,
                color: "#ffffff",
                textAlign: "left",
              }}
            >
              <KrakenTelegram size={23} color="#ffffff" />
              <span style={{ width: 1, height: 26, background: "rgba(255,255,255,0.4)" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "var(--k-font-display)", fontWeight: 700, fontSize: 15.5 }}>
                  Contacter notre équipe
                </div>
                <div style={{ fontSize: 12, opacity: 0.9 }}>@Markangelt</div>
              </div>
              <KrakenArrowDiagonal size={18} color="#ffffff" className="kraken-arrow-shift" />
            </button>
          </div>
        </section>

        {/* Two Open-Shell Halves: Groupes Telegram & Chaînes Telegram joined by a central pearl */}
        <section style={{ position: "relative", margin: "0 10px 26px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-card"
            style={{
              height: 144,
              borderRadius: "54% 46% 36% 64% / 44% 44% 56% 56%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 10px",
              gap: 4,
              textAlign: "center",
            }}
          >
            <KrakenGroupThree size={30} color="#460b35" />
            <div className="kraken-serif-heading" style={{ fontSize: 18, lineHeight: 1.1 }}>
              Groupes
              <br />
              Telegram
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: "#460b35", display: "inline-flex", alignItems: "center", gap: 3 }}>
              <span>Rejoindre nos groupes</span>
              <KrakenArrowDiagonal size={12} color="#460b35" />
            </div>
          </button>

          <button
            type="button"
            className="kraken-btn-interactive kraken-nacre-card"
            style={{
              height: 144,
              borderRadius: "46% 54% 64% 36% / 44% 44% 56% 56%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 10px",
              gap: 4,
              textAlign: "center",
            }}
          >
            <KrakenMegaphone size={30} color="#460b35" />
            <div className="kraken-serif-heading" style={{ fontSize: 18, lineHeight: 1.1 }}>
              Chaînes
              <br />
              Telegram
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: "#460b35", display: "inline-flex", alignItems: "center", gap: 3 }}>
              <span>Suivre nos annonces</span>
              <KrakenArrowDiagonal size={12} color="#460b35" />
            </div>
          </button>

          {/* Central Junction Pearl */}
          <div style={{ position: "absolute", bottom: -6, left: "50%", transform: "translateX(-50%)", zIndex: 6 }}>
            <KrakenPearl size={30} />
          </div>
        </section>

        {/* Règles de sécurité panel topped by 3D crystal shield */}
        <section style={{ position: "relative", margin: "0 12px" }}>
          <img
            src="/__mockup/images/kraken/icon-3d-shield.png"
            alt="Bouclier de sécurité cristallin"
            style={{
              position: "absolute",
              top: -36,
              left: "50%",
              transform: "translateX(-50%)",
              width: 66,
              height: 66,
              objectFit: "contain",
              mixBlendMode: "multiply",
              zIndex: 6,
            }}
          />

          <div
            className="kraken-nacre-card"
            style={{
              borderRadius: "36px 36px 40px 40px",
              padding: "36px 18px 18px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.24)" }} />
              <h2 className="kraken-serif-heading" style={{ fontSize: 21, margin: 0 }}>
                Règles de sécurité
              </h2>
              <span style={{ flex: 1, height: 1, background: "rgba(70,11,53,0.24)" }} />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 12, borderBottom: "1px solid rgba(70,11,53,0.14)" }}>
              <KrakenShieldCheck size={24} color="#460b35" />
              <span style={{ width: 1, height: 28, background: "rgba(70,11,53,0.24)" }} />
              <span style={{ fontSize: 12.5, lineHeight: 1.35, color: "#460b35", fontWeight: 500 }}>
                Pour toute question, contactez notre service client en ligne.
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 12 }}>
              <KrakenLock size={24} color="#460b35" />
              <span style={{ width: 1, height: 28, background: "rgba(70,11,53,0.24)" }} />
              <span style={{ fontSize: 12.5, lineHeight: 1.35, color: "#460b35", fontWeight: 500 }}>
                Gardez votre mot de passe confidentiel. Notre équipe ne vous le demandera jamais.
              </span>
            </div>
          </div>
        </section>
      </div>

      <KrakenBottomCorals />
    </div>
  );
}

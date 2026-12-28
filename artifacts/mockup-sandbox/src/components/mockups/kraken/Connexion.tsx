import React, { useState } from "react";
import "./_group.css";
import {
  KrakenArrowBack,
  KrakenArrowRight,
  KrakenChevronDown,
  KrakenEye,
  KrakenEyeOff,
  KrakenFlagBenin,
  KrakenHeadset,
  KrakenLightning,
  KrakenLock,
  KrakenShieldCheck,
} from "./_shared/icons";
import { KrakenAmethystButton, KrakenWordmark } from "./_shared/geometry";

export function Connexion() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  return (
    <div
      className="kraken-screen"
      style={{
        minHeight: 824,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background:
          "radial-gradient(ellipse 110% 38% at 65% 20%, rgba(217, 175, 255, 0.72) 0%, transparent 72%), linear-gradient(180deg, #e9d9fc 0%, #dfc7f8 46%, #e7d4fb 78%, #eedffd 100%)",
      }}
    >
      <div className="kraken-caustics" />

      {/* Top crystal octopus wrapping the glass shell */}
      <img
        src="/__mockup/images/kraken/octopus-auth-top.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: "60%",
          height: "auto",
          pointerEvents: "none",
          mixBlendMode: "multiply",
          maskImage: "radial-gradient(ellipse 92% 92% at 68% 36%, black 58%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 92% 92% at 68% 36%, black 58%, transparent 100%)",
          zIndex: 1,
        }}
      />

      {/* Bottom octopus tentacles */}
      <img
        src="/__mockup/images/kraken/octopus-auth-bottom.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 58,
          left: 0,
          width: "100%",
          height: "auto",
          pointerEvents: "none",
          mixBlendMode: "multiply",
          maskImage: "linear-gradient(to top, black 72%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to top, black 72%, transparent 100%)",
          zIndex: 1,
        }}
      />

      {/* Top bar */}
      <div style={{ position: "relative", zIndex: 10, padding: "18px 20px 0" }}>
        <button
          type="button"
          aria-label="Retour"
          className="kraken-btn-interactive"
          style={{ color: "#460b35", marginBottom: 14, display: "inline-flex" }}
        >
          <KrakenArrowBack size={22} strokeWidth={1.7} />
        </button>
        <KrakenWordmark />
      </div>

      {/* Organic sculpted liquid-glass form panel */}
      <main
        style={{
          position: "relative",
          zIndex: 10,
          margin: "42px 18px 18px",
          padding: "56px 24px 44px",
        }}
      >
        {/* Sculpted organic glass envelope SVG */}
        <svg
          viewBox="0 0 354 460"
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="connGlass" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.78)" />
              <stop offset="45%" stopColor="rgba(244,231,255,0.62)" />
              <stop offset="100%" stopColor="rgba(232,213,255,0.72)" />
            </linearGradient>
            <filter id="connShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#5b1b8c" floodOpacity="0.18" />
            </filter>
          </defs>
          <path
            d="M 52 54 C 102 38, 174 4, 240 16 C 304 28, 336 86, 326 154 C 318 206, 352 246, 342 304 C 330 374, 266 446, 176 452 C 92 456, 20 402, 12 326 C 4 252, 34 214, 16 154 C 2 104, 14 68, 52 54 Z"
            fill="url(#connGlass)"
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="2.4"
            filter="url(#connShadow)"
          />
        </svg>

        <div style={{ position: "relative", zIndex: 2 }}>
          <h1
            className="kraken-serif-heading"
            style={{ fontSize: 40, textAlign: "center", margin: "0 0 28px", fontWeight: 600 }}
          >
            Connexion
          </h1>

          {/* Phone input */}
          <div
            className="kraken-nacre-pill kraken-input-wrap"
            style={{
              height: 54,
              borderRadius: "28px 34px 26px 32px",
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <button
              type="button"
              className="kraken-btn-interactive"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#460b35", fontSize: 14, fontWeight: 600 }}
            >
              <KrakenFlagBenin width={22} height={15} />
              <span>+229</span>
              <KrakenChevronDown size={14} />
            </button>
            <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.28)" }} />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Numéro de téléphone"
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                background: "transparent",
                color: "#460b35",
                fontSize: 14,
                fontFamily: "var(--k-font-sans)",
              }}
            />
          </div>

          {/* Password input */}
          <div
            className="kraken-nacre-pill kraken-input-wrap"
            style={{
              height: 54,
              borderRadius: "32px 26px 34px 28px",
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              gap: 10,
              marginBottom: 26,
            }}
          >
            <KrakenLock size={19} color="#460b35" />
            <span style={{ width: 1, height: 22, background: "rgba(70,11,53,0.28)" }} />
            <input
              type={showPwd ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mot de passe"
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                background: "transparent",
                color: "#460b35",
                fontSize: 14,
                fontFamily: "var(--k-font-sans)",
              }}
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              className="kraken-btn-interactive"
              style={{ color: "#460b35", display: "inline-flex" }}
            >
              {showPwd ? <KrakenEyeOff size={19} /> : <KrakenEye size={19} />}
            </button>
          </div>

          {/* Sculpted Amethyst Blob Button */}
          <KrakenAmethystButton variant="blob" height={60}>
            <span style={{ fontSize: 19, paddingLeft: 8 }}>Se connecter</span>
            <KrakenArrowRight size={22} color="#ffffff" strokeWidth={1.6} className="kraken-arrow-shift" />
          </KrakenAmethystButton>

          <div style={{ textAlign: "center", marginTop: 22 }}>
            <div style={{ fontSize: 13, color: "#460b35", opacity: 0.9 }}>Pas encore de compte ?</div>
            <button
              type="button"
              className="kraken-btn-interactive"
              style={{
                marginTop: 4,
                fontSize: 15.5,
                fontWeight: 700,
                color: "#460b35",
                borderBottom: "1.5px solid #460b35",
                paddingBottom: 2,
              }}
            >
              S’inscrire
            </button>
          </div>
        </div>
      </main>

      {/* Footer trust badges */}
      <footer
        style={{
          position: "relative",
          zIndex: 10,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          padding: "8px 14px 20px",
          textAlign: "center",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <KrakenShieldCheck size={24} color="#460b35" strokeWidth={1.65} />
          <span style={{ fontSize: 11.5, fontWeight: 500, color: "#460b35" }}>Compte sécurisé</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <KrakenLightning size={24} color="#460b35" strokeWidth={1.65} />
          <span style={{ fontSize: 11.5, fontWeight: 500, color: "#460b35" }}>Accès rapide</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <KrakenHeadset size={24} color="#460b35" strokeWidth={1.65} />
          <span style={{ fontSize: 11.5, fontWeight: 500, color: "#460b35" }}>Support 24/7</span>
        </div>
      </footer>
    </div>
  );
}

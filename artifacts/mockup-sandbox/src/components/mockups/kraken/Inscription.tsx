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
  KrakenReferralTag,
  KrakenShieldCheck,
} from "./_shared/icons";
import { KrakenAmethystButton, KrakenWordmark } from "./_shared/geometry";

export function Inscription() {
  const [phone, setPhone] = useState("");
  const [pwd, setPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [referral, setReferral] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div
      className="kraken-screen"
      style={{
        minHeight: 844,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background:
          "radial-gradient(ellipse 110% 38% at 65% 20%, rgba(217, 175, 255, 0.72) 0%, transparent 72%), linear-gradient(180deg, #e9d9fc 0%, #dfc7f8 46%, #e7d4fb 78%, #eedffd 100%)",
      }}
    >
      <div className="kraken-caustics" />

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

      <img
        src="/__mockup/images/kraken/octopus-auth-bottom.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 56,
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
      <div style={{ position: "relative", zIndex: 10, padding: "16px 20px 0" }}>
        <button
          type="button"
          aria-label="Retour"
          className="kraken-btn-interactive"
          style={{ color: "#460b35", marginBottom: 12, display: "inline-flex" }}
        >
          <KrakenArrowBack size={22} strokeWidth={1.7} />
        </button>
        <KrakenWordmark />
      </div>

      {/* Sculpted organic liquid-glass registration card */}
      <main
        style={{
          position: "relative",
          zIndex: 10,
          margin: "22px 16px 14px",
          padding: "46px 22px 34px",
        }}
      >
        <svg
          viewBox="0 0 358 555"
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="inscGlass" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.8)" />
              <stop offset="48%" stopColor="rgba(244,231,255,0.62)" />
              <stop offset="100%" stopColor="rgba(232,213,255,0.74)" />
            </linearGradient>
            <filter id="inscShadow" x="-10%" y="-8%" width="120%" height="118%">
              <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#5b1b8c" floodOpacity="0.18" />
            </filter>
          </defs>
          <path
            d="M 52 54 C 102 38, 178 4, 246 16 C 310 28, 340 88, 330 166 C 322 232, 356 286, 344 358 C 330 444, 266 538, 178 544 C 92 548, 20 486, 12 396 C 4 308, 34 252, 16 178 C 2 118, 14 70, 52 54 Z"
            fill="url(#inscGlass)"
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="2.4"
            filter="url(#inscShadow)"
          />
        </svg>

        <div style={{ position: "relative", zIndex: 2 }}>
          <h1
            className="kraken-serif-heading"
            style={{ fontSize: 33, textAlign: "center", margin: "0 0 6px", fontWeight: 700 }}
          >
            Créer un compte
          </h1>
          <p
            style={{
              fontFamily: "var(--k-font-serif)",
              fontSize: 15.5,
              fontWeight: 600,
              color: "#460b35",
              textAlign: "center",
              margin: "0 0 20px",
              opacity: 0.92,
            }}
          >
            Découvrez nos drones sous-marins
          </p>

          {/* Phone */}
          <div
            className="kraken-nacre-pill kraken-input-wrap"
            style={{
              height: 48,
              borderRadius: "24px 30px 24px 28px",
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              gap: 9,
              marginBottom: 11,
            }}
          >
            <button
              type="button"
              className="kraken-btn-interactive"
              style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#460b35", fontSize: 13.5, fontWeight: 600 }}
            >
              <KrakenFlagBenin width={21} height={14} />
              <span>+229</span>
              <KrakenChevronDown size={13} />
            </button>
            <span style={{ width: 1, height: 20, background: "rgba(70,11,53,0.28)" }} />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Numéro de téléphone"
              style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", color: "#460b35", fontSize: 13.5 }}
            />
          </div>

          {/* Password */}
          <div
            className="kraken-nacre-pill kraken-input-wrap"
            style={{
              height: 48,
              borderRadius: "28px 24px 30px 24px",
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              gap: 9,
              marginBottom: 11,
            }}
          >
            <KrakenLock size={18} color="#460b35" />
            <span style={{ width: 1, height: 20, background: "rgba(70,11,53,0.28)" }} />
            <input
              type={showPwd ? "text" : "password"}
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              placeholder="Mot de passe"
              style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", color: "#460b35", fontSize: 13.5 }}
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              aria-label="Afficher le mot de passe"
              className="kraken-btn-interactive"
              style={{ color: "#460b35", display: "inline-flex" }}
            >
              {showPwd ? <KrakenEyeOff size={18} /> : <KrakenEye size={18} />}
            </button>
          </div>

          {/* Confirm password */}
          <div
            className="kraken-nacre-pill kraken-input-wrap"
            style={{
              height: 48,
              borderRadius: "24px 30px 24px 28px",
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              gap: 9,
              marginBottom: 11,
            }}
          >
            <KrakenLock size={18} color="#460b35" />
            <span style={{ width: 1, height: 20, background: "rgba(70,11,53,0.28)" }} />
            <input
              type={showConfirm ? "text" : "password"}
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder="Confirmer le mot de passe"
              style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", color: "#460b35", fontSize: 13.5 }}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label="Afficher la confirmation"
              className="kraken-btn-interactive"
              style={{ color: "#460b35", display: "inline-flex" }}
            >
              {showConfirm ? <KrakenEyeOff size={18} /> : <KrakenEye size={18} />}
            </button>
          </div>

          {/* Optional referral */}
          <div
            className="kraken-nacre-pill kraken-input-wrap"
            style={{
              height: 48,
              borderRadius: "28px 24px 28px 24px",
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              gap: 9,
              marginBottom: 20,
            }}
          >
            <KrakenReferralTag size={18} color="#460b35" />
            <span style={{ width: 1, height: 20, background: "rgba(70,11,53,0.28)" }} />
            <input
              type="text"
              value={referral}
              onChange={(e) => setReferral(e.target.value)}
              placeholder="Parrainage (facultatif)"
              style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", color: "#460b35", fontSize: 13.5 }}
            />
          </div>

          {/* Amethyst blob CTA */}
          <KrakenAmethystButton variant="blob" height={58}>
            <span style={{ fontSize: 19, paddingLeft: 10 }}>S’inscrire</span>
            <KrakenArrowRight size={22} color="#ffffff" strokeWidth={1.6} className="kraken-arrow-shift" />
          </KrakenAmethystButton>

          <div style={{ textAlign: "center", marginTop: 16 }}>
            <div style={{ fontSize: 12.5, color: "#460b35", opacity: 0.9 }}>Vous avez déjà un compte ?</div>
            <button
              type="button"
              className="kraken-btn-interactive"
              style={{
                marginTop: 3,
                fontSize: 15,
                fontWeight: 700,
                color: "#460b35",
                borderBottom: "1.5px solid #460b35",
                paddingBottom: 2,
              }}
            >
              Se connecter
            </button>
          </div>
        </div>
      </main>

      <footer
        style={{
          position: "relative",
          zIndex: 10,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          padding: "4px 14px 18px",
          textAlign: "center",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <KrakenShieldCheck size={23} color="#460b35" strokeWidth={1.65} />
          <span style={{ fontSize: 11.5, fontWeight: 500, color: "#460b35" }}>Compte sécurisé</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <KrakenLightning size={23} color="#460b35" strokeWidth={1.65} />
          <span style={{ fontSize: 11.5, fontWeight: 500, color: "#460b35" }}>Accès rapide</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <KrakenHeadset size={23} color="#460b35" strokeWidth={1.65} />
          <span style={{ fontSize: 11.5, fontWeight: 500, color: "#460b35" }}>Support 24/7</span>
        </div>
      </footer>
    </div>
  );
}

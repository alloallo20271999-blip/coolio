import React, { useState } from "react";
import { ArrowRightToLine, ChevronDown, Eye, EyeOff, Headset, LockKeyhole, Phone, ShieldCheck, Zap } from "lucide-react";
import { BeninFlag, SctBackHexButton } from "./_shared/SctChrome";
import "./auth.css";

function TrustBar() {
  const items = [
    { label: "Compte sécurisé", icon: <ShieldCheck className="sct-trust-icon" size={28} /> },
    { label: "Accès rapide", icon: <Zap className="sct-trust-icon" size={28} /> },
    { label: "Support 24/7", icon: <Headset className="sct-trust-icon" size={28} /> },
  ];
  return (
    <div className="sct-chamfer-wrap sct-trust">
      <div className="sct-chamfer-inner" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", alignItems: "center" }}>
        {items.map((item) => <div className="sct-trust-item" key={item.label}>{item.icon}<span>{item.label}</span></div>)}
      </div>
    </div>
  );
}

export function Connexion() {
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Votre connexion est prête à être vérifiée.");
  }

  return (
    <main className="sct-auth sct-login">
      <header className="sct-auth-top">
        <div className="sct-auth-back"><SctBackHexButton onClick={() => setNotice("Retour à l’écran précédent")} /></div>
      </header>
      <section className="sct-auth-login-hero" aria-label="SCT Scooter">
        <div className="sct-login-sky" />
        <div className="sct-brand-login">
          <svg className="sct-mini-scooter" viewBox="0 0 180 48" fill="none" aria-hidden="true">
            <path d="M22 34c14-3 29-5 47-4l24 1 18-17 16 1 13 13 9 4" stroke="#e3ebf1" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M38 28l13-14 27 2 12 12M88 28l-7-12M111 17l9-8 16 6" stroke="#d8e2ea" strokeWidth="2" strokeLinecap="round" />
            <circle cx="40" cy="36" r="9" stroke="#dce7ee" strokeWidth="2.5" /><circle cx="136" cy="36" r="9" stroke="#dce7ee" strokeWidth="2.5" />
            <path d="M17 39h39m65 0h24" stroke="#ff7900" strokeWidth="1.5" />
          </svg>
          <span className="sct-display">Scooter</span>
        </div>
        <p className="sct-subtitle">Veuillez saisir le mot de passe de votre compte</p>
        <div className="sct-ring" />
        <img className="sct-login-scooter" src="/__mockup/images/sct-scooter/sct-black-maxi.png" alt="Scooter électrique SCT noir" />
      </section>

      <form className="sct-auth-form" onSubmit={submit}>
        <label className="sct-input-wrap sct-field-row">
          <span className="sct-input-inner">
            <span className="sct-phone-prefix"><BeninFlag /><span className="sct-prefix-code">+229</span><ChevronDown size={17} /></span>
            <span className="sct-field-icon-wrap"><Phone className="sct-auth-field-icon" size={23} /></span>
            <input className="sct-input-control" type="tel" inputMode="tel" placeholder="Veuillez saisir le numéro" aria-label="Numéro de téléphone" required />
          </span>
        </label>
        <label className="sct-input-wrap sct-field-row">
          <span className="sct-input-inner">
            <span className="sct-field-icon-wrap"><LockKeyhole className="sct-auth-field-icon" size={24} /></span>
            <input className="sct-input-control" type={showPassword ? "text" : "password"} placeholder="Veuillez saisir le mot de passe" aria-label="Mot de passe" required />
            <button type="button" className="sct-eye" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} onClick={() => setShowPassword((value) => !value)}>
              {showPassword ? <Eye size={22} /> : <EyeOff size={22} />}
            </button>
          </span>
        </label>
        <div className="sct-link-row"><a className="sct-auth-link" href="/__mockup/preview/sct-scooter/Inscription">S’inscrire&nbsp;›</a></div>
        <div className="sct-cta-hex-wrap sct-auth-submit">
          <button className="sct-cta-hex" type="submit"><ArrowRightToLine size={29} strokeWidth={2.5} /><span style={{ width: 1, height: 30, margin: "0 20px", background: "rgba(255,255,255,.55)" }} />Se connecter</button>
        </div>
        <p className="sct-auth-notice" role="status">{notice}</p>
      </form>
      <TrustBar />
    </main>
  );
}


import React, { useState } from "react";
import { ArrowRightToLine, ChevronDown, ChevronsRight, Eye, EyeOff, Headset, LockKeyhole, Phone, ShieldCheck, UserRoundPlus, Users, Zap } from "lucide-react";
import { BeninFlag, SctBackHexButton, SctBrandLogo } from "./_shared/SctChrome";
import "./auth.css";

function TrustPillars() {
  const items = [
    { label: "Compte sécurisé", icon: <ShieldCheck size={23} /> },
    { label: "Accès rapide", icon: <Zap size={23} /> },
    { label: "Support 24/7", icon: <Headset size={23} /> },
  ];
  return (
    <div className="sct-chamfer-wrap sct-trust">
      <div className="sct-chamfer-inner" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", alignItems: "center" }}>
        {items.map((item) => <div className="sct-trust-item" key={item.label}><span className="sct-trust-badge">{item.icon}</span><span>{item.label}</span></div>)}
      </div>
    </div>
  );
}

export function Inscription() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [notice, setNotice] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = form.elements.namedItem("password") as HTMLInputElement;
    const confirmation = form.elements.namedItem("confirmation") as HTMLInputElement;
    if (password.value !== confirmation.value) {
      setNotice("Les deux mots de passe ne correspondent pas.");
      confirmation.focus();
      return;
    }
    setNotice("Votre inscription est prête à être vérifiée.");
  }

  return (
    <main className="sct-auth sct-signup">
      <div className="sct-signup-canopy" />
      <header className="sct-auth-top centered">
        <div className="sct-auth-back"><SctBackHexButton onClick={() => setNotice("Retour à l’écran précédent")} /></div>
        <div className="sct-signup-logo"><SctBrandLogo compact /></div>
      </header>
      <section className="sct-signup-hero" aria-label="Scooter SCT dans une ville nocturne">
        <div className="sct-podium" />
        <img className="sct-signup-scooter" src="/__mockup/images/sct-scooter/sct-orange-scooter.png" alt="Scooter électrique SCT orange" />
      </section>
      <section className="sct-signup-title">
        <h1>Créer un <span>compte</span></h1>
        <p>Rejoignez SCT Scooter et profitez<br />de nos services exclusifs</p>
      </section>
      <form className="sct-auth-form sct-signup-form" onSubmit={submit}>
        <label className="sct-input-wrap sct-field-row">
          <span className="sct-input-inner">
            <span className="sct-phone-prefix"><BeninFlag /><span className="sct-prefix-code">+229</span><ChevronDown size={16} /></span>
            <span className="sct-field-icon-wrap"><Phone className="sct-auth-field-icon" size={22} /></span>
            <input className="sct-input-control" type="tel" inputMode="tel" placeholder="Votre numéro de téléphone" aria-label="Votre numéro de téléphone" required />
          </span>
        </label>
        <label className="sct-input-wrap sct-field-row">
          <span className="sct-input-inner">
            <span className="sct-field-icon-wrap"><LockKeyhole className="sct-auth-field-icon" size={22} /></span>
            <input className="sct-input-control" name="password" type={showPassword ? "text" : "password"} placeholder="Définir le mot de passe" aria-label="Définir le mot de passe" minLength={6} required />
            <button type="button" className="sct-eye" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} onClick={() => setShowPassword((value) => !value)}>
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </span>
        </label>
        <label className="sct-input-wrap sct-field-row">
          <span className="sct-input-inner">
            <span className="sct-field-icon-wrap"><LockKeyhole className="sct-auth-field-icon" size={22} /></span>
            <input className="sct-input-control" name="confirmation" type={showConfirmation ? "text" : "password"} placeholder="Confirmer le mot de passe" aria-label="Confirmer le mot de passe" minLength={6} required />
            <button type="button" className="sct-eye" aria-label={showConfirmation ? "Masquer la confirmation" : "Afficher la confirmation"} onClick={() => setShowConfirmation((value) => !value)}>
              {showConfirmation ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </span>
        </label>
        <label className="sct-input-wrap sct-field-row">
          <span className="sct-input-inner">
            <span className="sct-field-icon-wrap"><Users className="sct-auth-field-icon" size={22} /></span>
            <input className="sct-input-control" type="text" placeholder="Parrainage (facultatif)" aria-label="Code de parrainage facultatif" />
          </span>
        </label>
        <div className="sct-cta-hex-wrap sct-signup-submit">
          <button className="sct-cta-hex" type="submit"><UserRoundPlus size={29} strokeWidth={2.3} /><span style={{ width: 1, height: 30, margin: "0 17px", background: "rgba(255,255,255,.5)" }} />S’inscrire <ChevronsRight size={27} /></button>
        </div>
        <p className="sct-auth-notice" role="status">{notice}</p>
      </form>
      <div className="sct-auth-divider">Vous avez déjà un compte ?</div>
      <div className="sct-secondary-wrap">
        <a className="sct-secondary" href="/__mockup/preview/sct-scooter/Connexion"><ArrowRightToLine size={24} />Se connecter</a>
      </div>
      <TrustPillars />
    </main>
  );
}

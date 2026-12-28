import { useMemo, useState } from "react";
import { CalendarDays, ChevronDown, ChevronRight, CreditCard, FileText, Send, Wallet, Coins } from "lucide-react";
import "./_group.css";
import "./_finance.css";
import { SctBackHexButton, SctBrandLogo } from "./_shared/SctChrome";

const fmt = (value: number) => new Intl.NumberFormat("fr-FR").format(value).replace(/\u202f/g, " ");

export function Retrait() {
  const [amount, setAmount] = useState("");
  const [toast, setToast] = useState("");
  const received = useMemo(() => Math.max(0, Math.floor((Number(amount) || 0) * 0.8)), [amount]);
  return (
    <main className="sct-shell sct-finance">
      <header className="sct-topbar">
        <SctBackHexButton onClick={() => setToast("Retour à l’écran précédent")} />
        <SctBrandLogo compact />
        <button className="sct-top-action" aria-label="Cartes bancaires" onClick={() => setToast("Vos comptes de retrait")}><CreditCard size={19} /></button>
      </header>
      <section className="sct-hero" style={{ minHeight: 109, marginBottom: 5 }}>
        <div className="sct-hero-copy">
          <div className="sct-hero-heading"><Wallet size={40} strokeWidth={2.5} /><h1 className="sct-display">Retrait</h1></div>
          <p>Retirez vos gains en toute sécurité</p>
        </div>
        <img src="/__mockup/images/sct-scooter/sct-orange-scooter.png" alt="Scooter électrique sportif orange" />
      </section>
      <section className="sct-balance">
        <Wallet className="sct-balance-icon" size={54} strokeWidth={2.4} />
        <div className="sct-balance-copy"><span>Mon solde</span><strong>FCFA&nbsp; <em>1 500</em></strong></div>
      </section>
      <section>
        <div className="sct-section-title sct-selector-label"><CreditCard size={21} />Veuillez sélectionner votre carte bancaire</div>
        <button className="sct-input-wrap" style={{ width: "100%", border: 0, textAlign: "left" }} onClick={() => setToast("Sélectionnez un compte bancaire")} aria-label="Sélectionner votre compte de retrait">
          <div className="sct-input-inner sct-select-inner"><CreditCard size={22} /><span style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>Sélectionnez votre compte de retrait</span><span className="sct-select-wedge"><ChevronDown size={22} /></span></div>
        </button>
      </section>
      <section className="sct-field-block" style={{ marginTop: 14 }}>
        <div className="sct-section-title sct-field-label"><Coins size={21} />Saisir le montant du retrait</div>
        <div className="sct-input-wrap"><div className="sct-input-inner">
          <span className="sct-prefix-tab">FCFA</span>
          <input className="sct-value-input" aria-label="Montant du retrait" inputMode="numeric" placeholder="Saisir le montant du retrait" value={amount ? fmt(Number(amount)) : ""} onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))} style={{ fontSize: amount ? 24 : 13, fontStyle: amount ? "italic" : "normal" }} />
        </div></div>
      </section>
      <section className="sct-metric-row" aria-live="polite">
        <div className="sct-metric"><small>Montant reçu</small><strong>FCFA {fmt(received)}</strong></div>
        <div className="sct-metric"><small>Montant minimum</small><strong>1 500 FCFA</strong></div>
        <div className="sct-metric"><small>Taux de frais</small><strong>20 %</strong></div>
      </section>
      <section className="sct-chamfer-wrap sct-quota">
        <div className="sct-chamfer-inner" style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 14px" }}>
          <CalendarDays size={27} /><p><strong>3</strong> demandes disponibles sur <strong>3</strong> aujourd'hui · Renouvellement à minuit, heure du Maroc.</p>
        </div>
      </section>
      <button type="button" className="sct-cta-hex-wrap" style={{ border: 0, background: "transparent" }} onClick={() => setToast(Number(amount) >= 1500 ? `Montant reçu : ${fmt(received)} FCFA après frais` : "Le montant minimum de retrait est de 1 500 FCFA")}>
        <span className="sct-cta-hex">
          <Send size={28} fill="currentColor" /><span className="sct-cta-divider" />Confirmer le retrait <ChevronRight size={25} /><ChevronRight size={25} style={{ marginLeft: -18 }} />
        </span>
      </button>
      <section className="sct-chamfer-wrap sct-rules sct-anim" style={{ marginTop: 19 }}>
        <div className="sct-chamfer-inner" style={{ padding: "15px 14px" }}>
          <div className="sct-section-title sct-rules-title"><FileText size={21} />Règles de retrait</div>
          <div className="sct-rule-list">
            <div className="sct-rule"><span className="sct-hex-num">1</span><span>Le montant minimum de retrait est de <strong>1 500 FCFA.</strong></span></div>
            <div className="sct-rule"><span className="sct-hex-num">2</span><span>Les frais de retrait sont de <strong>20 %</strong> du montant demandé.</span></div>
            <div className="sct-rule"><span className="sct-hex-num">3</span><span>Les retraits sont ouverts de <strong>09 h à 18 h.</strong> Jusqu'à <strong>3</strong> demandes peuvent être soumises par jour.</span></div>
            <div className="sct-rule"><span className="sct-hex-num">4</span><span>Un produit <strong>VIP</strong> actif et un solde disponible suffisant sont nécessaires. Le montant net prévu est affiché avant l'envoi.</span></div>
          </div>
        </div>
      </section>
      {toast && <button className="sct-toast" onClick={() => setToast("")}>{toast} · Fermer</button>}
    </main>
  );
}

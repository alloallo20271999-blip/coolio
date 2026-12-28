import { useState } from "react";
import { Check, ChevronDown, ChevronRight, Clock3, CreditCard, Edit3, History, ShieldCheck, Wallet, Zap } from "lucide-react";
import "./_group.css";
import "./_finance.css";
import { BeninFlag, SctBackHexButton, SctBrandLogo } from "./_shared/SctChrome";

const amounts = [3000, 7000, 15000, 30000, 50000];
const fmt = (value: number) => new Intl.NumberFormat("fr-FR").format(value).replace(/\u202f/g, " ");

export function Depot() {
  const [amount, setAmount] = useState("3000");
  const [toast, setToast] = useState("");
  const selectAmount = (value: number) => setAmount(String(value));
  return (
    <main className="sct-shell sct-finance">
      <header className="sct-topbar">
        <SctBackHexButton onClick={() => setToast("Retour à l’écran précédent")} />
        <SctBrandLogo compact />
        <button className="sct-top-action" aria-label="Historique des paiements" onClick={() => setToast("Historique des paiements")}><CreditCard size={19} /></button>
      </header>
      <section className="sct-hero">
        <div className="sct-hero-copy">
          <div className="sct-hero-heading"><Wallet size={40} strokeWidth={2.5} /><h1 className="sct-display">Dépôt</h1></div>
          <p>Rechargez votre compte en toute sécurité pour profiter de nos services.</p>
        </div>
        <img src="/__mockup/images/sct-scooter/sct-orange-scooter.png" alt="Scooter électrique sportif orange" />
      </section>
      <section className="sct-chamfer-wrap sct-quick-panel sct-anim">
        <div className="sct-chamfer-inner" style={{ padding: "10px" }}>
          <div className="sct-section-title sct-quick-heading"><Zap size={22} fill="currentColor" />Montants rapides</div>
          <div className="sct-amount-grid">
            {amounts.map((value) => <button key={value} className={`sct-amount ${amount === String(value) ? "is-active" : ""}`} onClick={() => selectAmount(value)} aria-pressed={amount === String(value)}>
              {fmt(value)}{amount === String(value) && <span className="sct-amount-check" style={{ top: 4, right: 6, width: 18, height: 18 }}><Check size={12} strokeWidth={3} /></span>}
            </button>)}
          </div>
        </div>
      </section>
      <section className="sct-field-block">
        <div className="sct-section-title sct-field-label"><Wallet size={20} />Montant du dépôt</div>
        <div className="sct-input-wrap"><div className="sct-input-inner">
          <span className="sct-prefix-tab">FCFA</span>
          <input className="sct-value-input" aria-label="Montant du dépôt" inputMode="numeric" value={amount ? fmt(Number(amount)) : ""} onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))} />
          <Edit3 className="sct-input-tail" size={20} />
        </div></div>
      </section>
      <section className="sct-field-block">
        <div className="sct-section-title sct-field-label"><CreditCard size={20} />Mode de paiement</div>
        <button className="sct-input-wrap" style={{ width: "100%", border: 0, textAlign: "left" }} onClick={() => setToast("Pays sélectionné : Bénin")} aria-label="Choisir le pays de paiement">
          <div className="sct-input-inner sct-country-inner"><BeninFlag /><strong>Bénin</strong><ChevronDown size={20} /></div>
        </button>
      </section>
      <button type="button" className="sct-cta-hex-wrap" style={{ border: 0, background: "transparent" }} onClick={() => setToast(Number(amount) >= 2000 ? "Préparation sécurisée du paiement" : "Le dépôt minimum est de 2 000 FCFA")}>
        <span className="sct-cta-hex" style={{ fontSize: 16, whiteSpace: "nowrap", gap: 10 }}>
          <ShieldCheck size={24} /><span className="sct-cta-divider" />Confirmer le paiement <ChevronRight size={22} /><ChevronRight size={22} style={{ marginLeft: -15 }} />
        </span>
      </button>
      <button className="sct-history-pill" onClick={() => setToast("Historique des paiements")}><Clock3 size={20} /><span>Paiement trop long ? <strong>Consultez votre historique</strong></span><ChevronRight size={17} /></button>
      <section className="sct-chamfer-wrap sct-rules sct-anim">
        <div className="sct-chamfer-inner" style={{ padding: "15px 14px" }}>
          <div className="sct-section-title sct-rules-title"><History size={20} />Informations importantes</div>
          <div className="sct-rule-list">
            <div className="sct-rule"><span className="sct-hex-num">1</span><span>Le dépôt minimum est de <strong>2 000 FCFA</strong>. Les dépôts inférieurs ne sont pas crédités.</span></div>
            <div className="sct-rule"><span className="sct-hex-num">2</span><span>Suivez les coordonnées et instructions affichées après avoir continué vers le paiement.</span></div>
            <div className="sct-rule"><span className="sct-hex-num">3</span><span>Le solde est crédité après confirmation du paiement ou validation administrative.</span></div>
          </div>
        </div>
      </section>
      {toast && <button className="sct-toast" onClick={() => setToast("")}>{toast} · Fermer</button>}
    </main>
  );
}

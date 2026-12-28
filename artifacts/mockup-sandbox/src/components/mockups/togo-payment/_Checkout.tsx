import { useEffect, useRef, useState } from "react";
import { AlertCircle, Clipboard, CreditCard, LockKeyhole, Pencil, Phone, ShieldCheck, UserRound } from "lucide-react";
import "./_checkout.css";

type Screen = "phone" | "instructions" | "amount";
type CheckoutProps = { initialScreen: "phone" | "instructions" };
const DEMO_NUMBER = "1234567";
const DEMO_HOLDER = "MARCHAND DÉMO";
const formatAmount = (value: number) => new Intl.NumberFormat("fr-FR").format(value);

export function Checkout({ initialScreen }: CheckoutProps) {
  const [screen, setScreen] = useState<Screen>(initialScreen);
  const [amount, setAmount] = useState(2500);
  const [phone, setPhone] = useState(initialScreen === "instructions" ? "90123456" : "");
  const [entryPhone, setEntryPhone] = useState(initialScreen === "instructions" ? "90123456" : "");
  const [demo, setDemo] = useState(initialScreen === "instructions");
  const [status, setStatus] = useState("");
  const [seconds, setSeconds] = useState(1800);
  const [customAmount, setCustomAmount] = useState("");
  const phoneRef = useRef<HTMLInputElement>(null);
  const validPhone = /^\d{8}$/.test(phone);
  const validCustom = /^\d+$/.test(customAmount) && Number(customAmount) >= 2500 && Number(customAmount) <= 500000000 && Number.isSafeInteger(Number(customAmount));

  useEffect(() => {
    if (screen !== "instructions") return;
    const timer = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [screen]);

  const timeLabel = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const goInstructions = () => {
    if (!validPhone) return;
    setEntryPhone(phone);
    setDemo(false);
    setSeconds(1800);
    setStatus("");
    setScreen("instructions");
  };
  const editPhone = () => {
    setPhone(entryPhone);
    setScreen("phone");
    setStatus("");
    window.setTimeout(() => phoneRef.current?.focus(), 40);
  };
  const openAmountSelection = () => {
    setStatus("");
    setCustomAmount("");
    setScreen("amount");
  };
  const startAmount = () => {
    const next = customAmount ? Number(customAmount) : amount;
    if (next < 2500 || next > 500000000 || !Number.isSafeInteger(next)) return;
    setAmount(next);
    setPhone("");
    setEntryPhone("");
    setDemo(false);
    setScreen("phone");
    setStatus("");
    window.setTimeout(() => phoneRef.current?.focus(), 40);
  };
  const copyText = async (label: string, value: string) => {
    if (!demo) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      setStatus(`${label} fictif copié pour la démonstration.`);
    } catch {
      setStatus(`Copie indisponible dans cet aperçu. ${label} fictif : ${value}`);
    }
  };
  const demoDial = () => setStatus("Composition simulée. Aucun appel ni code USSD n’a été envoyé.");
  const finish = () => {
    if (seconds === 0) setStatus("Session de démonstration expirée. Aucun paiement n’a été vérifié.");
    else setStatus("Démonstration : déclaration simulée. Aucun paiement envoyé ni solde crédité.");
  };
  const switchDemo = () => {
    setDemo(value => !value);
    setStatus("");
  };
  const displayPhone = entryPhone;

  return <main className="tp-checkout" aria-label="Parcours de recharge E-BIKE Pro">
    <div className="tp-shell">
      <header className="tp-hero">
        <div className="tp-topline">
          {screen === "instructions" && <span className="tp-timer" aria-label={`Temps restant dans la session de démonstration ${timeLabel}`}>{timeLabel}</span>}
          <button className="tp-close" type="button" aria-label="Fermer et revenir au choix du montant" onClick={openAmountSelection}>×</button>
        </div>
        <div className="tp-amount">
          <span className="tp-amount-label">MONTANT À PAYER</span>
          <div className="tp-amount-value"><span>XOF</span><strong>{formatAmount(amount)}</strong></div>
        </div>
      </header>

      {screen === "phone" && <section className="tp-content" aria-label="Saisie du numéro de téléphone">
        <label className="tp-phone-label" htmlFor="tp-phone"><Phone size={18} aria-hidden="true" />Votre numéro Yas Togo (Togocel) / Moov</label>
        <div className="tp-input-group">
          <span className="tp-prefix" aria-hidden="true">+228</span>
          <input ref={phoneRef} id="tp-phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={8} placeholder="Entrez 8 chiffres" value={phone} onChange={event => { setPhone(event.target.value.replace(/\D/g, "").slice(0, 8)); setStatus(""); }} aria-describedby="tp-warning tp-phone-status" />
        </div>
        <p className="tp-warning" id="tp-warning"><AlertCircle size={15} aria-hidden="true" />Veuillez saisir votre numéro de téléphone avec précision. Une saisie incorrecte peut entraîner la perte des fonds transférés.</p>
        <button className="tp-next" type="button" disabled={!validPhone} onClick={goInstructions}>Suivant</button>
        <div className="tp-secure"><ShieldCheck size={17} aria-hidden="true" />Crypté et sécurisé</div>
        <p className="tp-status" id="tp-phone-status" aria-live="polite">{status}</p>
      </section>}

      {screen === "instructions" && <section className="tp-content" aria-label="Instructions de paiement">
        <h1 className="tp-steps-title"><CreditCard size={19} aria-hidden="true" />Instructions de paiement
          {demo && <span className="tp-demo-flag">Aperçu fictif</span>}
        </h1>
        {demo && <details className="tp-disclosure">
          <summary>Aperçu avec données fictives — détails</summary>
          <div className="tp-demo-note">Destinataire et titulaire ci-dessous sont des données inventées, sans lien avec le marchand de la capture. Aucune transaction n’est possible.</div>
          <button type="button" className="tp-demo-toggle" onClick={switchDemo}>Quitter l’aperçu fictif</button>
        </details>}
        {!demo && <details className="tp-disclosure">
          <summary>Options de démonstration</summary>
          <div className="tp-demo-note">Les informations du bénéficiaire ne sont pas configurées. Activez l’aperçu fictif pour tester les interactions sans paiement réel.</div>
          <button type="button" className="tp-demo-toggle" onClick={switchDemo}>Aperçu avec données fictives</button>
        </details>}
        <p className="tp-recipient">Destinataire: {demo ? "Yas Togo (Togocel)" : "Non configuré"} <span className="tp-tag">CARTE MARCHAND</span></p>
        <div className="tp-data-row">
          <div className="tp-row-value"><span className="tp-brand-chip" aria-hidden="true">Yas</span><span>{demo ? DEMO_NUMBER : "—"}</span></div>
          <button className="tp-action" type="button" disabled={!demo} onClick={() => copyText("Numéro marchand", DEMO_NUMBER)} aria-label="Copier le numéro marchand">Copier</button>
        </div>
        <p className="tp-field-label">Code USSD rapide</p>
        <div className="tp-data-row">
          <div className="tp-row-value"><span>{demo ? `*145*5*${amount}*${DEMO_NUMBER}#` : "Bénéficiaire non configuré"}</span></div>
          <button className="tp-action" type="button" disabled={!demo} onClick={demoDial}>Composer</button>
          <button className="tp-action" type="button" disabled={!demo} onClick={() => copyText("Code USSD", `*145*5*${amount}*${DEMO_NUMBER}#`)} aria-label="Copier le code USSD"><Clipboard size={14} aria-hidden="true" /></button>
        </div>
        <p className="tp-field-label">Titulaire de la carte</p>
        <div className="tp-data-row">
          <div className="tp-row-value"><UserRound size={19} aria-hidden="true" /><span>{demo ? DEMO_HOLDER : "Non configuré"}</span></div>
        </div>
        <h2 className="tp-steps-title" style={{ marginTop: 17, marginBottom: 8 }}><Pencil size={18} aria-hidden="true" />Vérifiez votre numéro</h2>
        <p className="tp-edit-hint">Si incorrect, modifiez-le.</p>
        <div className="tp-data-row">
          <div className="tp-row-value"><Phone size={18} aria-hidden="true" /><span>{displayPhone ? `+228 ${displayPhone}` : "Non renseigné"}</span></div>
          <button className="tp-action tp-edit-button" type="button" onClick={editPhone}>Éditer</button>
        </div>
        <button className="tp-finish" type="button" disabled={!demo || seconds === 0} onClick={finish}>J’ai terminé le paiement</button>
        <p className="tp-status" role="status" aria-live="polite">{status || (seconds === 0 ? "Session de démonstration expirée. Aucun résultat bancaire n’est disponible." : "")}</p>
      </section>}

      {screen === "amount" && <section className="tp-content tp-start" aria-label="Choix du montant de recharge">
        <h2>Choisir un montant</h2>
        <p>Pays : Togo (+228). Montant minimum de recharge : 2 500 XOF.</p>
        <div className="tp-amount-options">
          {[2500, 5000, 10000, 15000].map(value => <button key={value} className="tp-amount-option" type="button" aria-pressed={amount === value} onClick={() => { setAmount(value); setCustomAmount(""); }}>{formatAmount(value)} XOF</button>)}
        </div>
        <div className="tp-custom-amount">
          <label htmlFor="tp-custom-amount">Ou saisir un montant (minimum 2 500 XOF)</label>
          <input id="tp-custom-amount" type="number" min="2500" step="1" inputMode="numeric" placeholder="Ex. 7 500" value={customAmount} onChange={event => setCustomAmount(event.target.value)} />
        </div>
        <button className="tp-start-submit" type="button" disabled={Boolean(customAmount) && !validCustom} onClick={startAmount}>Continuer avec {formatAmount(validCustom ? Number(customAmount) : amount)} XOF</button>
        <div className="tp-secure"><LockKeyhole size={16} aria-hidden="true" />Maquette — aucun paiement réel</div>
      </section>}
      {screen !== "amount" && <footer className="tp-footer">Maquette — aucun paiement réel</footer>}
    </div>
  </main>;
}

import "./_group.css";
import "./_wave.css";

/* Extracted from the Wave-specific branch in pages/deposit-flow.js.
   The account is configured and no USSD exists; no payment API runs in this preview. */
export function Wave() {
  return <main className="notice-preview">
    <section className="wave-transfer-info" role="note" aria-labelledby="wave-info-title">
      <span className="wave-info-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/>
        </svg>
      </span>
      <h2 id="wave-info-title">Information importante</h2>
      <p>Veuillez copier le numéro du marchand, ouvrir votre application Wave pour effectuer le transfert, puis revenir cliquer sur « Obtenir le résultat ». Le dépôt sera vérifié avant tout crédit.</p>
    </section>
  </main>;
}

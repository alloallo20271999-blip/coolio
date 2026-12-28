import type { ComponentProps } from 'react';
import { Link } from 'wouter';
import { ClipboardList } from 'lucide-react';
import type AthlonWithdraw from '../pages/AthlonWithdraw';
import { HonorShell } from './HonorShell';
import { ErrorBox, Loading } from '../lib/ui';

export default function HonorWithdraw(p: ComponentProps<typeof AthlonWithdraw>) {
  return <HonorShell title="Retrait" right={<Link href="/withdraw/history" aria-label="Historique des retraits" data-testid="link-withdraw-history"><ClipboardList size={22} /></Link>}>
    <section className="honor-finance-summary"><span>Solde du compte</span><strong data-testid="text-balance">{p.formatAmount(p.balance)}</strong></section>
    <form className="honor-card honor-withdraw-form" onSubmit={p.onSubmit}>
      {p.done && <p className="honor-success" role="status" data-testid="status-withdraw-ok">Demande enregistrée : {p.formatAmount(p.done.amount)} retenus sur votre solde. Après vérification, le montant à recevoir est de {p.formatAmount(p.done.net)}. Les fonds sont restitués en cas de rejet. <Link href="/withdraw/history">Voir l’historique</Link></p>}
      <div className="honor-field"><label htmlFor="wsel">Compte de retrait</label><div className="honor-select-host"><select className="honor-input" id="wsel" value={p.selectedWallet} onChange={e => p.onWalletChange(e.target.value)} disabled={p.pending || p.walletLoading} data-testid="select-wallet"><option value="">Sélectionnez votre compte</option>{p.wallets?.map(w => <option key={w.id} value={w.id}>{w.operator} — {w.phone} — {w.holder}</option>)}</select></div></div>
      {p.walletLoading && <Loading label="Chargement des comptes…" />}
      {p.walletError && <ErrorBox text={p.walletError} onRetry={p.retryWallets} />}
      {!p.walletLoading && !p.walletError && !p.wallets?.length && <p data-testid="text-no-wallet">Aucun compte lié. <Link href="/bank" data-testid="link-bank">Lier un compte</Link></p>}
      <div className="honor-field"><label htmlFor="wamt">Montant du retrait</label><input className="honor-input" id="wamt" inputMode="numeric" autoComplete="off" value={p.amount} onChange={e => p.onAmountChange(e.target.value)} disabled={p.pending} placeholder="Montant en FCFA" data-testid="input-amount" /></div>
      <dl className="honor-withdraw-totals"><div><dt>Montant demandé</dt><dd>{p.formatAmount(p.gross)}</dd></div><div><dt>Frais : 10 %</dt><dd>{p.formatAmount(p.gross - p.net)}</dd></div><div><dt>Montant à recevoir</dt><dd data-testid="text-net">{p.formatAmount(p.net)}</dd></div></dl>
      {p.eligibilityLoading && <Loading label="Vérification de l’éligibilité…" />}
      {p.eligibilityError && <p className="honor-error" role="alert">{p.eligibilityError}</p>}
      {p.blocked && <p className="honor-error" role="alert" data-testid="status-blocked">Les retraits sont bloqués pour ce compte.</p>}
      {p.hints.length > 0 && <ul className="honor-withdraw-hints">{p.hints.map(h => <li key={h}>{h}</li>)}</ul>}
      {p.error && <p className="honor-error" role="alert" data-testid="status-withdraw-error">{p.error}</p>}
      <button className="honor-button" type="submit" disabled={!p.canSubmit} aria-busy={p.pending} data-testid="button-withdraw">{p.pending ? 'Envoi…' : 'Confirmer'}</button>
    </form>
    <section className="honor-info"><h2>Instructions de retrait</h2><ol>
      <li>Le montant minimum de retrait est de 1 500 FCFA.</li>
      <li>Aucun plafond de montant ni limite du nombre de retraits. Chaque demande doit être couverte par votre solde disponible.</li>
      <li>Des frais de 10 % sont retenus, arrondis à l’entier inférieur. Le montant reçu correspond au montant demandé moins ces frais.</li>
      <li>Le montant demandé est retenu immédiatement sur votre solde ; le versement est effectué manuellement après vérification par un administrateur.</li>
      <li>Si la demande est rejetée, la totalité des fonds est restituée à votre solde.</li>
      <li>Un produit acheté encore valide ou un VIP administratif actif est nécessaire avant tout retrait.</li>
      <li>Horaires normaux : de 10 h à 00 h (minuit), heure du Nigeria (Africa/Lagos, UTC+1), sauf ouverture ou fermeture exceptionnelle par l’administration.</li>
    </ol></section>
  </HonorShell>;
}

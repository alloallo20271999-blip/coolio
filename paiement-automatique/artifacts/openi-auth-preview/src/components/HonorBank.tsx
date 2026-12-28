import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { AthlonBankProps } from '../pages/AthlonBank';
import { HonorShell } from './HonorShell';
import { ErrorBox, Loading } from '../lib/ui';

export default function HonorBank(p: AthlonBankProps) {
  const [adding, setAdding] = useState(false);
  const busy = p.pending || !!p.deletingId;
  const toggle = () => { if (!busy) setAdding(!adding); };
  return <HonorShell title="Gestion des comptes bancaires" right={<button type="button" onClick={toggle} disabled={busy} aria-label="Ajouter un compte" data-testid="button-add-bank-header"><Plus size={22} /></button>}>
    <button className="honor-button honor-bank-add" type="button" onClick={toggle} disabled={busy} aria-expanded={adding} aria-controls="honor-bank-form" data-testid="button-add-bank">{adding ? 'Fermer' : 'Ajouter'}</button>
    {p.walletsLoading && <Loading label="Chargement des comptes…" />}
    {p.walletsError && <ErrorBox text={p.walletsError} onRetry={p.onRetryWallets} />}
    {!p.walletsLoading && p.wallets.map(w => <article className="honor-bank-wallet" key={w.id} data-testid={`wallet-${w.id}`}><div><strong>{w.operator}</strong><p>{w.holder}</p><p>{w.phone}</p></div><button type="button" onClick={() => p.onRequestDelete(w)} disabled={busy} aria-label={`Supprimer le compte ${w.operator} ${w.phone}`} data-testid={`button-delete-${w.id}`}><Trash2 size={19} /></button></article>)}
    {adding && <form id="honor-bank-form" className="honor-bank-add-form" onSubmit={p.onSubmit} aria-label="Ajouter un compte">
      {p.countryLoading && <Loading label="Chargement des règles du pays…" />}
      {p.countryError && <ErrorBox text={p.countryError} onRetry={p.onRetryCountries} />}
      <label htmlFor="bank-operator">Banque ou opérateur</label><select className="honor-input" id="bank-operator" value={p.operator} onChange={e => p.onOperatorChange(e.target.value)} disabled={busy} data-testid="select-bank-operator"><option value="">Sélectionnez un opérateur</option>{['Moov', 'MTN', 'Orange', 'Togocom', 'Wave'].map(o => <option key={o}>{o}</option>)}</select>
      <label htmlFor="bank-holder">Nom du titulaire</label><input className="honor-input" id="bank-holder" value={p.holder} onChange={e => p.onHolderChange(e.target.value)} maxLength={120} autoComplete="name" disabled={busy} data-testid="input-bank-holder" />
      <label htmlFor="bank-phone">Numéro du compte ({p.prefix})</label><input className="honor-input" type="tel" inputMode="numeric" autoComplete="tel-national" id="bank-phone" value={p.phone} onChange={e => p.onPhoneChange(e.target.value.replace(/\D/g, ''))} disabled={busy} data-testid="input-bank-phone" />
      <button className="honor-button" type="submit" disabled={busy || p.countryLoading || !!p.countryError} aria-busy={p.pending} data-testid="button-save-bank">{p.pending ? 'Enregistrement…' : 'Enregistrer'}</button>
    </form>}
    {p.error && <div style={{ padding: '0 16px' }}><p className="honor-error" role="alert" data-testid="status-bank-error">{p.error}</p></div>}
    {p.success && <p className="honor-success" role="status" data-testid="status-bank-success">{p.success}</p>}
    {p.children}
  </HonorShell>;
}

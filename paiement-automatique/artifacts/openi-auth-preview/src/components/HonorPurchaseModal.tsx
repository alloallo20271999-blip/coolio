import { useRef } from 'react';
import { Link } from 'wouter';
import type { AthlonPurchaseModalProps } from './AthlonPurchaseModal';
import { Modal, photo } from '../lib/ui';
import { fcfa, str } from '../lib/api';
import { athlonProductImage } from '../lib/athlonProductImage';

export default function HonorPurchaseModal(p: AthlonPurchaseModalProps) {
  const confirming = useRef(false);
  const data = p.product.data;
  const number = (v: unknown) => v == null || v === '' || !Number.isFinite(Number(v)) ? undefined : Number(v);
  const daily = number(data.daily_income), days = number(data.duration_days);
  const total = number(data.total_income) ?? (daily != null && days != null ? daily * days : undefined);
  const money = (v: unknown) => number(v) == null ? '—' : fcfa(Number(v));
  const close = () => { if (!p.pending && !confirming.current) p.onCancel(); };
  const confirm = () => {
    if (p.pending || confirming.current) return;
    confirming.current = true;
    try { p.onConfirm(); } finally { confirming.current = false; }
  };
  return <Modal label={`Acheter ${str(data.name)}`} onClose={close} className="honor-purchase-overlay">
    <section className="honor-purchase" data-testid="purchase-modal">
      <header className="honor-purchase-product"><img src={athlonProductImage(data, photo(''))} alt={str(data.name)} /><div><h2>{str(data.name)}</h2><strong data-testid="text-purchase-price">{money(data.price)}</strong></div></header>
      <h3 className="honor-revenue">Détails des revenus</h3>
      <p style={{ fontSize: 12, fontWeight: 600 }}>Les revenus des produits sont réglés toutes les 24 heures</p>
      <p style={{ fontSize: 10, margin: '6px 0 18px' }}>Vous pouvez acheter plusieurs appareils pour augmenter vos revenus</p>
      <div className="honor-revenue-grid"><div data-testid="text-purchase-daily">{money(daily)}<small>Revenu quotidien</small></div><div data-testid="text-purchase-duration">{days ?? '—'}<small>Jours de revenus</small></div><div className="wide" data-testid="text-purchase-total">{money(total)}<small>Revenu total</small></div></div>
      <p className="honor-muted" style={{ fontSize: 11, marginTop: 12 }} data-testid="text-purchase-balance">Solde disponible : {fcfa(p.balance)}</p>
      {p.error && <p className={p.short ? 'honor-modal-toast' : 'honor-error'} role="alert" data-testid="status-purchase-error">{p.error}</p>}
      <div className="honor-modal-actions"><button type="button" onClick={close} disabled={p.pending} data-testid="button-cancel-purchase">Annuler</button><button type="button" onClick={confirm} disabled={p.pending} aria-busy={p.pending} data-testid="button-confirm-purchase">{p.pending ? 'Achat en cours…' : 'Confirmer'}</button></div>
      {p.short && <Link href="/recharge" onClick={e => { if (p.pending) e.preventDefault(); }} aria-disabled={p.pending} tabIndex={p.pending ? -1 : 0} style={{ display: 'inline-block', marginTop: 12, fontSize: 12 }} data-testid="link-recharge">Recharger mon compte</Link>}
    </section>
  </Modal>;
}

import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { MoreHorizontal } from 'lucide-react';
import { HonorShell } from './HonorShell';
import { ErrorBox, Loading } from '../lib/ui';
import { dt, fcfa } from '../lib/api';

export function AthlonHistory({ title, back, active, children }: {
  title: string; back: string; active: 'deposit' | 'withdrawal' | 'balance'; children: ReactNode;
}) {
  return <HonorShell title={title} back={back} right={<details className="honor-history-menu"><summary aria-label="Choisir un historique" data-testid="button-history-menu"><MoreHorizontal size={22} /></summary><nav aria-label="Historique des opérations">{[
      ['/recharge/history', 'Recharges', 'deposit'], ['/withdraw/history', 'Retraits', 'withdrawal'], ['/history', 'Solde', 'balance'],
    ].map(([href, label, key]) => <Link key={key} href={href} className={key === active ? 'active' : ''} aria-current={key === active ? 'page' : undefined} data-testid={`tab-${href.slice(1).replaceAll('/', '-')}`}>{label}</Link>)}</nav></details>}>
    {children}
  </HonorShell>;
}
export function HistorySkeleton() { return <Loading label="Chargement de l’historique…" />; }
export function HistoryError({ message, onRetry }: { message: string; onRetry: () => void }) { return <ErrorBox text={message} onRetry={onRetry} />; }
export function HistoryEmpty({ children }: { children: ReactNode }) { return <div className="honor-empty" data-testid="text-empty">{children}</div>; }
export function HistoryPager({ page, pages, busy, onPage }: { page: number; pages: number; busy: boolean; onPage: (n: number) => void }) {
  return pages <= 1 ? null : <div className="honor-pager"><button type="button" disabled={busy || page <= 1} onClick={() => onPage(page - 1)} data-testid="button-prev">Précédent</button><span aria-live="polite">{page} / {pages}</span><button type="button" disabled={busy || page >= pages} onClick={() => onPage(page + 1)} data-testid="button-next">Suivant</button></div>;
}
export function TransactionCard({ id, withdrawal, amount, rows }: {
  id: string; withdrawal: boolean; amount: string; rows: { label: string; value: ReactNode; icon: 'reference' | 'channel' | 'status' | 'date' | 'received' }[];
}) {
  const ref = rows.find(r => r.icon === 'reference');
  const date = rows.find(r => r.icon === 'date');
  const status = rows.find(r => r.icon === 'status');
  return <article className="honor-history-card honor-history-compact" aria-label={withdrawal ? 'Ordre de retrait' : 'Ordre de dépôt'} data-testid={`tx-${id}`}>
    <div className="honor-history-summary"><span>{ref?.value ?? '—'}</span><b>{amount}</b><span className="honor-muted">{date?.value ?? '—'}</span><span>{status?.value}</span></div>
    <details><summary>Détails de l’opération</summary><dl>{rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl></details>
  </article>;
}
export function StatusBadge({ label, color }: { label: string; color: string }) { return <span style={{ color }}>{label}</span>; }
export function ActivityCard({ id, label, createdAt, amount }: { id: string | number; label: string; createdAt: string; amount: number }) {
  return <article className="honor-balance-entry" data-testid={`entry-${id}`}><div><strong>{label}</strong><time dateTime={createdAt}>{dt(createdAt)}</time></div><b style={{ color: amount < 0 ? '#b84444' : '#38a58d' }}>{amount < 0 ? '-' : '+'}{fcfa(Math.abs(amount))}</b></article>;
}
export function LegacyBalanceFilters({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return <div className="honor-balance-tabs" role="tablist" aria-label="Filtres du solde">{['Historique du solde', 'Historique des retraits'].map((label, index) => <button key={label} type="button" role="tab" aria-selected={value === index} onClick={() => onChange(index)} data-testid={`tab-${index}`}>{label}</button>)}</div>;
}

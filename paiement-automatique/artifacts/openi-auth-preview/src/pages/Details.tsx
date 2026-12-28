import { useState, type ReactNode } from 'react';
import { Link, useSearch } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { getGetOwnedProductsQueryKey, getGetTeamQueryKey, getGetTransactionHistoryQueryKey, useGetOwnedProducts, useGetTeam, useGetTransactionHistory } from '@workspace/api-client-react';
import { BottomNav, ErrorBox, Loading, photo } from '../lib/ui';
import { ManualDepositList } from '../components/ManualDeposits';
import { dt, errMsg, fcfa, str } from '../lib/api';
import { historyPaymentReference } from '../lib/paymentReference';
import { athlonProductImage } from '../lib/athlonProductImage';
import { AthlonHistory, HistoryEmpty, HistoryError, HistoryPager, HistorySkeleton, StatusBadge, TransactionCard } from '../components/HonorHistory';
import AthlonTeamDetails from '../components/HonorTeamDetails';
import { AthlonSecondary } from './AthlonSecondary';

const FRESH = { staleTime: 15_000, refetchOnMount: 'always' as const };
const statusOf = (s: string, wd = false): [string, string] => {
  if (s === 'successful') return ['Succès', '#1f9d55'];
  if (['pending', 'processing', 'settling', 'otp_required'].includes(s)) return [wd ? 'Retrait en cours' : 'Recharge en cours', '#f5a623'];
  if (s === 'failed') return ['Échec', '#d64545'];
  return ['À vérifier', '#7a7f8a'];
};
const PAGE = 30;

function TxHistory({ kind, top }: { kind: 'deposit' | 'withdrawal'; top?: ReactNode }) {
  const [page, setPage] = useState(1);
  const params = { kind, page };
  const q = useGetTransactionHistory(params, { query: { queryKey: getGetTransactionHistoryQueryKey(params), ...FRESH, placeholderData: (p) => p } });
  const dep = kind === 'deposit';
  const title = dep ? 'Historique de recharge' : 'Historique des retraits';
  return <AthlonHistory title={title} back={dep ? '/recharge' : '/withdraw'} active={dep ? 'deposit' : 'withdrawal'}>
    {top && <div className="athh-manual">{top}</div>}
    {q.isLoading && <HistorySkeleton />}
    {q.isError && <HistoryError message={`Historique indisponible : ${errMsg(q.error)}`} onRetry={() => q.refetch()} />}
    {q.data && <>
      {q.data.items.length === 0 && <HistoryEmpty>{dep ? 'Aucune recharge pour le moment.' : 'Aucun retrait pour le moment.'}</HistoryEmpty>}
      <div className="athh-tx-list">{q.data.items.map((e) => {
        const [label, color] = statusOf(e.status, !dep);
        const rows = [
          { label: 'Réf. commande', value: dep ? historyPaymentReference(e.reference, e.channel) : e.reference, icon: 'reference' as const },
          ...(dep ? [{ label: 'Canal', value: e.channel || '-', icon: 'channel' as const }] : []),
          ...(!dep ? [{ label: 'Montant reçu', value: e.received_amount == null ? '-' : fcfa(e.received_amount), icon: 'received' as const }] : []),
          { label: 'État', value: <StatusBadge label={label} color={color} />, icon: 'status' as const },
          { label: 'Temps', value: dt(e.created_at), icon: 'date' as const },
        ];
        return <TransactionCard key={e.id} id={String(e.id)} withdrawal={!dep} amount={fcfa(e.amount)} rows={rows} />;
      })}</div>
      <HistoryPager page={page} pages={Math.max(1, Math.ceil(q.data.total / PAGE))} busy={q.isPlaceholderData || q.isFetching} onPage={setPage} />
    </>}
  </AthlonHistory>;
}
export const RechargeHistory = () => <TxHistory kind="deposit" top={<ManualDepositList hideWhenEmpty heading="Mes demandes de dépôt manuel" />} />;
export const WithdrawHistory = () => <TxHistory kind="withdrawal" />;

export function ActiveProducts() {
  const q = useGetOwnedProducts({ query: { queryKey: getGetOwnedProductsQueryKey(), ...FRESH, refetchInterval: 15_000 } });
  return <AthlonSecondary title="Mes produits" back="/products" className="atprod-page">
    <section className="atprod-hero" aria-label="Votre collection HONOR">
      <img src={photo('honor/premium/honor-magic7-studio.webp')} alt="" />
      <div className="atprod-hero-copy">
        <span>HONOR · MON ESPACE</span>
        <h2>Mes appareils,<br />en un seul endroit.</h2>
        <p>Retrouvez vos produits détenus et leur activité.</p>
      </div>
      <div className="atprod-hero-index" aria-hidden="true">01 / COLLECTION</div>
    </section>
    <div className="athsec-content">
      {q.isLoading && <div className="atprod-loading" role="status" aria-busy="true"><div className="atprod-loading-top"><span>VOTRE COLLECTION</span><i /></div><div className="atprod-skeleton" /><div className="atprod-skeleton" /><span className="sr-only">Chargement…</span></div>}
      {q.isError && <ErrorBox text={`Produits indisponibles : ${errMsg(q.error)}`} onRetry={() => q.refetch()} />}
      {q.data && <>
        <section className="atprod-summary" aria-label="Résumé des produits">
          <div className="atprod-summary-quantity"><span>Appareils détenus</span><strong data-testid="text-quantity">{q.data.quantity}</strong><small>Dans votre collection</small></div>
          <div className="atprod-summary-income"><span>Mes revenus</span><strong data-testid="text-income">{fcfa(q.data.income)}</strong><small>Revenus cumulés</small></div>
        </section>
        {q.data.items.length === 0 && <section className="atprod-empty" data-testid="text-empty">
          <div className="atprod-empty-image"><img src={photo('honor/premium/honor-silver-folds.webp')} alt="" /><span>HONOR</span></div>
          <div className="atprod-empty-copy"><span className="athsec-kicker">VOTRE COLLECTION</span><h2>Aucun produit pour le moment</h2><p>Les produits associés à votre compte apparaîtront ici.</p><Link href="/products" className="atprod-empty-link" data-testid="link-products-empty">Découvrir les produits <ArrowRight size={16} /></Link></div>
        </section>}
        <div className="atprod-list">{q.data.items.map((p) => {
          const s = p.snapshot as Record<string, unknown>; const daily = s.daily_income ?? s.daily_revenue; const dur = s.duration_days; const total = s.total_income ?? s.total_revenue; const m = (v: unknown) => (v == null || v === '' ? '-' : fcfa(Number(v)));
          return <article className="atprod-card" key={p.id} data-testid={`owned-${p.id}`}>
            <div className="atprod-card-image"><img src={athlonProductImage(s, photo(''))} alt={str(s.name)} loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = photo('honor/honor-200-smart-crop.png'); }} /><span>HONOR</span></div>
            <div className="atprod-details">
              <div className="atprod-title"><div><span className="atprod-card-kicker">APPAREIL HONOR</span><h2>{str(s.name) || 'Produit'}</h2></div>{p.source !== 'admin_grant' && <strong>{fcfa(p.amount)}</strong>}</div>
              <dl>
                <div><dt>Revenu quotidien</dt><dd>{m(daily)}</dd></div>
                <div><dt>Revenus perçus</dt><dd>{fcfa(p.income)}</dd></div>
                <div><dt>Revenu total prévu</dt><dd>{m(total ?? (daily != null && dur != null ? Number(daily) * Number(dur) : null))}</dd></div>
                {p.expires_at && <div><dt>Valable jusqu’au</dt><dd>{dt(p.expires_at)}</dd></div>}
                <div><dt>Période de validité</dt><dd>{dur == null ? '-' : `${str(dur)} jours`}</dd></div>
                <div><dt>Date d’activation</dt><dd>{dt(p.created_at)}</dd></div>
              </dl>
            </div>
          </article>;
        })}</div>
      </>}
      <Link href="/products" className="athsec-action atprod-back" data-testid="link-products">Retour aux produits</Link>
    </div>
    <BottomNav />
  </AthlonSecondary>;
}

export function TeamDetails() {
  const q = useGetTeam({ query: { queryKey: getGetTeamQueryKey(), ...FRESH } });
  const qs = Number(new URLSearchParams(useSearch()).get('level'));
  const [lv, setLv] = useState([1, 2, 3].includes(qs) ? qs : 1);
  const [pg, setPg] = useState(1);
  const levels = q.data?.levels ?? [];
  const cur = levels.find((l) => l.level === lv) ?? levels[0];
  return <AthlonTeamDetails
    key={`${cur?.level}-${pg}`}
    loading={q.isLoading}
    error={q.isError ? `Équipe indisponible : ${errMsg(q.error)}` : undefined}
    retry={() => q.refetch()}
    levels={levels}
    selectedLevel={cur?.level}
    page={pg}
    onSelectLevel={(level) => { setLv(level); setPg(1); }}
    onPage={setPg}
  />;
}

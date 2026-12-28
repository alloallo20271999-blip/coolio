import { useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getGetAccountQueryKey, getGetProductsQueryKey, useRedeemGift, useChangePassword, useGetProducts, type Activity } from '@workspace/api-client-react';
import { apiGet, errMsg, fcfa, str } from '../lib/api';
import { useConfig } from '../lib/session';
import { ActivityCard, AthlonHistory, HistoryEmpty, HistoryError, HistoryPager, HistorySkeleton, LegacyBalanceFilters } from '../components/HonorHistory';
import AthlonSupport from '../components/HonorSupport';
import { HonorShell } from '../components/HonorShell';
import { HonorContact } from '../components/HonorSupport';
import { photo } from '../lib/ui';
import { AthlonSecondary, SecondaryHero } from './AthlonSecondary';
import './honor-reference.css';

const useSite = () => useConfig().data?.site ?? {};
const lines = (t?: string) => (t || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
const https = (u?: string) => (u && /^https:\/\//.test(u) ? u : '');
function ActivityList({ kind }: { kind?: string }) {
  const [page, setPage] = useState(1);
  const q = useQuery({ queryKey: ['/api/activity', kind || 'all', page], queryFn: () => apiGet<Activity>(`/activity?page=${page}${kind ? `&kind=${kind}` : ''}`), placeholderData: (p) => p });
  if (q.isLoading) return <HistorySkeleton />;
  if (q.isError) return <HistoryError message={`Historique indisponible : ${errMsg(q.error)}`} onRetry={() => q.refetch()} />;
  const d = q.data as Activity; const pages = Math.max(1, Math.ceil(d.total / 30));
  return (<>
    {d.items.length === 0 && <HistoryEmpty>Aucune opération</HistoryEmpty>}
    <div className="athh-activity-list">{d.items.map((e) => <ActivityCard key={e.id} id={e.id} label={e.label} createdAt={e.created_at} amount={e.amount} />)}</div>
    <HistoryPager page={page} pages={pages} busy={q.isPlaceholderData || q.isFetching} onPage={setPage} />
  </>);
}
export function HistoryPage() {
  const [tab, setTab] = useState(0);
  return <AthlonHistory title="Détails du solde" back="/my" active="balance">
    <LegacyBalanceFilters value={tab} onChange={setTab} />
    <ActivityList key={tab} kind={tab === 1 ? 'withdrawal' : undefined} />
  </AthlonHistory>;
}
export function Support() {
  const config = useConfig();
  return <AthlonSupport
    loading={config.isLoading}
    error={config.isError ? errMsg(config.error) : undefined}
    retry={() => { void config.refetch(); }}
    site={config.data?.site}
  />;
}
const RULES_LIST = (bonus: number, rates: number[]) => [
  `1. Bonus de bienvenue de ${bonus.toLocaleString('fr-FR')} FCFA, crédité une seule fois à l'inscription. Les commissions d'équipe de ${rates[0] ?? 36} % (niveau 1), ${rates[1] ?? 3} % (niveau 2) et ${rates[2] ?? 1} % (niveau 3) s'appliquent uniquement au premier dépôt approuvé de chaque membre. Les achats de produits ne génèrent aucune commission.`,
  "2. Bonus de présence quotidienne : 200 FCFA, une fois par jour (jour UTC).",
  "3. Vous pouvez acheter plusieurs produits. Le premier revenu est versé après 24 heures complètes d'activation, puis toutes les 24 heures pendant la durée de validité du produit. Les prix, revenus quotidiens et durées applicables sont ceux enregistrés lors de l'achat ou de l'activation ; les conditions des produits déjà activés restent inchangées. Les revenus cessent à l'expiration ou à la fin anticipée de la validité.",
  "4. Retrait : minimum 1 500 FCFA, frais de 10 % (arrondis à l'entier inférieur). Un produit acheté encore valide ou un VIP administratif actif est nécessaire. Horaires normaux : 10 h–00 h (minuit), heure du Nigeria (Africa/Lagos, UTC+1), sauf dérogation administrative. Le montant demandé est retenu, puis le versement est effectué manuellement après vérification. En cas de rejet, les fonds sont restitués.",
  "5. Centre de missions : invitez 3, 10 ou 30 investisseurs directs ayant effectué un achat VIP pour réclamer respectivement 1 000, 3 000 ou 10 000 FCFA. Achetez les produits VIP4, VIP5, VIP6, VIP7, VIP8 ou VIP9 pour réclamer respectivement 500, 1 000, 2 500, 5 000, 10 000 ou 20 000 FCFA. Chaque palier se réclame une seule fois depuis le centre de missions ; les récompenses déjà versées restent acquises.",
];
export const defaultRules = (bonus: number, rates: number[]) => RULES_LIST(bonus, rates);
const RULES_TXT = ["HONOR rassemble les informations de votre compte, vos produits et votre équipe. Consultez les détails et conditions affichés dans l’application avant toute opération."];
export function Rules() {
  const cfg = useConfig().data;
  const custom = lines(cfg?.site?.rules_text);
  const pq = useGetProducts({ query: { staleTime: 30_000, queryKey: getGetProductsQueryKey() } });
  const act = (pq.data || []).filter((p) => p.active).sort((x, y) => Number(x.data.price) - Number(y.data.price));
  const f = (v: unknown) => (v == null || v === '' ? '-' : Number(v).toLocaleString('en-US'));
  return <HonorShell title="Réglementation">
    <div className="honor-about-copy">
      <section aria-label="Dépôt minimum">
        <p><strong>Dépôt minimum : {(cfg?.min_deposit ?? 3000).toLocaleString('fr-FR')} FCFA.</strong></p>
      </section>
      {custom.length === 0 && <section>
        {pq.isLoading && <div role="status" aria-busy="true" className="athsec-skeleton"><i /><i /></div>}
        {pq.isError && <div className="athsec-status error" role="alert">Catalogue indisponible. <button type="button" onClick={() => pq.refetch()}>Réessayer</button></div>}
        {pq.data && act.length === 0 && <p className="athsec-copy">Aucun produit disponible pour le moment.</p>}
        {pq.data && act.length > 0 && <div data-testid="table-vip" role="region" aria-label="Catalogue des produits actuellement disponibles" tabIndex={0}>
          <table className="honor-rule-table"><thead><tr><th scope="col">Produit</th><th scope="col">Prix</th><th scope="col">Revenu quotidien</th><th scope="col">Revenu total</th><th scope="col">Durée</th></tr></thead>
            <tbody>{act.map((p) => <tr key={p.id}><td>{str(p.data.name)}</td><td>FCFA {f(p.data.price)}</td><td>{p.data.daily_income != null ? `FCFA ${f(p.data.daily_income)}` : '-'}</td><td>{p.data.total_income != null ? `FCFA ${f(p.data.total_income)}` : '-'}</td><td>{p.data.duration_days == null ? '-' : `${str(p.data.duration_days)} jours`}</td></tr>)}</tbody>
          </table></div>}
      </section>}
      <section data-testid="text-rules">
        {custom.length > 0 ? custom.map((l, i) => <p key={i}>{l}</p>) : <>
          {RULES_TXT.map((l, i) => <p key={i}>{l}</p>)}
          <p>{RULES_LIST(cfg?.bonus ?? 1500, cfg?.rates ?? [36, 3, 1]).map((l, i) => <span key={i}>{l}<br /></span>)}</p>
        </>}
      </section>
    </div>
  </HonorShell>;
}
export function Password() {
  const mut = useChangePassword();
  const [o, setO] = useState(''); const [n, setN] = useState(''); const [c, setC] = useState(''); const [err, setErr] = useState(''); const [ok, setOk] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault(); setErr(''); setOk('');
    if (o.length < 8 || n.length < 8) return setErr('Les mots de passe font au moins 8 caractères.');
    if (n !== c) return setErr('La confirmation ne correspond pas au nouveau mot de passe.');
    mut.mutate({ data: { old_password: o, new_password: n } }, { onSuccess: () => { setO(''); setN(''); setC(''); setOk('Mot de passe modifié.'); }, onError: (e2) => setErr(errMsg(e2)) });
  };
  const f = [['Ancien mot de passe', o, setO, 'current-password'], ['Nouveau mot de passe', n, setN, 'new-password'], ['Confirmer le nouveau mot de passe', c, setC, 'new-password']] as const;
  return <HonorShell title="Changer le mot de passe de connexion">
    <form onSubmit={submit} style={{ paddingBottom: 20 }}>
      <div className="honor-card">
      {f.map(([l, v, set, ac], i) => <div className="honor-field" key={l}><label htmlFor={`pw${i}`} className="sr-only">{l}</label><input className="honor-input" id={`pw${i}`} type="password" value={v} onChange={(e) => set(e.target.value)} autoComplete={ac} placeholder={l} disabled={mut.isPending} data-testid={`input-pw-${i}`} /></div>)}
      </div>
      <div style={{ padding: '20px 18px' }}><button type="submit" disabled={mut.isPending} className="honor-button" data-testid="button-confirm">{mut.isPending ? 'Envoi…' : 'Confirmer les modifications'}</button></div>
      {err && <p className="athsec-status error" role="alert" style={{ marginTop: 14 }} data-testid="status-pw-error">{err}</p>}
      {ok && <p className="athsec-status success" role="status" style={{ marginTop: 14 }} data-testid="status-pw-ok">{ok}</p>}
    </form>
  </HonorShell>;
}
export function Gift() {
  const qc = useQueryClient(); const mut = useRedeemGift();
  const tg = useSite().telegram_group_url;
  const [code, setCode] = useState(''); const [err, setErr] = useState(''); const [ok, setOk] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault(); setErr(''); setOk('');
    const c = code.trim();
    if (!c) return setErr('Saisissez un code cadeau.');
    mut.mutate({ data: { code: c } }, { onSuccess: (r) => { setCode(''); setOk(`Code validé : ${fcfa(Number(r.amount))} crédités.`); qc.invalidateQueries({ queryKey: getGetAccountQueryKey() }); qc.invalidateQueries({ queryKey: ['/api/activity'] }); }, onError: (e2) => setErr(errMsg(e2)) });
  };
  return <HonorShell title="Échanger des cadeaux">
    <div className="honor-gift-hero honor-gift-reference"><img src={photo('honor/premium/honor-watch5.webp')} alt="Montre connectée HONOR Watch 5 sur fond clair" /><div><span>HONOR · Accessoires connectés</span><strong>Un code cadeau ?</strong></div></div>
    <div className="honor-gift-content"><form onSubmit={submit}>
      <p className="honor-muted">Vous pouvez obtenir des codes cadeaux dans le groupe</p>
      <HonorContact url={tg} label="Groupes Telegram" testId="link-gift-telegram" />
      <label className="sr-only" htmlFor="gc">Code cadeau</label><input className="honor-input" id="gc" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" placeholder="Veuillez saisir le code d’échange de cadeau" disabled={mut.isPending} data-testid="input-gift-code" />
      {err && <p className="athsec-status error" role="alert" data-testid="status-gift-error">{err}</p>}
      {ok && <p className="athsec-status success" role="status" data-testid="status-gift-ok">{ok}</p>}
      <button type="submit" className="honor-button" disabled={mut.isPending} style={{ marginTop: 16 }} data-testid="button-confirm">{mut.isPending ? 'Envoi…' : 'Recevoir'}</button>
    </form></div>
  </HonorShell>;
}
export { About } from './About';
export function Download() {
  const u = https(useSite().app_url);
  return <AthlonSecondary title="Télécharger l’app">
    <SecondaryHero eyebrow="HONOR · Mobile" title="Votre espace personnel" description="Retrouvez les services et informations de votre compte depuis votre appareil." />
    <div className="athsec-content"><section className="athsec-panel">
      <p className="athsec-kicker">Application</p><h2 className="athsec-heading">Accès mobile</h2>
      {u ? <a href={u} target="_blank" rel="noopener noreferrer" className="athsec-action" data-testid="link-app">Télécharger l’application</a> : <p className="athsec-copy" data-testid="text-no-apk">Le téléchargement n’est pas disponible pour le moment.</p>}
      <Link href="/home" className="athsec-action athsec-action-secondary" style={{ marginTop: 10 }}>Retour à l’accueil</Link>
    </section></div>
  </AthlonSecondary>;
}

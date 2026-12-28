import { useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, ChevronLeft, ChevronRight, Crown, Eye, EyeOff, Gift, TrendingUp, Users, Wallet } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { getGetTasksQueryKey, useClaimTask, useGetTasks } from '@workspace/api-client-react';
import { BottomNav, photo, useTitle } from '../lib/ui';
import { errMsg, fcfa } from '../lib/api';
import { useAccount } from '../lib/session';
import { refreshAll } from '../lib/idem';
import { SecondaryHeader } from './AthlonSecondary';
import './tasks.css';
import './honor-reference.css';

type Tab = 'invite' | 'vip';
const COPY = {
  invite: { h: "Missions d’invitation", s: 'Un filleul direct compte après son premier achat VIP. Réclamez chaque récompense une seule fois.', unit: 'investisseurs' },
  vip: { h: 'Missions achats VIP', s: 'Achetez le VIP indiqué, puis réclamez son bonus une seule fois.', unit: 'achats' },
};

export function Tasks() {
  useTitle('Centre de missions');
  const qc = useQueryClient();
  const acct = useAccount();
  const q = useGetTasks({ query: { queryKey: getGetTasksQueryKey(), staleTime: 0, refetchOnMount: 'always' } });
  const claimMutation = useClaimTask();
  const [tab, setTab] = useState<Tab>('invite');
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [hideMoney, setHideMoney] = useState(false);
  const items = (q.data?.items ?? []).filter((t) => (t.unit.toLowerCase() === 'investors') === (tab === 'invite'));

  const claim = async (id: string) => {
    if (busy) return;
    setBusy(id); setErr('');
    try {
      const result = await claimMutation.mutateAsync({ taskId: id });
      qc.setQueryData(getGetTasksQueryKey(), result);
      await refreshAll(qc);
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(null); }
  };

  const word = tab === 'invite' ? ['Missions', 'd’invitation'] : ['Missions', 'achats VIP'];
  const pick = (k: Tab) => { setTab(k); setErr(''); };
  return (
      <main className="page tkp honor-missions">
      <div className="athsec-shell">
      <SecondaryHeader title="Centre de missions" back="/my" profile brandTestId="mission-brand" notificationTestId="link-notifications" profileTestId="link-profile" />
      <div className="tkp-w">
        <section className="tkp-reference-hero" aria-label={`HONOR · ${COPY[tab].h}`}>
          <img src={photo('honor/premium/honor-magicbook-art14.webp')} alt="Ordinateur portable HONOR MagicBook dans une composition lumineuse" />
          <div><span>HONOR · Centre de missions</span><h1>{word.join(' ')}</h1><p>{COPY[tab].s}</p></div>
        </section>
        <section className="tkp-bal tkp-reference-summary" aria-label="Résumé du compte et des récompenses">
          <div className="tkp-summary-account"><span><Wallet size={16} />Solde du compte <button className="tkp-privacy" onClick={() => setHideMoney(!hideMoney)} aria-label={hideMoney ? 'Afficher les montants' : 'Masquer les montants'} aria-pressed={hideMoney}>{hideMoney ? <EyeOff size={13} /> : <Eye size={13} />}</button></span><b data-testid="text-balance">{hideMoney ? '••••••' : fcfa(acct?.balance)}</b><em className="g">Disponible</em><small>Revenus cumulés · <strong data-testid="text-income">{hideMoney ? '••••••' : fcfa(acct?.income)}</strong></small></div>
          <div className="tkp-summary-rewards"><span><Gift size={16} />Récompenses réclamées</span><b data-testid="text-total">{q.data ? q.data.total.toLocaleString('en-US') : '-'} <small>FCFA</small></b><Link href="/history" aria-label="Voir l’historique des récompenses" data-testid="link-history">Historique <ArrowRight size={14} /></Link></div>
        </section>
        <div className="tkp-tabs" role="tablist">
          {(['invite', 'vip'] as Tab[]).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => pick(k)} data-testid={`tab-${k}`}>
              {k === 'invite' ? <Users size={18} /> : <Crown size={18} />}{k === 'invite' ? 'Invitations' : 'Achats VIP'}
            </button>
          ))}
        </div>
        {err && <p className="tkp-err" role="alert" data-testid="status-claim-error">{err}</p>}
        <div className="tkp-sec"><div><span>Votre parcours</span><h2>Les paliers</h2></div>
          <div className="tkp-pg"><i>{tab === 'invite' ? '01' : '02'}</i>
            <button onClick={() => pick('invite')} disabled={tab === 'invite'} aria-label="Missions d’invitation"><ChevronLeft size={16} /></button>
            <button onClick={() => pick('vip')} disabled={tab === 'vip'} aria-label="Missions achats VIP"><ChevronRight size={16} /></button>
          </div></div>
        {q.isLoading && <div role="status" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="skel" style={{ height: 84, borderRadius: 14, marginBottom: 10 }} />)}</div>}
        {q.isError && <div role="alert" className="tkp-err">Missions indisponibles : {errMsg(q.error)} <button onClick={() => q.refetch()} data-testid="button-retry">Réessayer</button></div>}
        {q.isSuccess && items.length === 0 && <p className="tkp-empty">Aucun palier disponible pour le moment.</p>}
        {items.map((t, i) => {
          const ready = !t.completed && t.current >= t.target;
          const pct = t.target > 0 ? Math.min(100, (t.current / t.target) * 100) : 0;
          return (
            <article className={`tkp-c${t.completed ? ' done' : ready ? ' ready' : ''}`} key={t.id} data-testid={`task-${t.id}`} style={{ animationDelay: `${i * 60}ms` }}>
              <span className="tkp-n">{i + 1}</span>
              <div className="tkp-m">
                <b>{t.label}</b>
                <div className="tkp-pr"><span className="tkp-chip">Objectif {t.target}</span><div className="tkp-bar"><i style={{ transform: `scaleX(${pct / 100})` }} /></div></div>
                <div className="tkp-l2"><small>Actuel <b data-testid={`current-${t.id}`}>{t.current}</b></small>
                  {t.completed
                    ? <button className="tkp-b claimed" disabled data-testid={`state-${t.id}`}>Réclamée</button>
                    : ready
                      ? <button className="tkp-b go" onClick={() => claim(t.id)} disabled={busy !== null} data-testid={`button-claim-${t.id}`}>{busy === t.id ? 'Réclamation…' : 'Réclamer'}</button>
                      : <button className="tkp-b" disabled data-testid={`state-${t.id}`}>En cours</button>}
                </div>
              </div>
              <div className="tkp-rw"><strong>{t.reward.toLocaleString('en-US')}</strong><small>FCFA</small></div>
            </article>
          );
        })}
        <footer className="tkp-f"><p>Les récompenses sont attribuées une seule fois par palier.</p></footer>
      </div>
      </div>
      <BottomNav />
    </main>
  );
}

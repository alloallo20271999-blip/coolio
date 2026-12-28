import { useState, type ComponentProps } from 'react';
import type AthlonTeamDetails from '../pages/AthlonTeamDetails';
import { HonorShell } from './HonorShell';
import { ErrorBox, Loading } from '../lib/ui';
import { dt, fcfa, str } from '../lib/api';

export default function HonorTeamDetails(p: ComponentProps<typeof AthlonTeamDetails>) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const current = p.levels.find(l => l.level === p.selectedLevel) ?? p.levels[0];
  const members = current?.members ?? [];
  const pages = Math.max(1, Math.ceil(members.length / 30));
  return <HonorShell title="Mon équipe" back="/team">
    {p.loading ? <Loading label="Chargement de votre équipe…" /> : p.error ? <ErrorBox text={p.error} onRetry={p.retry} /> : <>
      <div className="honor-team-levels" role="tablist" aria-label="Niveaux de mon équipe">{[1, 2, 3].map(n => {
        const level = p.levels.find(l => l.level === n);
        const total = level?.members.reduce((sum, member) => sum + (Number(member.deposit_amount) || 0), 0);
        return <button key={n} type="button" role="tab" aria-selected={current?.level === n} disabled={!level} onClick={() => level && p.onSelectLevel(n)} data-testid={`tab-level-${n}`}><strong data-testid={`text-deposits-${n}`}>{total == null ? '—' : fcfa(total)}</strong><span>Niveau {n} ({level?.count ?? '—'})</span></button>;
      })}</div>
      <h2 className="honor-section-title">Membres de mon équipe <span data-testid="text-member-count">({current?.count ?? 0})</span></h2>
      {members.length === 0 && <p className="honor-empty" data-testid="text-empty">Aucun membre à ce niveau.</p>}
      {members.slice((p.page - 1) * 30, p.page * 30).map((member, i) => <article className="honor-card" key={i}>
        <button type="button" className="honor-member-button" onClick={() => setExpanded(expanded === i ? null : i)} aria-expanded={expanded === i} data-testid={`button-member-${i}`}><span>{str(member.phone) || 'Membre'}</span><strong>{fcfa(Number(member.deposit_amount) || 0)}</strong></button>
        {expanded === i && <dl className="honor-withdraw-totals"><div><dt>Inscription</dt><dd>{member.created_at ? dt(str(member.created_at)) : '—'}</dd></div><div><dt>Dépôts du membre</dt><dd>{fcfa(Number(member.deposit_amount) || 0)}</dd></div></dl>}
      </article>)}
      {pages > 1 && <div className="honor-pager"><button type="button" disabled={p.page <= 1} onClick={() => p.onPage(p.page - 1)} data-testid="button-prev">Précédent</button><span>{p.page} / {pages}</span><button type="button" disabled={p.page >= pages} onClick={() => p.onPage(p.page + 1)} data-testid="button-next">Suivant</button></div>}
      {members.length > 0 && p.page >= pages && <p className="honor-empty" data-testid="team-end-of-list">Plus aucune donnée</p>}
    </>}
  </HonorShell>;
}

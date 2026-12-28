import type { ComponentProps } from 'react';
import type AthlonPresence from '../pages/AthlonPresence';
import { HonorShell } from './HonorShell';
import { ErrorBox, Loading, photo } from '../lib/ui';
import { fcfa } from '../lib/api';

export default function HonorPresence(p: ComponentProps<typeof AthlonPresence>) {
  return <HonorShell title="Émargement" back="/home">
    <div className="honor-attendance-hero"><img src={photo('honor/honor-magic7-silver-cutout.png')} alt="Téléphones HONOR argentés" /></div>
    <section className="honor-attendance-summary">
      <strong data-testid="text-total">{p.total == null ? '—' : fcfa(p.total)}</strong><div>Bonus cumulé</div>
      <div className="honor-attendance-cards"><div><strong data-testid="text-daily">{p.dailyAmount == null ? '—' : fcfa(p.dailyAmount)}</strong><small>Récompense d’émargement quotidien</small></div><div><strong data-testid="text-days">{p.days == null ? '—' : `${p.days} jour${p.days > 1 ? 's' : ''}`}</strong><small>Jours d’émargement</small></div></div>
      {p.loading && <Loading label="Chargement des présences…" />}
      <button type="button" className="honor-button" disabled={p.loading || p.pending || p.checkedIn || !!p.queryError || p.dailyAmount == null} onClick={p.onCheckIn} aria-busy={p.pending} data-testid="button-pointer">{p.pending ? 'Enregistrement…' : p.checkedIn ? 'Déjà pointé aujourd’hui' : 'S’émarger'}</button>
      {p.queryError && <ErrorBox text={p.queryError} onRetry={p.onRetry} />}
      {p.mutationError && <p className="honor-error" role="alert" data-testid="status-error">{p.mutationError}</p>}
      {p.successMessage && <p className="honor-success" role="status" data-testid="status-ok">{p.successMessage}</p>}
    </section>
    <section className="honor-info"><h2>CONSEILS :</h2><ol><li>Récompense quotidienne : {p.dailyAmount == null ? 'indisponible' : fcfa(p.dailyAmount)}.</li><li>Pointez une seule fois par jour.</li><li>Le jour change à minuit UTC (00h00 UTC).</li></ol></section>
  </HonorShell>;
}

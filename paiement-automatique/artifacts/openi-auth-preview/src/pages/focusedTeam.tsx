import { useState } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, ArrowRight, Bell, Check, Coins, Copy, Info, Link2, Users } from 'lucide-react';
import { useGetTeam } from '@workspace/api-client-react';
import { BottomNav, ErrorBox, Loading, photo, useTitle, BASE } from '../lib/ui';
import { errMsg, fcfa } from '../lib/api';
import { useConfig } from '../lib/session';
import './honor-main.css';
import './honor-reference.css';

type TeamLevel = { level: number; rate: number; count: number; commission: number };

export function Team() {
  useTitle('Équipe');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const q = useGetTeam();
  const cfg = useConfig().data;
  if (q.isLoading) return <main className="honor-main-page hm-team"><TeamHeader /><Loading label="Chargement de votre équipe" /><BottomNav /></main>;
  if (q.isError || !q.data) return <main className="honor-main-page hm-team"><TeamHeader /><ErrorBox text={`Équipe indisponible : ${errMsg(q.error)}`} onRetry={() => q.refetch()} /><BottomNav /></main>;
  const t = q.data;
  const link = `${window.location.origin}${BASE}register?code=${encodeURIComponent(t.referral_code)}`;
  const rates = cfg?.rates;
  const actualRates = t.levels.map((level: TeamLevel) => level.rate);
  const displayRates = rates && rates.length >= 3 ? rates : actualRates;
  const rateText = displayRates.length >= 3
    ? <> <strong>{displayRates[0]} %</strong> (niveau 1), <strong>{displayRates[1]} %</strong> (niveau 2) et <strong>{displayRates[2]} %</strong> (niveau 3)</>
    : <> {t.levels.map((level: TeamLevel, i: number) => <span key={level.level}>{i > 0 ? (i === t.levels.length - 1 ? ' et ' : ', ') : ''}<strong>{level.rate} %</strong> (niveau {level.level})</span>)}</>;
  const copy = async (value: string, label: string) => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(value);
      setMsg({ ok: true, t: `${label} copié.` });
    } catch {
      setMsg({ ok: false, t: `Échec de la copie : votre navigateur a refusé l'accès au presse-papiers. Sélectionnez le texte et copiez-le manuellement.` });
    }
  };

  return (
    <main className="honor-main-page hm-team" data-testid="page-team">
      <TeamHeader />
      <section className="hm-team-title">
        <h1>Mon équipe</h1>
        <p>Invitations, membres et récompenses associées.</p>
      </section>
      <section className="hm-team-banner" aria-label="Votre équipe">
        <img src={photo('honor/premium/honor-camera-lifestyle.webp')} alt="Téléphone HONOR en situation, face à un paysage lumineux" />
        <div className="hm-team-banner-copy"><span>Construisez votre équipe unique</span>
          <Link href="/team/details" className="hm-text-link" data-testid="link-team-details-btn">Mon équipe <ArrowRight size={15} /></Link>
        </div>
      </section>

      <section className="hm-team-panel hm-team-invite" aria-label="Code d’invitation">
        <div className="hm-team-panel-head"><Users size={17} /><span>Code d’invitation</span></div>
        <div className="hm-copy-row">
          <span className="hm-copy-value" data-testid="text-code">{t.referral_code}</span>
          <button className="hm-copy-button" onClick={() => void copy(t.referral_code, 'Code')} data-testid="button-copy-code" aria-label="Copier le code d’invitation"><Copy size={14} /><span>Copier</span></button>
        </div>
      </section>
      <section className="hm-team-panel hm-team-invite" aria-label="Lien d’invitation">
        <div className="hm-team-panel-head"><Link2 size={17} /><span>Lien d’invitation</span></div>
        <div className="hm-copy-row">
          <span className="hm-copy-value" data-testid="text-link">{link}</span>
          <button className="hm-copy-button" onClick={() => void copy(link, 'Lien')} data-testid="button-copy-link" aria-label="Copier le lien d’invitation"><Copy size={14} /><span>Copier</span></button>
        </div>
      </section>
      {msg && <p className={`hm-copy-status ${msg.ok ? 'is-ok' : 'is-error'}`} role="status" data-testid="status-copy">{msg.ok && <Check size={14} />}{msg.t}</p>}

      <div className="hm-team-totals" aria-label="Statistiques totales">
        <Link href="/team/details" className="hm-total-link" data-testid="link-team-details">
          <span><strong data-testid="text-commissions">{fcfa(t.commissions)}</strong>Récompenses totales</span><ArrowRight size={15} />
        </Link>
        <Link href="/team/details" className="hm-total-link" data-testid="link-total-users">
          <span><strong data-testid="text-total-users">{t.total}</strong>Utilisateurs totaux</span><ArrowRight size={15} />
        </Link>
      </div>
      <section className="hm-level-list" aria-label="Niveaux de commission">
        {t.levels.map((level: TeamLevel) => (
          <Link key={level.level} href={`/team/details?level=${level.level}`} className="hm-level-card" data-testid={`level-${level.level}`}>
            <span className="hm-level-number" aria-label={`Niveau ${level.level}`}>Lv<strong>{level.level}</strong></span>
            <span className="hm-level-stat"><span>Commission</span><strong>{level.rate}%</strong></span>
            <span className="hm-level-stat"><span><Users size={12} /> Membres</span><strong>{level.count}</strong></span>
            <span className="hm-level-stat"><span><Coins size={12} /> Récompenses</span><strong>{fcfa(level.commission)}</strong></span>
          </Link>
        ))}
      </section>
      <aside className="hm-policy">
        <Info size={21} />
        <p>Lorsqu’un membre que vous avez invité effectue son premier dépôt approuvé, vous recevez une commission{rateText} sur ce premier dépôt uniquement. Aucun effet rétroactif.</p>
      </aside>
      <BottomNav />
    </main>
  );
}

function TeamHeader() {
  return <header className="hm-header">
    <Link href="/home" className="hm-icon-button" aria-label="Retour à l’accueil" data-testid="link-back"><ArrowLeft size={21} /></Link>
    <Link href="/home" className="hm-wordmark" aria-label="HONOR — Accueil">HONOR</Link>
    <Link href="/notifications" className="hm-icon-button" aria-label="Notifications" data-testid="button-bell"><Bell size={20} /><i aria-hidden="true" /></Link>
  </header>;
}

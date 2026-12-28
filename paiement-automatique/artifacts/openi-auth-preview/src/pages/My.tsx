import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import {
  ArrowRight, Banknote, Bell, ChartNoAxesColumn, ClipboardList,
  CreditCard, Download, Gift, Headset, History, Info, Lock, LogOut,
  ScrollText, Wallet, Copy, Check,
} from 'lucide-react';
import { useLogoutAccount } from '@workspace/api-client-react';
import './honor-main.css';
import { BottomNav, ErrorBox, photo, useTitle } from '../lib/ui';
import { errMsg, fcfa } from '../lib/api';
import { useAccount, useAuthReset } from '../lib/session';

const firstRow = [
  ['/about', 'À propos de nous', Info],
  ['/support', 'Service client', Headset],
  ['/history', 'Historique', History],
  ['/rules', 'Règlement', ScrollText],
  ['/download', 'Télécharger l’app', Download],
] as const;
const secondRow = [
  ['/bank', 'Lier un portefeuille', CreditCard],
  ['/password', 'Modifier le mot de passe', Lock],
  ['/gift', 'Échanger un cadeau', Gift],
] as const;

export function My() {
  useTitle('Moi');
  const account = useAccount();
  const [, nav] = useLocation();
  const reset = useAuthReset();
  const logoutMutation = useLogoutAccount();
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);

  const logout = () => {
    setErr('');
    logoutMutation.mutate(undefined, {
      onSuccess: () => { reset(); nav('/login'); },
      onError: (error) => setErr(errMsg(error)),
    });
  };
  const copyReferral = async () => {
    setErr('');
    try {
      await navigator.clipboard.writeText(account.referral_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setErr('La copie automatique a échoué. Sélectionnez le code pour le copier.');
    }
  };

  return (
    <main className="honor-main-page hm-my" data-testid="page-my">
      <header className="hm-header">
        <Link href="/home" className="hm-wordmark" aria-label="HONOR — Accueil">HONOR</Link>
        <div className="hm-header-actions">
          <span className="hm-header-caption">ESPACE MEMBRE</span>
          <Link href="/notifications" className="hm-icon-button" aria-label="Notifications" data-testid="button-bell"><Bell size={20} strokeWidth={1.9} /></Link>
        </div>
      </header>

      <section className="hm-member-hero" aria-label="Profil">
        <img className="hm-member-photo" src={photo('honor/premium/honor-magic7-studio.webp')} alt="" />
        <div className="hm-member-shade" />
        <div className="hm-member-topline"><span>HONOR CLUB</span><span className="hm-member-mark">H</span></div>
        <div className="hm-member-copy" data-testid="text-phone">
          <span className="hm-member-eyebrow">VOTRE ESPACE PERSONNEL</span>
          <h1>Mon compte</h1>
          <p>Compte : <strong>{account.phone}</strong></p>
          <div className="hm-referral">
            <span>Code d’invitation <strong>{account.referral_code}</strong></span>
            <button type="button" aria-label={copied ? 'Code d’invitation copié' : 'Copier le code d’invitation'} onClick={copyReferral} data-testid="button-copy-referral">
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? 'Copié' : 'Copier'}</span>
            </button>
          </div>
        </div>
      </section>

      {(account.blocked || account.banned || account.withdrawals_blocked) && (
        <p className="hm-status" role="alert" data-testid="status-flags">
          {account.banned ? 'Compte banni.' : account.blocked ? 'Compte bloqué.' : 'Retraits bloqués.'}
        </p>
      )}

      <section className="hm-finance-grid" aria-label="Situation financière">
        <div className="hm-finance-card">
          <div className="hm-finance-label"><Wallet size={18} /><span>Solde du compte</span></div>
          <strong className="hm-finance-value" data-testid="text-balance">{fcfa(account.balance)}</strong>
          <span className="hm-finance-note">Disponible</span>
        </div>
        <div className="hm-finance-card">
          <div className="hm-finance-label"><ChartNoAxesColumn size={18} /><span>Revenus cumulés</span></div>
          <strong className="hm-finance-value" data-testid="text-income">{fcfa(account.income)}</strong>
          <span className="hm-finance-note">Depuis l’inscription</span>
        </div>
      </section>

      <div className="hm-account-section-title">
        <span>GESTION DU COMPTE</span>
        <h2>Vos opérations</h2>
      </div>
      <nav className="hm-action-list" aria-label="Actions financières">
        <Link href="/recharge" className="hm-action-link" data-testid="link-action-recharge">
          <span className="hm-action-icon"><Wallet size={20} /></span><strong>Recharge</strong><ArrowRight size={16} />
        </Link>
        <Link href="/withdraw" className="hm-action-link" data-testid="link-action-withdraw">
          <span className="hm-action-icon"><Banknote size={20} /></span><strong>Retrait</strong><ArrowRight size={16} />
        </Link>
        <Link href="/history" className="hm-action-link" data-testid="link-action-history">
          <span className="hm-action-icon"><ClipboardList size={20} /></span><strong>Historique des opérations</strong><ArrowRight size={16} />
        </Link>
      </nav>

      <section className="hm-services" aria-label="Services du compte">
        <div className="hm-section-heading"><div><span className="hm-mini-kicker">À VOTRE SERVICE</span><h2>Services</h2></div><p>Gestion et assistance</p></div>
        <nav className="hm-service-list">
          {firstRow.map(([href, label, Icon]) => (
            <Link key={href} href={href} className="hm-service-row" data-testid={`link-${href.slice(1)}`}>
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" /><span>{label}</span><ArrowRight size={15} aria-hidden="true" />
            </Link>
          ))}
          {secondRow.map(([href, label, Icon]) => (
            <Link key={href} href={href} className="hm-service-row" data-testid={`link-${href.slice(1)}`}>
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" /><span>{label}</span><ArrowRight size={15} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </section>

      {err && <ErrorBox text={err} />}
      <button className="hm-logout" onClick={logout} disabled={logoutMutation.isPending} data-testid="link-logout">
        <LogOut size={17} strokeWidth={2} />
        <span>{logoutMutation.isPending ? 'Déconnexion…' : 'Déconnexion'}</span>
      </button>
      <BottomNav />
    </main>
  );
}

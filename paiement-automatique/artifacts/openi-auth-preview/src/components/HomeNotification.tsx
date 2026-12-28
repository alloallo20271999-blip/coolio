import { Link } from 'wouter';
import { Check, X } from 'lucide-react';
import { FaTelegramPlane } from 'react-icons/fa';
import { useGetAnnouncements } from '@workspace/api-client-react';
import { Modal, photo } from '../lib/ui';
import { useConfig } from '../lib/session';
import './HonorWelcome.css';

const https = (value?: unknown) => typeof value === 'string' && /^https:\/\//i.test(value.trim()) ? value.trim() : '';

// These describe the existing policies, not the illustrative amounts in the reference.
const RULES = (rates: number[]) => [
  { title: 'Bonus d’inscription :', body: '1 500 FCFA crédités à l’ouverture du compte.' },
  { title: 'Présence quotidienne :', body: '200 FCFA, une fois par jour UTC.' },
  { title: 'Produits :', body: 'achats multiples possibles. Premier revenu après 24 h complètes, puis toutes les 24 h selon la durée et le revenu indiqués. Fin des versements à l’expiration.' },
  { title: 'Équipe :', body: `commissions de ${rates[0] ?? 36} %, ${rates[1] ?? 3} % et ${rates[2] ?? 1} % aux niveaux 1, 2 et 3, uniquement sur le premier dépôt approuvé. Aucun gain d’équipe sur un achat.` },
  { title: 'Retraits :', body: 'minimum 1 500 FCFA, frais de 10 %, avec un produit valide ou un VIP actif.' },
  { title: 'Horaires et traitement :', body: 'de 10 h à minuit (Nigeria, UTC+1), sauf dérogation. Montant réservé, puis versé manuellement après vérification. Fonds restitués en cas de rejet.' },
];

function Contact({ href, label, testId }: { href: string; label: string; testId: string }) {
  const content = <><FaTelegramPlane size={18} aria-hidden="true" /><span>{label}</span></>;
  const props = { className: 'hw-contact hw-telegram', 'data-testid': testId };
  return href
    ? <a {...props} href={href} target="_blank" rel="noopener noreferrer">{content}</a>
    : <Link {...props} href="/support">{content}</Link>;
}

export default function HomeNotification({ onClose }: { onClose: () => void }) {
  const { data: config } = useConfig();
  const site = (config?.site || {}) as Record<string, unknown>;
  const announcements = useGetAnnouncements();
  const items = (announcements.data || []).map(a => ({
    id: String(a.id),
    title: String(a.data?.title ?? '').trim(),
    body: String(a.data?.body ?? '').trim(),
  })).filter(a => a.title || a.body);

  return <Modal portal className="hw-notice" label="Bienvenue chez HONOR" onClose={onClose}>
    <header className="hw-art" aria-label="HONOR">
      <img className="hw-phone hw-phone-light" src={photo('honor/honor-400-lite-crop.png')} alt="" width="165" height="170" />
      <img className="hw-phone hw-phone-dark" src={photo('honor/honor-400-pro-crop.png')} alt="" width="140" height="160" />
    </header>
    <div className="hw-seal" aria-hidden="true">HONOR</div>
    <button type="button" className="hw-close" onClick={onClose} aria-label="Fermer" data-testid="button-close-notification"><X size={18} /></button>
    <div className="hw-copy">
      <p className="hw-promo" data-testid="banner-welcome-promotion">Déposez 3000 et retirer 1700f immédiatement</p>
      <p className="hw-minimum">Recharge minimum : {(config?.min_deposit ?? 3000).toLocaleString('fr-FR')} FCFA.</p>
      <ol className="hw-rules">
        {RULES(config?.rates ?? [36, 3, 1]).map((rule, i) => <li key={rule.title} data-testid={`card-rule-${i + 1}`}><strong>{rule.title}</strong> {rule.body}</li>)}
      </ol>
      {items.map((item, i) => <section className="hw-announcement" key={item.id} data-testid={`card-announcement-${i}`}>
        {item.title && <h2>{item.title}</h2>}{item.body && <p>{item.body}</p>}
      </section>)}
    </div>
    <footer className="hw-footer">
      <div className="hw-contacts">
        <Contact href={https(site.support_url)} label="Service client" testId="link-support-telegram" />
        <Contact href={https(site.telegram_group_url)} label="Groupe Telegram" testId="link-telegram" />
        <Contact href={https(site.telegram_channel_url)} label="Chaîne Telegram" testId="link-telegram-channel" />
      </div>
      <button type="button" className="hw-accept" onClick={onClose} data-testid="button-accept-notification"><Check size={18} aria-hidden="true" />D’accord</button>
    </footer>
  </Modal>;
}

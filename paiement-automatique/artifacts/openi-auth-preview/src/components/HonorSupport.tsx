import type { ComponentProps } from 'react';
import { Send } from 'lucide-react';
import type AthlonSupport from '../pages/AthlonSupport';
import { ErrorBox, Loading, photo } from '../lib/ui';
import { HonorShell } from './HonorShell';

export function secureSupportUrl(value?: string) {
  try { const u = new URL(value || ''); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; }
}
export function HonorContact({ url, label, testId }: { url?: string; label: string; testId: string }) {
  const href = secureSupportUrl(url);
  const content = <><Send className="honor-contact-mark" size={21} /><span>{label}</span><span>›</span></>;
  return href ? <a className="honor-contact" href={href} target="_blank" rel="noopener noreferrer" data-testid={testId}>{content}</a> : <div className="honor-contact" aria-disabled="true" data-testid={testId}>{content}</div>;
}
export default function HonorSupport(p: ComponentProps<typeof AthlonSupport>) {
  return <HonorShell title="Service client">
    {p.loading ? <Loading label="Chargement du service client…" /> : p.error ? <ErrorBox text={p.error} onRetry={p.retry} /> : <>
      <img className="honor-support-photo" src={secureSupportUrl(p.site?.service_image_url) || photo('honor/honor-support-adviser.jpg')} alt="Conseillère du service client" data-testid="img-support-profile" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = photo('honor/honor-support-adviser.jpg'); }} />
      <HonorContact url={p.site?.support_url} label="Service client Telegram" testId="link-support-telegram" />
      <HonorContact url={p.site?.telegram_group_url} label="Groupe Telegram" testId="link-support-group" />
      <HonorContact url={p.site?.telegram_channel_url} label="Chaîne Telegram" testId="link-support-channel" />
      <section className="honor-support-copy">
        <h2 data-testid="text-hours">{p.site?.support_hours || 'Horaires non renseignés'}</h2><p className="honor-muted" style={{ textAlign: 'center' }}>Heures d’ouverture du service client</p>
        <ol><li>Pour toute question, n’hésitez pas à contacter notre service client en ligne. Nous serons ravis de vous aider.</li><li>Veuillez conserver votre mot de passe en lieu sûr et ne le divulguez jamais à personne. Le personnel officiel ne vous le demandera jamais.</li></ol>
      </section>
    </>}
  </HonorShell>;
}

import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, Bell } from 'lucide-react';
import { photo, useTitle } from '../lib/ui';
import { HonorShell } from '../components/HonorShell';
import './secondary.css';

export function SecondaryHeader({ title, back = '/my', profile = false, brandTestId, notificationTestId, profileTestId }: { title: string; back?: string; profile?: boolean; brandTestId?: string; notificationTestId?: string; profileTestId?: string }) {
  return <header className="honor-top" aria-label={title}>
    <Link href={back} className="honor-back" aria-label="Retour" data-testid="link-back"><ArrowLeft size={21} /></Link>
    <h1 data-testid={brandTestId}>{title}</h1>
    <span className="honor-right" style={{ display: 'flex', gap: 8, width: 'auto' }}>
      <Link href="/notifications" aria-label="Notifications" data-testid={notificationTestId || 'button-bell'}><Bell size={20} /></Link>
      {profile && <Link href="/my" aria-label="Mon profil" data-testid={profileTestId}>Moi</Link>}
    </span>
  </header>;
}

export function SecondaryHero({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <section className="honor-secondary-hero">
    <img src={photo('honor/honor-magic7-silver-cutout.png')} alt="" />
    <div><span>{eyebrow}</span><h2>{title}</h2><p>{description}</p></div>
  </section>;
}

export function AthlonSecondary({ title, back = '/my', children, className = '' }: { title: string; back?: string; children: ReactNode; className?: string }) {
  useTitle(title);
  return <HonorShell title={title} back={back} className={`honor-secondary ${className}`}>
      {children}
  </HonorShell>;
}

import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';
import { useTitle } from '../lib/ui';

/** Shared presentation only. Account state and mutations stay in page controllers. */
export function HonorShell({ title, back = '/my', right, children, className = '' }: {
  title: string; back?: string; right?: ReactNode; children: ReactNode; className?: string;
}) {
  useTitle(title);
  return <main className={`honor-page ${className}`}>
    <header className="honor-top">
      <Link href={back} className="honor-back" aria-label="Retour" data-testid="link-back"><ArrowLeft size={21} /></Link>
      <h1>{title}</h1>
      {right && <span className="honor-right">{right}</span>}
    </header>
    {children}
  </main>;
}

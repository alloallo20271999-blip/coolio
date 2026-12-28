import { useEffect, type ReactNode } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { usePayLang } from '../lib/payI18n';
import '../styles/direct-payment.css';
import '../styles/honor-payment-flow.css';

type State = 'form' | 'processing' | 'success' | 'failure';

export function DirectPaymentShell({ children, state = 'form' }: { children: ReactNode; state?: State }) {
  const { lang } = usePayLang();
  const fr = lang === 'fr';
  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => { document.documentElement.lang = previous; };
  }, [lang]);
  // Native document scrolling, not viewport-based scaling: keyboard opening must
  // never shrink the card, its typography, or its inputs.
  useEffect(() => {
    let frame = 0;
    const revealInput = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const active = document.activeElement;
        if (active instanceof HTMLInputElement && active.closest('.athlon-payment')) {
          active.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        }
      });
    };
    window.visualViewport?.addEventListener('resize', revealInput);
    return () => {
      cancelAnimationFrame(frame);
      window.visualViewport?.removeEventListener('resize', revealInput);
    };
  }, []);
  return <main className="athlon-payment sp-live" lang={lang} data-testid="direct-payment-frame" data-state={state}>
    <div className="sp-page">
      <section className={`sp-shell sp-${state}-shell`} aria-label={fr ? 'Paiement HONOR Pay' : 'HONOR Pay payment'}>
        {children}
      </section>
    </div>
  </main>;
}

export function PaymentProvider({ amount, currency = 'XOF' }: { amount: number; currency?: string }) {
  const { lang, setLang } = usePayLang();
  const fr = lang === 'fr';
  return <div className="sp-provider">
    <div className="sp-amount-topline">
      <Link className="sp-back-amount" href="/recharge" data-testid="link-back-amount"><ArrowLeft aria-hidden="true" />{fr ? 'Montant :' : 'Amount:'}</Link>
      <div className="sp-language" role="group" aria-label={fr ? 'Langue' : 'Language'}>
        {(['fr', 'en'] as const).map((locale) => <button key={locale} type="button" lang={locale} aria-pressed={lang === locale}
          onClick={() => setLang(locale)} data-testid={`button-language-${locale}`}>{locale.toUpperCase()}</button>)}
      </div>
    </div>
    <div className="sp-amount-row"><strong data-testid="text-amount"><b>{new Intl.NumberFormat(fr ? 'fr-FR' : 'en-US').format(amount)}</b> {currency}</strong></div>
  </div>;
}

export function PaymentOperators({ operators, selected, disabled, onSelect, label, variant = 'default' }: {
  operators: { id: string; name: string }[]; selected?: string; disabled: boolean;
  onSelect: (id: string) => void; label: string;
  variant?: 'default' | 'direct';
}) {
  return <div className={`sp-operator-grid ${variant === 'direct' ? 'honor-operator-list' : ''}`} role="group" aria-label={label}
    style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.min(3, operators.length))}, minmax(0, 1fr))` }}>
    {operators.map((operator) => {
      const [brand, ...sub] = operator.name.split(' ');
      const tone = /mtn/i.test(brand) ? 'mtn' : /moov/i.test(brand) ? 'moov' : /celti/i.test(brand) ? 'celtiis' : '';
      return <button key={operator.id} type="button" className="sp-operator" disabled={disabled}
        aria-pressed={selected === operator.id} onClick={() => onSelect(operator.id)} data-testid={`operator-${operator.id}`}>
        {variant === 'direct' ? <span className="honor-operator-fullname">{operator.name}</span> : <>
          <span className={`sp-provider-word sp-provider-word-${tone}`}>{brand}</span>
          <span className="sp-operator-name">{sub.join(' ')}</span>
          <span className="sp-operator-check" aria-hidden="true"><ChevronRight /></span>
        </>}
      </button>;
    })}
  </div>;
}

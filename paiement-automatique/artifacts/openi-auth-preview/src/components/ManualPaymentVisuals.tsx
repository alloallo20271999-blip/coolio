import type { Resource } from '@workspace/api-client-react';
import { BASE } from '../lib/ui';
import { norm } from '../lib/channels';
import { str } from '../lib/api';
import { usePayLang } from '../lib/payI18n';

export type CopyKey = 'cName' | 'cAcct' | 'cAmt' | 'cCode';

function CopyGlyph() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>;
}
export function ManualPaymentBanner({ time, operator }: { time: string; operator?: Resource }) {
  const { lang, setLang } = usePayLang();
  return <header className="honor-manual-topbar" aria-label="HONOR Pay">
    <div className="honor-manual-brand">
      {operator ? <OperatorLogo r={operator} /> : <strong>HONOR</strong>}
      {operator && <span>{str(operator.data.operator)}</span>}
    </div>
    {time && <time className="honor-manual-timer" data-testid="text-timer">{time}</time>}
    <div className="honor-manual-languages" role="group" aria-label={lang === 'fr' ? 'Langue' : 'Language'}>
      {(['fr', 'en'] as const).map((locale) => <button key={locale} type="button" lang={locale} aria-pressed={lang === locale}
        onClick={() => setLang(locale)} data-testid={`button-language-${locale}`}>{locale.toUpperCase()}</button>)}
    </div>
  </header>;
}

export function OperatorLogo({ r }: { r: Resource }) {
  const operator = str(r.data.operator);
  const n = norm(operator);
  const url = str(r.data.logo);
  const src = /^https:\/\//.test(url) ? url : n.includes('wave') ? `${BASE}pay/wave-logo.png` : n.includes('mtn') ? `${BASE}pay/mtn-logo.png` : n.includes('moov') ? `${BASE}pay/moov-africa-logo.png` : '';
  const brand = n.includes('mtn') ? ' operator-logo--mtn' : n.includes('moov') ? ' operator-logo--moov' : '';
  if (n.includes('wave')) return <span className="operator-logo operator-logo--wave"><img src={`${BASE}pay/wave-penguin.png`} alt="" /><small>WAVE</small></span>;
  return <span className={`operator-logo${brand}`}>{src ? <img src={src} alt="" /> : <span className="operator-logo-fallback">{operator.slice(0, 12)}</span>}</span>;
}

export function DepositInfoCards({ merchantLabel, accountLabel, amountLabel, merchant, account, amount, rawAmount, copyLabel, onCopy, merchantCode, merchantCodeLabel }: {
  merchantLabel: string;
  accountLabel: string;
  amountLabel: string;
  merchant: string;
  account: string;
  amount: string;
  rawAmount: string;
  copyLabel: string;
  onCopy: (value: string, key: CopyKey) => void | Promise<void>;
  merchantCode?: string;
  merchantCodeLabel?: string;
}) {
  return <div className="deposit-details">
    <div className="deposit-detail-card">
      <span className="deposit-detail-label">{merchantLabel}</span>
      <strong className="deposit-detail-value" data-testid="text-merchant">{merchant}</strong>
      <button className="deposit-copy" type="button" aria-label={`${copyLabel} : ${merchantLabel}`} onClick={() => onCopy(merchant, 'cName')} data-testid="copy-merchant"><CopyGlyph /></button>
    </div>
    <div className="deposit-detail-card">
      <span className="deposit-detail-label">{accountLabel}</span>
      <strong className="deposit-detail-value" data-testid="text-account">{account}</strong>
      <button className="deposit-copy" type="button" aria-label={`${copyLabel} : ${accountLabel}`} onClick={() => onCopy(account, 'cAcct')} data-testid="copy-account"><CopyGlyph /></button>
    </div>
    {merchantCode?.trim() && <div className="deposit-detail-card deposit-merchant-code">
      <span className="deposit-detail-label">{merchantCodeLabel || 'Code marchand'}</span>
      <strong className="deposit-detail-value" data-testid="text-merchant-code">{merchantCode}</strong>
    </div>}
    <div className="deposit-detail-card">
      <span className="deposit-detail-label">{amountLabel}</span>
      <strong className="deposit-detail-value" data-testid="text-amount">{amount}</strong>
      <button className="deposit-copy" type="button" aria-label={`${copyLabel} : ${amountLabel}`} onClick={() => onCopy(rawAmount, 'cAmt')} data-testid="copy-amount"><CopyGlyph /></button>
    </div>
  </div>;
}

import type { ComponentProps } from 'react';
import { Link } from 'wouter';
import { ClipboardList, Contact } from 'lucide-react';
import { useGetCountries } from '@workspace/api-client-react';
import type AthlonRecharge from '../pages/AthlonRecharge';
import { HonorShell } from './HonorShell';
import { ManualDepositList } from './ManualDeposits';
import { ErrorBox, photo } from '../lib/ui';
import '../pages/honor-reference.css';
import { useChannels } from '../lib/channels';

export default function HonorRecharge(p: ComponentProps<typeof AthlonRecharge>) {
  const countries = useGetCountries();
  const manualChannels = useChannels();
  const hasManual = manualChannels.q.isSuccess && manualChannels.list.some(channel => channel.data.country === p.country);
  const referenceCodes = ['+226', '+237', '+235', '+229'];
  const codes = referenceCodes.includes(p.country) ? referenceCodes : [...referenceCodes, p.country];
  const labels: Record<string, string> = { '+226': 'Burkina Faso', '+237': 'Cameroun', '+235': 'Tchad', '+229': 'Bénin' };
  return <HonorShell title="Recharge" back="/home" right={<Link href="/recharge/history" aria-label="Historique de recharge" data-testid="link-recharge-history"><ClipboardList size={23} /></Link>}>
    <div className="honor-recharge-hero honor-recharge-reference-hero" aria-hidden="true"><img src={photo('honor/premium/honor-blue-bloom.webp')} alt="" /></div>
    <Link className="honor-recharge-note" href="/recharge/proof" data-testid="link-recharge-proof">Si votre recharge est retardée pendant une longue période, soumettez une preuve ici</Link>
    <div className="honor-presets">{[3000, 10000, 40000, 100000, 200000].filter(v => v >= p.min && v <= p.max).map(v => <button className={Number(p.amount) === v ? 'selected' : ''} type="button" aria-pressed={Number(p.amount) === v} onClick={() => p.onAmountChange(String(v))} data-testid={`chip-${v}`} key={v}>{v}</button>)}</div>
    <div className="honor-recharge-input honor-field"><label htmlFor="honor-amount">Autre montant</label><input className="honor-input" id="honor-amount" inputMode="numeric" autoComplete="off" value={p.amount} onChange={e => p.onAmountChange(e.target.value)} data-testid="input-amount" placeholder={String(p.min)} aria-describedby="honor-amount-help" />
      <p className="sr-only" id="honor-amount-help">Entre {p.min} et {p.max} FCFA.</p>
      {p.amount && !p.valid && <p className="honor-error" role="alert">Le montant doit être compris entre {p.min.toLocaleString('fr-FR')} et {p.max.toLocaleString('fr-FR')} FCFA.</p>}
    </div>
    {p.configError && <ErrorBox text={`Configuration indisponible : ${p.configError}`} onRetry={p.retryConfig} />}
    <section className="honor-blue-section"><h2 style={{ fontSize: 14, fontWeight: 500 }}>Canal de recharge</h2>
      <div className="honor-channels honor-reference-countries" aria-label="Pays du compte">{codes.map(code => <div className={code === p.country ? 'active honor-country-tile' : 'honor-country-tile'} key={code} aria-label={`${labels[code] || countries.data?.find(c => c.code === code)?.name || code}${code === p.country ? ' : pays du compte' : ' : indisponible pour ce compte'}`} data-testid={`country-${code}`}><Contact size={28} strokeWidth={2.2} aria-hidden="true" /><span>{labels[code] || countries.data?.find(c => c.code === code)?.name || code}</span></div>)}</div>
      <p className="sr-only">Les opérateurs proposés à l’étape suivante correspondent au pays de votre compte.</p>
      <button type="button" className="honor-button" disabled={!p.valid || !!p.configError} onClick={p.onContinue} data-testid="button-continue">Confirmer</button>
      {hasManual && <button className="honor-button" style={{ marginTop: 10, width: 'auto' }} type="button" disabled={!p.valid || !!p.configError} onClick={p.onManual} data-testid="button-manual-payment">{p.country === '+225' ? 'Payer par Wave' : 'Paiement manuel'}</button>}
      {manualChannels.q.isError && <p role="alert" style={{ fontSize: 12 }}>Moyens manuels indisponibles. <button type="button" onClick={() => manualChannels.q.refetch()}>Réessayer</button></p>}
      {p.draftError && <p className="honor-error" role="alert" data-testid="status-draft-error">{p.draftError}</p>}
      <ol><li>Le montant minimum de recharge est de {p.min.toLocaleString('fr-FR')} FCFA.</li><li>Veuillez utiliser les coordonnées les plus récentes pour chaque recharge afin d’éviter des informations expirées.</li><li>Veuillez lire attentivement les instructions de la plateforme de paiement et les suivre scrupuleusement. Votre solde n’est crédité qu’après confirmation vérifiée.</li></ol>
    </section>
    <section style={{ padding: 16 }}><ManualDepositList limit={3} hideWhenEmpty /><Link href="/support" data-testid="link-support">Service client</Link></section>
  </HonorShell>;
}

import { useState, type ComponentProps } from 'react';
import { Link } from 'wouter';
import { Eye, EyeOff } from 'lucide-react';
import type AthlonLogin from '../pages/AthlonLogin';
import type AthlonRegister from '../pages/AthlonRegister';
import { ErrorBox } from '../lib/ui';
import { useConfig } from '../lib/session';

type LoginProps = ComponentProps<typeof AthlonLogin>;
type RegisterProps = ComponentProps<typeof AthlonRegister>;
type SharedProps = Pick<LoginProps, 'countries' | 'countriesLoading' | 'countriesError' | 'retryCountries' | 'selectedCountry' | 'setCountry' | 'phone' | 'setPhone' | 'errors' | 'serverError'>;

function PhoneField(p: SharedProps) {
  return <>
    <div className="honor-phone-row">
      <span className="honor-country-wrap"><select className="honor-country" aria-label="Indicatif du pays" value={p.selectedCountry?.code || ''} onChange={e => p.setCountry(e.target.value)} disabled={!p.countries.length} data-testid="select-country">
        {p.countries.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
      </select></span>
      <input className="honor-input" type="tel" inputMode="numeric" autoComplete="tel-national" aria-label="Numéro de téléphone" placeholder="Saisir le numéro de téléphone" value={p.phone} onChange={e => p.setPhone(e.target.value.replace(/\D/g, ''))} aria-invalid={!!p.errors.phone} aria-describedby={p.errors.phone ? 'honor-phone-error' : undefined} data-testid="input-phone" />
    </div>
    {p.errors.phone && <p className="honor-error" id="honor-phone-error" role="alert">{p.errors.phone}</p>}
  </>;
}
function Secret({ value, onChange, label, autoComplete, error, testId }: {
  value: string; onChange: (v: string) => void; label: string; autoComplete: string; error?: string; testId: string;
}) {
  const [visible, setVisible] = useState(false);
  return <div>
    <div className="honor-secret">
      <input className="honor-input" type={visible ? 'text' : 'password'} autoComplete={autoComplete} maxLength={256} aria-label={label} placeholder={label} value={value} onChange={e => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${testId}-error` : undefined} data-testid={testId} />
      <button className="honor-eye" type="button" onClick={() => setVisible(!visible)} aria-label={visible ? `Masquer : ${label}` : `Afficher : ${label}`} aria-pressed={visible} data-testid={`button-toggle-${testId}`}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button>
    </div>
    {error && <p className="honor-error" id={`${testId}-error`} role="alert">{error}</p>}
  </div>;
}
function Feedback(p: SharedProps) {
  return <>
    {p.countriesLoading && <p role="status">Chargement des pays…</p>}
    {p.countriesError && <ErrorBox text={`Pays indisponibles : ${p.countriesError}`} onRetry={p.retryCountries} />}
    {p.serverError && <p className="honor-error" role="alert" data-testid="status-auth-error">{p.serverError}</p>}
  </>;
}
export function HonorLogin(p: LoginProps) {
  const config = useConfig();
  const support = config.data?.site?.support_url;
  const secureSupport = support && /^https:\/\//i.test(support) ? support : undefined;
  return <main className="honor-page honor-login" data-testid="page-honor-login"><section className="honor-login-inner">
    <h1 className="honor-wordmark">HONOR</h1>
    <nav className="honor-tabs" aria-label="Accès au compte"><Link className="active" href="/login" aria-current="page" data-testid="tab-login">Se connecter</Link><Link href={p.registrationHref} data-testid="link-switch">S’inscrire</Link></nav>
    <form onSubmit={p.onSubmit} noValidate aria-label="Connexion">
      <PhoneField {...p} />
      <Secret value={p.password} onChange={p.setPassword} label="Veuillez définir le mot de passe de connexion" autoComplete="current-password" error={p.errors.pw} testId="input-pw" />
      <div className="honor-auth-options">
        <label><input type="checkbox" checked={p.remember} onChange={e => p.setRemember(e.target.checked)} data-testid="check-remember" />Rester connecté</label>
        {secureSupport ? <a href={secureSupport} target="_blank" rel="noreferrer" data-testid="link-password-help">Mot de passe oublié ?</a> : <Link href="/support" data-testid="link-password-help">Mot de passe oublié ?</Link>}
      </div>
      <Feedback {...p} />
      <button className="honor-login-submit" type="submit" disabled={p.pending || !p.selectedCountry} aria-busy={p.pending} data-testid="button-submit">{p.pending ? 'Patientez…' : 'Autoriser'}</button>
    </form>
  </section></main>;
}
export function HonorRegister(p: RegisterProps) {
  return <main className="honor-page honor-login" data-testid="page-honor-register"><section className="honor-login-inner">
    <h1 className="honor-wordmark">HONOR</h1>
    <nav className="honor-tabs" aria-label="Accès au compte"><Link href="/login" data-testid="link-switch">Se connecter</Link><Link className="active" href="/register" aria-current="page" data-testid="tab-register">S’inscrire</Link></nav>
    <form onSubmit={p.onSubmit} noValidate aria-label="Inscription">
      <PhoneField {...p} />
      <Secret value={p.password} onChange={p.setPassword} label="Mot de passe" autoComplete="new-password" error={p.errors.pw} testId="input-pw" />
      <Secret value={p.confirmation} onChange={p.setConfirmation} label="Confirmer le mot de passe" autoComplete="new-password" error={p.errors.pw2} testId="input-pw2" />
      <input className="honor-input" aria-label="Code d’invitation facultatif" placeholder="Code d’invitation (facultatif)" value={p.referral} onChange={e => p.setReferral(e.target.value)} autoComplete="off" data-testid="input-referral" />
      <Feedback {...p} />
      <button className="honor-login-submit" type="submit" disabled={p.pending || !p.selectedCountry} aria-busy={p.pending} data-testid="button-submit">{p.pending ? 'Patientez…' : 'S’inscrire'}</button>
    </form>
  </section></main>;
}

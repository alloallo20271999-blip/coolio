import { useEffect, useState, type FormEvent } from 'react';
import { Camera } from 'lucide-react';
import { Link } from 'wouter';
import { HonorShell } from '../components/HonorShell';
import { HonorContact } from '../components/HonorSupport';
import { useConfig } from '../lib/session';

/** This page prepares a file share; it never records or confirms a payment. */
export default function HonorProof() {
  const config = useConfig();
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    setError(''); setMessage('');
    if (!/^\+?\d{6,18}$/.test(phone) || !Number.isSafeInteger(Number(amount)) || Number(amount) <= 0 || !file) {
      setError('Renseignez un numéro de portefeuille valide, un montant entier et une image de la preuve.'); return;
    }
    const payload: ShareData = { title: 'Problème de recharge', text: `Portefeuille payeur : ${phone}\nMontant : ${amount} FCFA\nMerci de vérifier cette recharge.`, files: [file] };
    if (!navigator.canShare?.(payload) || !navigator.share) {
      setError('Le partage de fichiers n’est pas disponible sur ce navigateur. Contactez le service client ci-dessous et joignez votre preuve directement à votre message.'); return;
    }
    setPending(true);
    try {
      await navigator.share(payload);
      setMessage('Menu de partage fermé. Vérifiez l’envoi dans votre messagerie : cette page ne confirme ni la réception de la preuve ni le paiement.');
    } catch (e) {
      setError(e instanceof Error && e.name === 'AbortError' ? 'Partage annulé. Aucune preuve n’a été enregistrée dans l’application.' : 'Impossible de partager la preuve. Contactez le service client ci-dessous.');
    } finally { setPending(false); }
  };
  return <HonorShell title="Problème de recharge" back="/recharge">
    <form className="honor-proof-form" onSubmit={submit} noValidate>
      <div className="honor-field"><label htmlFor="proof-wallet">* Numéro de portefeuille</label><input className="honor-input" id="proof-wallet" type="tel" inputMode="tel" autoComplete="off" placeholder="Entrez votre numéro de portefeuille de paiement" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d+]/g, ''))} disabled={pending} data-testid="input-wallet" /></div>
      <div className="honor-field"><label htmlFor="proof-amount">* Montant de la recharge</label><input className="honor-input" id="proof-amount" inputMode="numeric" autoComplete="off" placeholder="0" value={amount} onChange={e => setAmount(e.target.value.replace(/\D/g, '').slice(0, 12))} disabled={pending} data-testid="input-proof-amount" /></div>
      <div className="honor-field"><label htmlFor="proof-file">* Certificat de recharge</label><label className="honor-upload" htmlFor="proof-file">{preview ? <img src={preview} alt="Aperçu de la preuve sélectionnée" style={{ maxHeight: 100, maxWidth: '100%', objectFit: 'contain' }} /> : <><Camera size={22} /><span>Cliquez pour télécharger</span></>}<input id="proof-file" type="file" accept="image/jpeg,image/png,image/webp" disabled={pending} data-testid="input-proof-file" style={{ width: '100%', fontSize: 12 }} onChange={e => {
        const selected = e.target.files?.[0]; setError(''); setMessage('');
        if (selected && (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) || selected.size > 5 * 1024 * 1024)) { setFile(null); e.target.value = ''; setError('Choisissez une image JPG, PNG ou WebP de 5 Mo maximum.'); } else setFile(selected || null);
      }} /></label></div>
      {error && <p className="honor-error" role="alert" data-testid="status-proof-error">{error}</p>}
      {message && <p role="status" data-testid="status-proof-share">{message}</p>}
      <button className="honor-button" style={{ background: '#2189ee', color: 'white', marginTop: 18 }} type="submit" disabled={pending} data-testid="button-submit-proof">{pending ? 'Partage…' : 'Soumettre'}</button>
      <p className="honor-muted" style={{ lineHeight: 1.5, marginTop: 18 }}>Ce bouton ouvre le menu de partage de votre appareil. Choisissez votre messagerie et le service client indiqué ci-dessous. Aucun fichier n’est stocké par cette page et votre solde ne sera jamais crédité sur la seule base d’une preuve.</p>
      <p className="honor-muted">Si une recharge n’est pas arrivée après 20 minutes, transmettez votre numéro de portefeuille payeur, le montant et votre certificat de dépôt.</p>
    </form>
    <HonorContact url={config.data?.site?.support_url} label="Service client" testId="link-proof-support" />
    <Link href="/recharge/history" style={{ display: 'block', textAlign: 'center', padding: 16 }} data-testid="link-proof-history">Consulter l’état de mes recharges</Link>
  </HonorShell>;
}

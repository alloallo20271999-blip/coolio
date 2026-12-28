import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, History, Smartphone, X } from 'lucide-react';
import {
  getGetPaymentRequestQueryKey, getGetPaymentRequestsQueryKey, getGetSonaraOperatorsQueryKey,
  useCreatePaymentRequest, useGetCountries, useGetPaymentRequest, useGetPaymentRequests, useGetSonaraOperators, useRetryPaymentRequest,
  type PaymentRequest,
} from '@workspace/api-client-react';
import '../styles/payment.css';
import { useTitle } from '../lib/ui';
import { useAccount } from '../lib/session';
import { clearDraft, loadDraft, refreshAll, writeDraft } from '../lib/idem';
import { uuid, errMsg, errStatus } from '../lib/api';
import { dialCode } from '../lib/channels';
import { DirectPaymentShell, PaymentOperators, PaymentProvider } from '../components/DirectPaymentShell';
import { usePayLang, type PayLang } from '../lib/payI18n';
import { paymentReference } from '../lib/paymentReference';
import { findSubmittedPayment } from '../lib/directPaymentResume';

const POLL_MS = 5000; const POLL_MAX = 180_000;
const PAYNORA_POLL_MS = 10_000;
const OPEN = ['pending', 'processing', 'settling', 'unknown', 'otp_required'];
const POLLING = ['pending', 'processing', 'settling', 'unknown'];

function initiationIssue(code: string | null | undefined, lang: PayLang) {
  const messages: Record<string, [string, string]> = {
    provider_rejected: ['Le service de paiement a refusé la demande. Aucun envoi de prompt n’a été confirmé.', 'The payment service rejected the request. Delivery of a phone prompt has not been confirmed.'],
    provider_validation: ['Le service de paiement a refusé les informations envoyées. Contactez le service client pour vérifier le numéro et l’opérateur.', 'The payment service rejected the submitted details. Contact support to check the number and operator.'],
    provider_authentication: ['La connexion au service de paiement a été refusée. Le service client doit vérifier la configuration.', 'The connection to the payment service was refused. Support must check the configuration.'],
    provider_rate_limited: ['Le service de paiement limite temporairement les demandes. Patientez avant de relancer.', 'The payment service is temporarily limiting requests. Wait before retrying.'],
    provider_unavailable: ['Le service de paiement est temporairement indisponible. Aucun envoi de prompt n’a été confirmé.', 'The payment service is temporarily unavailable. Delivery of a phone prompt has not been confirmed.'],
    network_uncertain: ['La connexion a été interrompue. L’envoi du prompt n’est pas confirmé ; relancez uniquement cette même demande.', 'The connection was interrupted. Prompt delivery is unconfirmed; retry only this same request.'],
    integration_key_changed: ['La configuration de paiement a changé. Vous pouvez relancer cette demande après confirmation, uniquement si vous n’avez pas déjà été prélevé.', 'The payment configuration has changed. You may retry this request after confirmation, only if you have not already been charged.'],
    saspay_key_changed: ['Cette demande doit être vérifiée par le service client avant toute nouvelle tentative.', 'Support must check this request before another attempt.'],
    paynora_key_changed: ['La configuration a changé. Le service client doit vérifier cette demande avant tout nouvel essai.', 'The configuration changed. Support must check this request before another attempt.'],
    paynora_test_mode: ['Le prestataire est en mode test : aucun prélèvement ni crédit réel n’a été effectué.', 'The provider is in test mode: no real debit or credit was made.'],
    paynora_merchant_not_ready: ['Le compte marchand ou ce réseau n’est pas encore activé. Contactez le service client.', 'The merchant account or this network is not activated yet. Contact support.'],
    paynora_order_or_tariff_conflict: ['Le prestataire demande une vérification de la commande ou des tarifs marchands. Contactez le service client avant tout nouvel essai.', 'The provider requires an order or merchant tariff check. Contact support before another attempt.'],
    paynora_verification_incomplete: ['Le paiement n’est pas encore confirmé par une transaction vérifiable. Aucun crédit n’a été appliqué.', 'The payment has no verifiable confirmed transaction yet. No credit was applied.'],
    paynora_payment_not_found: ['Le prestataire ne retrouve pas cette demande avec la configuration actuelle. Contactez le service client.', 'The provider cannot find this request with the current configuration. Contact support.'],
    invalid_customer: ['Le prestataire n’a pas accepté cette demande. Contactez le service client avant de réessayer.', 'The provider did not accept this request. Contact support before retrying.'],
    no_route_available: ['Ce réseau est momentanément indisponible chez le prestataire.', 'This network is temporarily unavailable at the provider.'],
    otp_confirmation_failed: ['Le code n’a pas été confirmé. Vérifiez-le avant de réessayer.', 'The code was not confirmed. Check it before retrying.'],
  };
  return code && messages[code] ? messages[code][lang === 'fr' ? 0 : 1] : null;
}

const D = {
  fr: {
    title: 'Paiement direct', sub: 'Paiement Mobile Money direct', amount: 'Montant du paiement', pick: 'Sélectionnez le mode de paiement :',
    group: 'Opérateur de paiement', phone: 'Numéro Mobile Money qui paiera', phonePh: 'Votre numéro', phoneBad: 'Saisissez un numéro valide', noOp: 'Choisissez un opérateur.',
    pay: 'Recevoir la demande', paying: 'Envoi…', explicit: 'Demande indépendante : ne continuez pas si vous avez déjà été prélevé.',
    stepPhone: 'Numéro de téléphone', stepConfirm: 'Informations de confirmation', stepDone: 'Paiement terminé', continue: 'Suivant', confirm: 'Informations de confirmation',
    confirmPrompt: 'Confirmez ces informations, puis validez la demande sur votre téléphone. Aucun crédit sans confirmation du paiement.', backStep: 'Retour', cancel: 'Annuler avant paiement',
    submitted: 'Demande envoyée', submittedText: 'La requête a été envoyée. Son traitement reste en attente de confirmation.', later: 'Vérifier plus tard',
    newPayment: 'Nouveau paiement séparé', newPaymentWarning: 'La demande précédente reste dans votre historique et peut encore aboutir. Un nouveau paiement peut entraîner un autre prélèvement. Continuez uniquement si vous souhaitez vraiment créer une demande indépendante.', newPaymentConfirm: 'Créer un paiement séparé', cancelNew: 'Annuler',
    loadingOps: 'Chargement des opérateurs…', opsDown: 'Opérateurs indisponibles.', retry: 'Réessayer', manual: 'Payer manuellement à la place', direct: 'Paiement direct',
    missing: 'Montant introuvable ou brouillon expiré (20 minutes).', back: 'Retour à Recharger', storage: "Le stockage de session est indisponible. L'opération est bloquée pour éviter les doublons. Autorisez le stockage puis réessayez.",
    st_pending: 'En attente de votre validation', st_processing: 'Paiement en cours de traitement', st_settling: 'Confirmation du paiement en cours', st_unknown: 'Envoi non confirmé', st_otp_required: 'Code de confirmation requis',
    st_review: 'En cours de vérification', st_failed: 'Paiement échoué', st_ok: 'Paiement crédité', st_verify: 'Paiement reçu, crédit en cours de vérification',
    ref: 'Réf.', ussd: 'Code à composer', waitHint: 'Confirmez sur votre téléphone. Cette page se met à jour toute seule.', timeout: 'La vérification automatique est arrêtée. Vérifiez à nouveau quand vous voulez.',
    check: 'Vérifier maintenant', checking: 'Vérification…', otpLabel: 'Code OTP reçu (pas votre code PIN)', otpSend: 'Envoyer le code', otpNote: 'Ne saisissez jamais votre code PIN ici.',
    safeRetry: 'Relancer la demande', safeNote: 'Aucune référence du prestataire reçue. L’envoi du prompt n’est pas confirmé. La relance conserve le même identifiant de demande.',
    requestRef: 'Référence de demande :', rotationTitle: 'Confirmez l’envoi de la demande', rotationRetry: 'Confirmer et envoyer la demande',
    rotationConfirm: 'En confirmant ci-dessous, vous autorisez l’envoi de cette demande avec la configuration actuelle. Cela peut déclencher un nouveau prélèvement. Ne confirmez pas si vous avez déjà été prélevé pour cette demande.',
    rotationCancel: 'Ne pas relancer — retour à la recharge',
    uncertain: 'La réponse du serveur a été perdue. Votre demande peut exister : vérifiez-la de façon sûre (même demande, aucun doublon).', verifySame: 'Vérifier la même demande',
    reviewMsg: "Votre paiement est en vérification. Contactez le service client ; aucune nouvelle charge ne sera faite.", support: 'Contacter le service client',
    failedMsg: "Le paiement n'a pas abouti. Vous pouvez en lancer un nouveau.", again: 'Nouveau paiement', okMsg: 'Votre solde a été crédité.', history: 'Voir l\'historique', home: 'Retour à Recharger',
    redirect: 'Redirection vers l’accueil dans 10 secondes.',
    err: 'Une erreur est survenue. Cela ne confirme pas un échec : vous pouvez réessayer sans risque de doublon.', loadErr: 'Statut indisponible pour le moment.', locked: 'Un paiement est en cours : les champs sont verrouillés.',
    waveManual: 'Pour Wave Côte d’Ivoire : choisissez le paiement manuel.',
  },
  en: {
    title: 'Direct payment', sub: 'Direct Mobile Money payment', amount: 'Payment amount', pick: 'Select a payment method:',
    group: 'Payment operator', phone: 'Mobile Money number that will pay', phonePh: 'Your number', phoneBad: 'Enter a valid number', noOp: 'Choose an operator.',
    pay: 'Receive payment request', paying: 'Sending…', explicit: 'Independent request: do not continue if you have already been charged.',
    stepPhone: 'Phone number', stepConfirm: 'Confirmation information', stepDone: 'Payment complete', continue: 'Next', confirm: 'Confirmation information',
    confirmPrompt: 'Confirm these details, then approve the request on your phone. No credit is applied without payment confirmation.', backStep: 'Back', cancel: 'Cancel before payment',
    submitted: 'Request sent', submittedText: 'The request was sent. Processing is awaiting confirmation.', later: 'Check later',
    newPayment: 'New separate payment', newPaymentWarning: 'The previous request remains in your history and may still complete. A new payment may result in another charge. Continue only if you really want an independent request.', newPaymentConfirm: 'Create a separate payment', cancelNew: 'Cancel',
    loadingOps: 'Loading operators…', opsDown: 'Operators unavailable.', retry: 'Retry', manual: 'Pay manually instead', direct: 'Direct payment',
    missing: 'Amount not found or draft expired (20 minutes).', back: 'Back to Top up', storage: 'Session storage is unavailable. The operation is blocked to prevent duplicates. Allow storage, then retry.',
    st_pending: 'Waiting for your approval', st_processing: 'Payment is being processed', st_settling: 'Confirming payment', st_unknown: 'Submission not confirmed', st_otp_required: 'Confirmation code required',
    st_review: 'Under review', st_failed: 'Payment failed', st_ok: 'Payment credited', st_verify: 'Payment received, credit being verified',
    ref: 'Ref.', ussd: 'Code to dial', waitHint: 'Approve on your phone. This page updates by itself.', timeout: 'Automatic checking has stopped. Check again whenever you like.',
    check: 'Check now', checking: 'Checking…', otpLabel: 'OTP you received (not your PIN)', otpSend: 'Send code', otpNote: 'Never enter your PIN here.',
    safeRetry: 'Retry this request', safeNote: 'No provider reference received. Prompt delivery is unconfirmed. Retrying keeps the same request identifier.',
    requestRef: 'Request reference:', rotationTitle: 'Confirm sending the request', rotationRetry: 'Confirm and send the request',
    rotationConfirm: 'By confirming below, you authorize sending this request with the current configuration. This may trigger a new charge. Do not confirm if you have already been charged for this request.',
    rotationCancel: 'Do not retry — return to recharge',
    uncertain: 'The server reply was lost. Your request may exist: verify it safely (same request, no duplicate).', verifySame: 'Verify the same request',
    reviewMsg: 'Your payment is under review. Contact support; no new charge will be made.', support: 'Contact support',
    failedMsg: 'The payment did not go through. You can start a new one.', again: 'New payment', okMsg: 'Your balance has been credited.', history: 'View history', home: 'Back to Top up',
    redirect: 'Returning to the home page in 10 seconds.',
    err: 'Something went wrong. This does not confirm a failure: you can retry with no risk of duplicates.', loadErr: 'Status unavailable for now.', locked: 'A payment is in progress: fields are locked.',
    waveManual: 'For Wave Côte d’Ivoire, choose manual payment.',
  },
} satisfies Record<PayLang, Record<string, string>>;

const isOk = (r?: PaymentRequest | null) => !!r && r.status === 'successful' && !!r.credited_at;
const currencyFor = (prefix: string) => prefix === '+237' || prefix === '+235' ? 'XAF' : 'XOF';
const money = (amount: number, currency: string, locale: string) => `${new Intl.NumberFormat(locale).format(amount)} ${currency}`;

export function DirectPay() {
  const { lang } = usePayLang(); const t = D[lang]; useTitle(t.title);
  const [, navigate] = useLocation();
  const a = useAccount(); const qc = useQueryClient();
  const loaded = useMemo(() => loadDraft(a.id), [a.id]); const draft = loaded.draft;
  const [clientRequestId, setClientRequestId] = useState(() => draft?.direct_request_id || uuid());
  const opsQ = useGetSonaraOperators({ query: { queryKey: getGetSonaraOperatorsQueryKey(), staleTime: 10_000, refetchInterval: 15_000 } });
  const countries = useGetCountries();
  const listQ = useGetPaymentRequests({ query: { queryKey: getGetPaymentRequestsQueryKey(), refetchOnMount: 'always' } });
  const create = useCreatePaymentRequest(); const retry = useRetryPaymentRequest();
  const c = countries.data?.find((x) => x.code === a.country);
  const prefix = dialCode(c?.code || a.country);
  // The authenticated endpoint already scopes the catalog to this account.
  // Provider ISO codes (e.g. BJ) must not be compared to dial codes (+229).
  const ops = opsQ.data ?? [];
   const [sel, setSel] = useState(''); const [phone, setPhone] = useState((draft?.payer_phone || '').replace(prefix, ''));
   const [stage, setStage] = useState<'operator' | 'phone' | 'confirm'>('operator');
   const [confirmedPayment, setConfirmedPayment] = useState<{ operatorId: string; operatorName: string; phone: string; amount: number } | null>(null);
  const [tracked, setTracked] = useState<string | null>(null);
  const [otp, setOtp] = useState(''); const [err, setErr] = useState(''); const [timedOut, setTimedOut] = useState(false);
  const [preOtp, setPreOtp] = useState('');
  const [showConfirmationOtp, setShowConfirmationOtp] = useState(false);
  const [uncertain, setUncertain] = useState<{ amount: number; operator: string; payer_phone: string; otp?: string } | null>(null);
  const busy = useRef(false); const timedRef = useRef(false); timedRef.current = timedOut;
  const done = useRef<string | null>(null);

  // Only resume an already submitted checkout after reload / lost response.
  // Choosing an amount alone must keep the operator/phone form visible.
  useEffect(() => {
    if (tracked || !draft || !listQ.data) return;
    const m = findSubmittedPayment(draft?.direct_request_id === clientRequestId ? draft : null, listQ.data);
    if (m) { setTracked(m.id); setSel(m.operator); setPhone(m.payer_phone.replace(prefix, '')); setUncertain(null); }
  }, [listQ.data, tracked, draft, prefix, clientRequestId]);

  const one = useGetPaymentRequest(tracked ?? '', { query: {
    enabled: !!tracked, queryKey: getGetPaymentRequestQueryKey(tracked ?? ''),
    refetchInterval: (q) => { const d = q.state.data as PaymentRequest | undefined; return d && d.reference && !timedRef.current && (POLLING.includes(d.status) || (d.status === 'successful' && !d.credited_at)) ? (d.provider === 'paynora' ? PAYNORA_POLL_MS : POLL_MS) : false; },
  } });
  const req = (tracked ? (one.data ?? listQ.data?.find((r) => r.id === tracked)) : undefined) as PaymentRequest | undefined;
  const polling = !!req && !!req.reference && (POLLING.includes(req.status) || (req.status === 'successful' && !req.credited_at));
  // The provider may require a hosted page instead of a phone push. Only a
  // server-validated URL is used; a return/reload must not create a redirect loop.
  useEffect(() => {
    if (!req?.checkout_url || !['saspay', 'paynora'].includes(req.provider || '') || !OPEN.includes(req.status)) return;
    const key = `honor:checkout-visited:${req.id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
      window.location.assign(req.checkout_url);
    } catch { /* Keep the explicit continuation link when storage/navigation is blocked. */ }
  }, [req?.id, req?.checkout_url, req?.provider, req?.status]);

  useEffect(() => {
    if (!polling) return; setTimedOut(false);
    const h = setTimeout(() => setTimedOut(true), POLL_MAX);
    return () => clearTimeout(h);
  }, [polling, tracked]);

  // Known success: clear exact draft + idem once, refresh account/history.
  useEffect(() => {
    if (!req || !isOk(req) || done.current === req.id) return;
    done.current = req.id; clearDraft(a.id); refreshAll(qc);
  }, [req, a.id, qc]);

  // Start once per final result, not on every query refresh or language change.
  // Retrying or leaving the page cancels the redirect.
  const terminalRequestId = req && (isOk(req) || req.status === 'failed') ? req.id : null;
  useEffect(() => {
    if (!terminalRequestId) return;
    const timer = setTimeout(() => navigate('/home'), 10_000);
    return () => clearTimeout(timer);
  }, [terminalRequestId, navigate]);

  const unresolved = (!!req && !isOk(req) && req.status !== 'failed') || !!uncertain || create.isPending || retry.isPending || (!!tracked && !req) || !listQ.isSuccess || listQ.isFetching;
  const chosen = ops.find((o) => o.id === sel);
  useEffect(() => {
    if (stage !== 'operator' && !chosen && !tracked) {
      setStage('operator');
      setConfirmedPayment(null);
      setErr(t.noOp);
    }
  }, [stage, chosen, tracked, t.noOp]);

  const storageMsg = (e: unknown) => (e instanceof Error && /stockage/i.test(e.message) ? t.storage : t.err);
  const post = (body: { amount: number; operator: string; payer_phone: string; otp?: string }) => {
    if (busy.current) return; busy.current = true; setErr('');
    let client_request_id: string;
    try {
      client_request_id = clientRequestId;
      if (draft) writeDraft(a.id, { ...draft, direct_request_id: clientRequestId, payer_phone: body.payer_phone, direct_operator: body.operator });
    } catch (e) { busy.current = false; return setErr(storageMsg(e)); }
    create.mutate({ data: { ...body, client_request_id } }, {
      onSuccess: (r) => { busy.current = false; setPreOtp(''); setUncertain(null); qc.setQueryData(getGetPaymentRequestQueryKey(r.id), r); setTracked(r.id); listQ.refetch(); },
      onError: (error) => {
        qc.invalidateQueries({ queryKey: getGetSonaraOperatorsQueryKey() });
        busy.current = false;
        if ([400, 422].includes(errStatus(error) ?? 0)) {
          setUncertain(null); setStage('phone'); setErr(errMsg(error)); return;
        }
        setUncertain(body); setErr(t.err);
      },
    });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault(); if (!draft || unresolved) return; setErr('');
    const digits = phone.replace(/\D/g, '');
    if (!chosen) return setErr(t.noOp);
    if (chosen.otp_required && !/^[0-9A-Za-z-]{3,16}$/.test(preOtp.trim())) {
      return setErr(lang === 'fr' ? 'Entrez le code de paiement à usage unique demandé par cet opérateur.' : 'Enter the one-time payment code required by this operator.');
    }
    if (!digits || (c?.length && digits.length !== c.length) ||
      (prefix === '+229' && (digits.length !== 10 || !digits.startsWith('01')))) return setErr(t.phoneBad);
    try {
      writeDraft(a.id, { ...draft, direct_operator: chosen.id, payer_phone: `${prefix}${digits}` });
    } catch (error) {
      return setErr(storageMsg(error));
    }
    setPhone(digits);
    setConfirmedPayment({ operatorId: chosen.id, operatorName: chosen.name, phone: `${prefix}${digits}`, amount: draft.amount });
    setStage('confirm');
  };
  const sendRequest = () => {
    if (!confirmedPayment || unresolved || busy.current) return;
    if (!chosen || chosen.id !== confirmedPayment.operatorId) {
      setStage('operator');
      setConfirmedPayment(null);
      setErr(t.noOp);
      return;
    }
    post({ amount: confirmedPayment.amount, operator: confirmedPayment.operatorId, payer_phone: confirmedPayment.phone,
      ...(chosen.otp_required ? { otp: preOtp.trim() } : {}) });
  };
  const doRetry = (withOtp: boolean) => {
    if (!req || busy.current) return;
    const rotation = !withOtp && !req.reference && req.error_code === 'integration_key_changed';
    busy.current = true; setErr('');
    const data = withOtp ? { otp: otp.trim() } : rotation ? { confirm_key_rotation: true } : {}; setOtp('');
    retry.mutate({ id: req.id, data }, {
      onSuccess: (r) => { busy.current = false; qc.setQueryData(getGetPaymentRequestQueryKey(r.id), r); listQ.refetch(); },
      onError: () => { busy.current = false; setErr(t.err); },
    });
  };
  const again = () => {
    if (!draft || busy.current) return;
    const nextId = uuid();
    try { writeDraft(a.id, { amount: draft.amount, created_at: Date.now(), direct_request_id: nextId }); }
    catch (e) { setErr(storageMsg(e)); return; }
    setClientRequestId(nextId); setTracked(null); setStage('operator'); setSel(''); setPhone(''); setConfirmedPayment(null);
    setUncertain(null); setErr(''); setOtp('');
    setPreOtp(''); setShowConfirmationOtp(false);
  };

  if (!draft) return <DirectPaymentShell><div role="alert"><p>{loaded.error ? t.storage : t.missing}</p>
    <Link className="sp-return-link" href="/recharge"><ArrowLeft aria-hidden="true" />{t.back}</Link></div></DirectPaymentShell>;
  if (opsQ.isLoading && !req && !tracked && !uncertain) return <DirectPaymentShell><div className="sp-status-panel" role="status" aria-label={t.loadingOps}>
    <div className="sp-ring" aria-hidden="true"><span /></div><p>{t.loadingOps}</p></div></DirectPaymentShell>;
  if (opsQ.isError && !req && !tracked && !uncertain) return <DirectPaymentShell><p role="alert">{t.opsDown}</p>
    <button type="button" className="sp-primary" onClick={() => opsQ.refetch()}>{t.retry}</button>
    <Link className="sp-return-link" href="/recharge">{t.back}</Link></DirectPaymentShell>;

  const stKey = req ? (isOk(req) ? 'st_ok' : req.status === 'successful' ? 'st_verify' : (`st_${req.status}` as keyof typeof t)) : null;
  const head = <PaymentProvider amount={req?.amount ?? draft.amount} currency={req?.currency || currencyFor(prefix)} />;
  const steps = (active: number) => <ol className="honor-pay-steps" aria-label={lang === 'fr' ? 'Étapes du paiement' : 'Payment steps'}>
    {[t.stepPhone, t.stepConfirm, t.stepDone].map((label, index) => <li key={label} className={active === index + 1 ? 'is-active' : active > index + 1 ? 'is-done' : ''}>
      <span>{index + 1}</span><small>{label}</small>
    </li>)}
  </ol>;

  // The green state requires both an authoritative successful status and a
  // committed server credit. A pending acknowledgement never reaches this UI.
  if (req && isOk(req)) return <DirectPaymentShell state="success">
    {head}
    <section className="honor-request-card honor-request-success" role="status" data-testid="status-direct-ok">
      {steps(3)}
      <div className="sp-success-mark" aria-hidden="true"><Check /></div>
      <h2 className="sp-result-title">{t.st_ok} !</h2><p className="sp-result-copy">{t.okMsg}</p>
      <p className="sp-reference">{t.ref} {paymentReference(req.reference)}</p>
      <Link className="sp-primary sp-history" href="/recharge/history"><History aria-hidden="true" /><span>{t.history}</span></Link>
      <Link className="sp-return-link" href="/recharge"><ArrowLeft aria-hidden="true" />{t.home}</Link>
      <p className="sp-notice">{t.redirect}</p>
    </section>
  </DirectPaymentShell>;

  const unknownNoRef = !!req && !req.reference && req.status === 'unknown';
  const rotationRequired = unknownNoRef && req?.error_code === 'integration_key_changed';
  const otpReq = !!req && (req.status === 'otp_required' || showConfirmationOtp ||
    (req.prepayment_otp_required && !req.reference));
  const failed = req?.status === 'failed';
  return <DirectPaymentShell state={failed ? 'failure' : req || tracked || uncertain ? 'processing' : 'form'}>
    {head}
    {req && stKey && <section className={`honor-request-card ${failed ? 'sp-status-failure' : 'sp-status-processing'}`} role="status" data-testid="status-direct">
      {steps(2)}
      {failed ? <div className="sp-failure-icon" aria-hidden="true"><X /></div> :
        <div className="sp-confirm-icon" aria-hidden="true"><Smartphone /></div>}
      <div className={failed ? 'sp-failure-copy' : 'sp-status-copy'}>
        <h2>{req.checkout_url && OPEN.includes(req.status) ? (lang === 'fr' ? 'Terminez sur la page sécurisée' : 'Complete payment on the secure page') : rotationRequired ? t.rotationTitle : t[stKey] ?? t.st_unknown}</h2>
        <p className="sp-reference" data-testid="text-payment-request-reference">{t.requestRef} {paymentReference(req.id)}</p>
        {req.reference && <p className="sp-reference">{t.ref} {paymentReference(req.reference)}</p>}
      </div>
      <details className="honor-request-disclosure"><summary>{t.confirm}</summary><dl className="honor-confirm-list honor-request-details">
        <div><dt>{t.phone}</dt><dd data-testid="text-request-phone">{req.payer_phone}</dd></div>
        <div><dt>{t.group}</dt><dd data-testid="text-request-operator">{ops.find(operator => operator.id === req.operator)?.name || req.operator}</dd></div>
        <div><dt>{t.amount}</dt><dd data-testid="text-request-amount">{money(req.amount, req.currency || currencyFor(prefix), lang === 'fr' ? 'fr-FR' : 'en-US')}</dd></div>
      </dl></details>
      {!unknownNoRef && req.error_code && initiationIssue(req.error_code, lang) && <p className="sp-notice" role="alert">{initiationIssue(req.error_code, lang)}</p>}
      {req.instructions && OPEN.includes(req.status) && <p className="sp-notice" data-testid="text-provider-instructions">{req.instructions}</p>}
      {req.checkout_url && OPEN.includes(req.status) && <a className="sp-primary" href={req.checkout_url} data-testid="link-provider-checkout">{lang === 'fr' ? 'Continuer le paiement sécurisé' : 'Continue secure payment'}</a>}
      {req.ussd && OPEN.includes(req.status) && !rotationRequired && <><p className="sp-notice">{t.ussd}</p><div className="sp-ussd" data-testid="text-operator-ussd">{req.ussd}</div></>}
      {polling && !timedOut && <><p className="honor-wait-hint">{req.checkout_url ? (lang === 'fr' ? 'Après le paiement, revenez ici pour vérifier le résultat.' : 'After payment, return here to check the result.') : t.waitHint}</p><p className="sp-notice">{lang === 'fr' ? 'Votre compte sera uniquement crédité après confirmation du paiement.' : 'Your account is credited only after payment confirmation.'}</p></>}
      {polling && timedOut && <p className="sp-notice">{t.timeout}</p>}
      {(polling || OPEN.includes(req.status) || (req.status === 'successful' && !req.credited_at)) && <button type="button" className="sp-primary" data-testid="button-check-payment" disabled={one.isFetching} onClick={() => { setTimedOut(false); one.refetch(); }}>{one.isFetching ? t.checking : t.check}</button>}
      {unknownNoRef && !otpReq && <>
        {initiationIssue(req?.error_code, lang) && <p className="sp-notice" role="alert" data-testid="status-initiation-issue">{initiationIssue(req?.error_code, lang)}</p>}
        <p className="sp-notice">{t.safeNote}</p>
        {rotationRequired && <p className="sp-notice" id="rotation-consent" data-testid="text-rotation-consent">{t.rotationConfirm}</p>}
        <button type="button" className="sp-primary" data-testid="button-retry-direct" aria-describedby={rotationRequired ? 'rotation-consent' : undefined} disabled={retry.isPending} onClick={() => doRetry(false)}>{retry.isPending ? t.paying : rotationRequired ? t.rotationRetry : t.safeRetry}</button>
        {rotationRequired && !retry.isPending && <Link className="sp-return-link" href="/recharge" data-testid="link-cancel-rotation">{t.rotationCancel}</Link>}
        <Link className="sp-manual-link" href="/support">{lang === 'fr' ? 'Contacter le service client' : 'Contact support'}</Link>
      </>}
      {req.provider === 'saspay' && req.reference && !req.checkout_url && !req.prepayment_otp_required &&
        OPEN.includes(req.status) && !otpReq && <button type="button" className="sp-return-link" data-testid="button-show-confirmation-otp"
          onClick={() => setShowConfirmationOtp(true)}>{lang === 'fr' ? 'J’ai reçu un code de confirmation' : 'I received a confirmation code'}</button>}
      {otpReq && <form onSubmit={(e) => { e.preventDefault(); if (otp.trim()) doRetry(true); }} autoComplete="off">
        <label className="sp-phone-label" htmlFor="direct-otp">{t.otpLabel}</label>
        <div className="sp-phone"><input id="direct-otp" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 16))}
          maxLength={16} inputMode="numeric" autoComplete="off" aria-describedby="otp-note" data-testid="input-otp" /></div>
        <p className="sp-notice" id="otp-note">{t.otpNote}</p>
        <button className="sp-primary" type="submit" disabled={!otp.trim() || retry.isPending}>{retry.isPending ? t.paying : t.otpSend}</button></form>}
      {req.status === 'review' && <><p className="sp-notice">{t.reviewMsg}</p><Link className="sp-primary" href="/support">{t.support}</Link></>}
      {failed && <p className="sp-failure-message">{t.failedMsg}</p>}
      {failed && <p className="sp-notice">{t.redirect}</p>}
      <Link className="honor-later-link" href="/recharge/history" data-testid="link-check-later">{t.later}</Link>
    </section>}
    {req && !failed && !isOk(req) && !retry.isPending && !create.isPending && <details className="honor-new-payment">
      <summary data-testid="button-new-payment">{t.newPayment}</summary>
      <div role="group" aria-label={t.newPayment}>
        <p id="new-payment-warning">{t.newPaymentWarning}</p>
        <button type="button" className="sp-primary" aria-describedby="new-payment-warning" onClick={again} data-testid="button-confirm-new-payment">{t.newPaymentConfirm}</button>
      </div>
    </details>}
    {failed && <button type="button" className="sp-primary sp-again" onClick={again}><span>{t.again}</span><span className="sp-round-arrow"><ArrowRight aria-hidden="true" /></span></button>}
    {tracked && !req && one.isError && <p className="sp-validation" role="alert">{t.loadErr} <button type="button" onClick={() => one.refetch()}>{t.retry}</button></p>}
    {uncertain && !tracked && <section className="honor-request-card honor-request-uncertain" role="alert" data-testid="status-direct-uncertain">
      {steps(2)}<h2>{t.st_unknown}</h2><p>{t.uncertain}</p>
      <button type="button" className="sp-primary" disabled={create.isPending} onClick={() => post(uncertain)}>{create.isPending ? t.paying : t.verifySame}</button>
      <Link className="honor-later-link" href="/recharge/history">{t.later}</Link>
    </section>}
    {!req && !tracked && !uncertain && stage === 'operator' && <section className="honor-operator-screen" aria-labelledby="direct-operator-title">
      <h2 id="direct-operator-title">{t.pick}</h2>
      {!ops.length ? <p className="sp-notice" role="status">{lang === 'fr' ? 'Aucun opérateur disponible pour votre pays.' : 'No operator is available for your country.'}</p> :
        <PaymentOperators operators={ops} selected={sel} disabled={unresolved} onSelect={(id) => { setSel(id); setPreOtp(''); setConfirmedPayment(null); setStage('phone'); setErr(''); }} label={t.group} variant="direct" />}
    </section>}
    {!req && !tracked && !uncertain && stage !== 'operator' && !chosen && <section className="honor-direct-step" role="alert">
      <p>{t.noOp}</p><button type="button" className="sp-primary" onClick={() => setStage('operator')}>{t.pick}</button>
    </section>}
    {!req && !tracked && !uncertain && stage === 'phone' && chosen && <section className="honor-direct-step" aria-labelledby="direct-phone-title">
      {steps(1)}
      <form className="sp-form" onSubmit={submit} noValidate>
        <p className="honor-note-warning">{lang === 'fr' ? 'Veuillez sélectionner la même option que votre méthode de transfert.' : 'Select the same option as your transfer method.'}</p>
        <label className="sp-phone-label" htmlFor="direct-phone">{t.phone}</label>
        <div className="sp-phone"><span className="sp-prefix">{prefix}</span>
          <input id="direct-phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder={t.phonePh}
            maxLength={c?.length || 15} value={phone} disabled={unresolved} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            aria-describedby="direct-error" data-testid="input-payer-phone" /></div>
        <p className="honor-selected-operator-label">{lang === 'fr' ? 'Méthode de transfert' : 'Transfer method'}</p>
        <p className="honor-selected-operator">{chosen.name}</p>
        {chosen.otp_required && <>
          <p className="honor-note-warning" id="pre-otp-instructions">{chosen.otp_instructions || (lang === 'fr' ? 'Obtenez un code de paiement à usage unique auprès de votre opérateur.' : 'Obtain a one-time payment code from your operator.')}</p>
          <label className="sp-phone-label" htmlFor="direct-pre-otp">{t.otpLabel}</label>
          <div className="sp-phone"><input id="direct-pre-otp" value={preOtp} maxLength={16} inputMode="numeric" autoComplete="one-time-code"
            aria-describedby="pre-otp-instructions" data-testid="input-prepayment-otp"
            onChange={e => setPreOtp(e.target.value.replace(/[^0-9A-Za-z-]/g, '').slice(0, 16))} /></div>
        </>}
        <div className="honor-step-actions">
          <button type="button" className="sp-return-link" disabled={unresolved} onClick={() => setStage('operator')} data-testid="button-back-operator">{t.backStep}</button>
          <button className="sp-primary" type="submit" disabled={unresolved || !chosen} data-testid="button-continue-phone"><span>{t.continue}</span><ArrowRight aria-hidden="true" /></button>
        </div>
      </form>
    </section>}
    {!req && !tracked && !uncertain && stage === 'confirm' && confirmedPayment && chosen && <section className="honor-direct-step" aria-labelledby="direct-confirm-title">
      {steps(2)}
      <h2 id="direct-confirm-title">{t.confirm}</h2>
      <dl className="honor-confirm-list">
        <div><dt>{t.phone}</dt><dd data-testid="text-confirm-phone">{confirmedPayment.phone}</dd></div>
        <div><dt>{t.group}</dt><dd data-testid="text-confirm-operator">{confirmedPayment.operatorName}</dd></div>
        <div><dt>{t.amount}</dt><dd data-testid="text-confirm-amount">{money(confirmedPayment.amount, currencyFor(prefix), lang === 'fr' ? 'fr-FR' : 'en-US')}</dd></div>
      </dl>
      <p className="sp-notice honor-confirm-copy">{t.confirmPrompt}</p>
      <p className="sp-notice">{lang === 'fr' ? 'Le prestataire peut appliquer des frais opérateur.' : 'The provider may apply operator fees.'}</p>
      <div className="honor-step-actions">
        <button type="button" className="sp-return-link" disabled={create.isPending} onClick={() => { setConfirmedPayment(null); setStage('phone'); }} data-testid="button-back-confirm">{t.backStep}</button>
        <button type="button" className="sp-primary" disabled={create.isPending || unresolved || chosen.id !== confirmedPayment.operatorId} onClick={sendRequest} data-testid="button-submit">
          <span>{create.isPending ? t.paying : t.pay}</span><ArrowRight aria-hidden="true" />
        </button>
      </div>
      <button type="button" className="honor-cancel-before" disabled={create.isPending} onClick={() => { setStage('operator'); setSel(''); setPhone(''); setConfirmedPayment(null); }} data-testid="button-cancel-before-payment">{t.cancel}</button>
      <p className="sp-notice">{t.explicit}</p>
    </section>}
    {tracked && !req && !one.isError && <section className="honor-request-card" role="status">{steps(2)}<p>{t.checking}</p></section>}
    {listQ.isError && <p className="sp-validation" role="alert">{t.loadErr} <button type="button" onClick={() => listQ.refetch()}>{t.retry}</button></p>}
    <p className="sp-validation" id="direct-error" role={err ? 'alert' : undefined} data-testid="status-error">{err}</p>
  </DirectPaymentShell>;
}

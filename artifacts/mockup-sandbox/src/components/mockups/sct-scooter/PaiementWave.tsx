import React, { useEffect, useState } from "react";
import { ChevronLeft, Clock, Globe, X, Store, Wallet, Coins, Copy, Check, Info, ShieldCheck, Pencil, AlertCircle, ChevronsRight } from "lucide-react";
import "./_ultra.css";

export default function PaiementWave() {
  const [secondsLeft, setSecondsLeft] = useState(19 * 60 + 14);
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const handleCopy = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleCheck = () => {
    setChecking(true);
    window.setTimeout(() => setChecking(false), 1400);
  };

  return (
    <div className="sctu-root pb-3">
      <div className="sctu-bg-mesh" />
      <div className="sctu-content flex flex-col gap-2 px-3 pt-2">
        {/* TOP HERO HEADER */}
        <header className="relative overflow-hidden rounded-xl pb-2">
          <img
            src="/__mockup/images/sct-scooter/sct-night-skyline.png"
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 min-w-0">
              <button type="button" className="sctu-oct-btn" aria-label="Retour">
                <span>
                  <ChevronLeft className="h-5 w-5" strokeWidth={2.6} />
                </span>
              </button>
              <h1 className="sctu-title text-[19px] leading-none whitespace-nowrap">
                {lang === "fr" ? "Paiement via" : "Pay via"}
              </h1>
              <div
                className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#45dfff]/85 bg-[#12b8f0] p-1 shadow-[0_0_16px_rgba(29,196,255,0.6)]"
              >
                <img
                  src="/__mockup/images/wave-logo.png"
                  alt="Wave"
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
            </div>

            <div className="relative flex items-center gap-1 shrink-0">
              <img
                src="/__mockup/images/sct-scooter/sct-orange-scooter.png"
                alt="Scooter SCT"
                className="h-14 w-auto object-contain drop-shadow-[0_4px_12px_rgba(255,121,0,0.55)]"
              />
              <div className="flex flex-col items-end leading-none">
                <span className="sctu-title text-[20px]">SCT</span>
                <span className="h-[3px] w-10 -mt-0.5 rounded-full bg-gradient-to-r from-[#ff4d00] via-[#ffa524] to-transparent" />
                <span className="text-[11px] font-extrabold italic tracking-wide text-slate-100 mt-0.5">
                  Scooter
                </span>
              </div>
            </div>
          </div>
          <div className="sctu-laser-orange mt-1.5" />
        </header>

        {/* COUNTDOWN + LANGUAGE + CLOSE SUB-BAR */}
        <div className="flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-2 px-2.5 py-1.5"
            style={{
              background: "linear-gradient(180deg, #0d2136 0%, #061321 100%)",
              border: "1px solid rgba(124, 188, 232, 0.35)",
              clipPath: "polygon(10px 0%, calc(100% - 10px) 0%, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0% 50%)",
            }}
          >
            <Clock className="h-4 w-4 text-[#ffad33] shrink-0" />
            <span className="text-[12px] font-semibold text-slate-200">
              {lang === "fr" ? "Expire dans" : "Expires in"}
            </span>
            <span
              className="px-2.5 py-0.5 text-[14px] font-black italic tracking-wider text-white"
              style={{
                background: "linear-gradient(180deg, #3c1f06 0%, #1c0d02 100%)",
                border: "1px solid rgba(255, 148, 36, 0.85)",
                clipPath: "polygon(6px 0%, calc(100% - 6px) 0%, 100% 50%, calc(100% - 6px) 100%, 6px 100%, 0% 50%)",
              }}
            >
              {mm}:{ss}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLang(lang === "fr" ? "en" : "fr")}
              className="flex h-8 items-center gap-1.5 rounded-full border border-sky-300/35 bg-[#0c2034] px-3 text-[12px] font-bold text-slate-100 active:scale-95"
            >
              <Globe className="h-3.5 w-3.5 text-sky-300" />
              <span>{lang === "fr" ? "Français" : "English"}</span>
            </button>
            <button
              type="button"
              aria-label="Fermer"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-400/45 bg-[#0e2236] text-white active:scale-95"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* MONUMENTAL OCTAGONAL MERCHANT FRAME */}
        <section className="sctu-frame-outer">
          <div className="sctu-frame-inner sctu-cyan-glow flex flex-col gap-2 px-3.5 py-3">
            {/* Row 1: Nom du marchand */}
            <div className="flex items-center gap-3">
              <span className="sctu-icon-oct">
                <span><Store className="h-4 w-4 text-[#ffad33]" /></span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-[11.5px] font-semibold text-slate-300">
                  {lang === "fr" ? "Nom du marchand" : "Merchant name"}
                </p>
                <div className="sctu-field-pill">
                  <div className="text-[14.5px] font-bold italic text-white truncate">
                    Marchand Agréé
                  </div>
                </div>
              </div>
            </div>

            <div className="sctu-laser-cyan opacity-45" />

            {/* Row 2: Compte marchand + Copier */}
            <div className="flex items-center gap-3">
              <span className="sctu-icon-oct">
                <span><Wallet className="h-4 w-4 text-[#ffad33]" /></span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-[11.5px] font-semibold text-slate-300">
                  {lang === "fr" ? "Compte marchand" : "Merchant account"}
                </p>
                <div className="flex items-center gap-2">
                  <div className="sctu-field-pill flex-1 min-w-0">
                    <div className="text-[15px] font-extrabold italic tracking-wide text-white truncate">
                      0500000000
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex h-9 shrink-0 items-center gap-1.5 px-3 text-[12px] font-extrabold text-white transition-transform active:scale-95"
                    style={{
                      background: copied
                        ? "linear-gradient(180deg, #16a34a 0%, #15803d 100%)"
                        : "linear-gradient(180deg, #106099 0%, #073357 100%)",
                      border: "1px solid rgba(69, 223, 255, 0.85)",
                      clipPath: "polygon(8px 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0% 50%)",
                      boxShadow: "0 0 12px rgba(0, 191, 255, 0.38)",
                    }}
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? (lang === "fr" ? "Copié" : "Copied") : (lang === "fr" ? "Copier" : "Copy")}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="sctu-laser-cyan opacity-45" />

            {/* Row 3: Montant */}
            <div className="flex items-center gap-3">
              <span className="sctu-icon-oct">
                <span><Coins className="h-4 w-4 text-[#ffad33]" /></span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-[11.5px] font-semibold text-slate-300">
                  {lang === "fr" ? "Montant" : "Amount"}
                </p>
                <div className="sctu-field-pill sctu-field-pill--gold">
                  <div className="sctu-gold-num text-[18px] tracking-wide">
                    FCFA 3,000
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ELECTRIC BLUE INFORMATION BANNER */}
        <section
          className="relative flex items-center gap-3 px-3.5 py-3"
          style={{
            background: "linear-gradient(145deg, rgba(10, 62, 108, 0.88) 0%, rgba(5, 28, 52, 0.94) 100%)",
            border: "1.5px solid rgba(69, 223, 255, 0.72)",
            clipPath: "polygon(12px 0%, calc(100% - 12px) 0%, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0% calc(100% - 12px), 0% 12px)",
            boxShadow: "0 0 20px rgba(0, 191, 255, 0.22), inset 0 1px 0 rgba(180, 240, 255, 0.35)",
          }}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#45dfff] bg-[#072642] text-[#7be7ff]">
            <Info className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[13.5px] font-extrabold italic text-white">
              {lang === "fr" ? "Information importante" : "Important information"}
            </h2>
            <p className="mt-0.5 text-[11.5px] leading-snug text-sky-100/95">
              {lang === "fr"
                ? "Veuillez copier le numéro du marchand, ouvrir votre application Wave pour effectuer le transfert, puis revenir cliquer sur « Obtenir le résultat »."
                : "Copy the merchant number, open your Wave app to send the transfer, then return and tap “Get result”."}
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#45dfff]/70 bg-[#0d4d7c]/80 p-1.5 shadow-[0_0_12px_rgba(29,196,255,0.4)]">
            <img src="/__mockup/images/wave-logo.png" alt="Wave" className="h-full w-full object-contain" />
          </div>
        </section>

        {/* AMBER SHIELD CONFIRMATION NOTE */}
        <div
          className="flex items-center gap-2.5 px-3 py-2"
          style={{
            background: "linear-gradient(180deg, rgba(28, 22, 14, 0.92), rgba(14, 11, 7, 0.96))",
            border: "1px solid rgba(255, 148, 36, 0.65)",
            clipPath: "polygon(10px 0%, calc(100% - 10px) 0%, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0% calc(100% - 10px), 0% 10px)",
          }}
        >
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#ffad33]" />
          <p className="text-[11.5px] leading-snug text-amber-50/95">
            {lang === "fr"
              ? "Si votre paiement est terminé, cliquez sur le bouton pour obtenir le résultat, cela peut prendre quelques minutes."
              : "If your transfer is complete, tap the button below to check the result."}
          </p>
        </div>

        {/* ELONGATED HEXAGONAL PRIMARY CTA */}
        <div className="sctu-hex-cta-wrap">
          <button type="button" onClick={handleCheck} className="sctu-hex-cta">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white/90 bg-black/15">
              <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
            </span>
            <span>
              {checking
                ? (lang === "fr" ? "Vérification…" : "Checking…")
                : (lang === "fr" ? "Obtenir le résultat" : "Get result")}
            </span>
            <ChevronsRight className="h-5 w-5 text-amber-100" strokeWidth={2.6} />
          </button>
        </div>

        {/* ELECTRONIC WALLET VERIFICATION PANEL */}
        <section className="sctu-frame-outer">
          <div className="sctu-frame-inner flex flex-col gap-2.5 px-3.5 py-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="sctu-icon-oct">
                  <span><Wallet className="h-4 w-4 text-[#ffad33]" /></span>
                </span>
                <p className="text-[11.5px] font-semibold leading-tight text-slate-200">
                  {lang === "fr"
                    ? "Veuillez vérifier le Numéro de portefeuille électronique de paiement :"
                    : "Please verify your payment e-wallet number:"}
                </p>
              </div>
              <button
                type="button"
                className="flex h-7 shrink-0 items-center gap-1 px-2.5 text-[11.5px] font-bold text-[#ffd266] active:scale-95"
                style={{
                  background: "rgba(18, 36, 56, 0.9)",
                  border: "1px solid rgba(255, 168, 52, 0.7)",
                  clipPath: "polygon(7px 0%, calc(100% - 7px) 0%, 100% 50%, calc(100% - 7px) 100%, 7px 100%, 0% 50%)",
                }}
              >
                <Pencil className="h-3 w-3" />
                <span>{lang === "fr" ? "Modifier" : "Edit"}</span>
              </button>
            </div>

            <div
              className="px-4 py-2 text-center text-[18px] font-black italic tracking-wider text-white"
              style={{
                background: "linear-gradient(180deg, #0b243f 0%, #051324 100%)",
                border: "1.5px solid rgba(69, 223, 255, 0.85)",
                clipPath: "polygon(12px 0%, calc(100% - 12px) 0%, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0% 50%)",
                boxShadow: "0 0 16px rgba(0, 191, 255, 0.3)",
              }}
            >
              +225 0500000000
            </div>

            <div className="flex items-start gap-2 pt-0.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff6b57]" />
              <p className="text-[11.5px] font-semibold leading-snug text-[#ff9f90]">
                {lang === "fr"
                  ? "Veuillez saisir correctement votre numéro de paiement à 10 chiffres pour que votre paiement arrive avec précision."
                  : "Enter your 10-digit payment number accurately so your payment is credited properly."}
              </p>
            </div>
          </div>
        </section>

        {/* INDUSTRIAL FOOTER ACCENT */}
        <div className="mt-0.5 flex items-center justify-center gap-4">
          <span className="sctu-stripes"><i /><i /><i /></span>
          <span
            className="px-6 py-1 text-[12px] font-extrabold tracking-wide text-slate-100"
            style={{
              background: "linear-gradient(180deg, #122538 0%, #06121e 100%)",
              border: "1px solid rgba(255, 148, 36, 0.72)",
              clipPath: "polygon(10px 0%, calc(100% - 10px) 0%, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0% 50%)",
            }}
          >
            SCT Scooter
          </span>
          <span className="sctu-stripes"><i /><i /><i /></span>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import {
  ChevronLeft,
  ClipboardList,
  XCircle,
  Coins,
  CreditCard,
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronDown,
} from "lucide-react";
import "./_ultra.css";

export default function HistoriqueRecharges() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="sctu-root flex min-h-screen flex-col justify-between pb-10">
      <div className="sctu-bg-mesh" />

      {/* Lower architectural metallic diagonals + corner flares */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[340px]"
        style={{
          background:
            "radial-gradient(ellipse 65% 32% at 50% 100%, rgba(255, 115, 0, 0.34), transparent 72%)," +
            "linear-gradient(132deg, transparent 0%, transparent 18%, rgba(0, 191, 255, 0.16) 18.8%, transparent 19.8%, transparent 100%)," +
            "linear-gradient(48deg, transparent 0%, transparent 74%, rgba(255, 121, 0, 0.2) 75%, transparent 76.2%, transparent 100%)",
        }}
      />

      <div className="sctu-content flex flex-col gap-4 px-3 pt-2.5">
        {/* HEADER */}
        <header className="relative overflow-hidden rounded-xl pb-2">
          <img
            src="/__mockup/images/sct-scooter/sct-night-skyline.png"
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
            <button type="button" className="sctu-oct-btn" aria-label="Retour">
              <span>
                <ChevronLeft className="h-5 w-5" strokeWidth={2.6} />
              </span>
            </button>
            <h1 className="sctu-title text-center text-[23px] leading-[1.08]">
              Historique des<br />recharges
            </h1>
            <img
              src="/__mockup/images/sct-scooter/sct-orange-scooter.png"
              alt="Scooter SCT"
              className="h-20 w-auto shrink-0 object-contain drop-shadow-[0_6px_16px_rgba(255,121,0,0.6)]"
            />
          </div>
          <div className="sctu-laser-orange mt-1" />
        </header>

        {/* MONUMENTAL OCTAGONAL TRANSACTION CARD */}
        <article className="sctu-frame-outer">
          <div className="sctu-frame-inner sctu-cyan-glow flex flex-col gap-3 px-3.5 py-4">
            {/* Top row: Reference + Status */}
            <div className="flex items-center justify-between gap-2">
              <div
                className="flex min-w-0 flex-1 items-center gap-2 px-3 py-1.5"
                style={{
                  background: "linear-gradient(180deg, #0b243d 0%, #051322 100%)",
                  border: "1px solid rgba(69, 223, 255, 0.72)",
                  clipPath: "polygon(9px 0%, calc(100% - 9px) 0%, 100% 50%, calc(100% - 9px) 100%, 9px 100%, 0% 50%)",
                }}
              >
                <ClipboardList className="h-4 w-4 shrink-0 text-[#ffbe3b]" />
                <span className="truncate font-mono text-[14.5px] font-extrabold tracking-wider text-white">
                  71386837937
                </span>
              </div>

              <span
                className="flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-[13px] font-extrabold text-white"
                style={{
                  background: "linear-gradient(180deg, #7f1d1d 0%, #450a0a 100%)",
                  border: "1.5px solid #ff4d4d",
                  clipPath: "polygon(8px 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0% 50%)",
                  boxShadow: "0 0 14px rgba(239, 68, 68, 0.45)",
                }}
              >
                <XCircle className="h-4 w-4 text-[#ff6b6b]" />
                <span>Échec</span>
              </span>
            </div>

            <div className="sctu-laser-cyan opacity-55" />

            {/* Row 1: Montant */}
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="sctu-icon-oct">
                  <span><Coins className="h-4 w-4 text-[#ffad33]" /></span>
                </span>
                <span className="text-[13px] font-bold text-slate-200">Montant :</span>
              </div>
              <div className="sctu-field-pill sctu-field-pill--gold flex-1 max-w-[195px]">
                <div className="sctu-gold-num text-center text-[17px] tracking-wide">
                  FCFA 3,000
                </div>
              </div>
            </div>

            <div className="sctu-laser-cyan opacity-40" />

            {/* Row 2: Canal */}
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="sctu-icon-oct">
                  <span><CreditCard className="h-4 w-4 text-[#ffad33]" /></span>
                </span>
                <span className="text-[13px] font-bold text-slate-200">Canal :</span>
              </div>
              <div className="sctu-field-pill flex-1 max-w-[195px]">
                <div className="flex items-center justify-center gap-1.5 text-[13.5px] font-extrabold text-white">
                  <span className="inline-flex items-center -space-x-1">
                    <ArrowUpRight className="h-4 w-4 text-white" strokeWidth={2.8} />
                    <ArrowDownLeft className="h-4 w-4 text-[#ff8c1a]" strokeWidth={2.8} />
                  </span>
                  <span>Orange Money</span>
                </div>
              </div>
            </div>

            <div className="sctu-laser-cyan opacity-40" />

            {/* Row 3: Date */}
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="sctu-icon-oct">
                  <span><Calendar className="h-4 w-4 text-[#ffad33]" /></span>
                </span>
                <span className="text-[13px] font-bold text-slate-200">Date :</span>
              </div>
              <div className="sctu-field-pill flex-1 max-w-[195px]">
                <div className="text-center text-[13px] font-bold text-slate-100 tabular-nums">
                  11/12/2026 04:48:53
                </div>
              </div>
            </div>

            <div className="sctu-laser-cyan opacity-55" />

            {/* Bottom Hexagonal "Plus de données" Control */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="sctu-stripes"><i /><i /></span>
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                className="flex flex-1 items-center justify-center gap-2 py-2 text-[13.5px] font-extrabold text-white transition-transform active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #10253a 0%, #071422 100%)",
                  border: "1.5px solid rgba(255, 148, 36, 0.8)",
                  clipPath: "polygon(14px 0%, calc(100% - 14px) 0%, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0% 50%)",
                  boxShadow: "0 0 14px rgba(255, 121, 0, 0.25)",
                }}
              >
                <span>{expanded ? "Fin de la liste" : "Plus de données"}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#ffad33] transition-transform ${expanded ? "rotate-180" : ""}`}
                  strokeWidth={2.8}
                />
              </button>
              <span className="sctu-stripes"><i /><i /></span>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

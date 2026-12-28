import React from "react";
import { CalendarDays, CircleHelp, CircleDollarSign, ClipboardCheck, CreditCard, Wallet } from "lucide-react";

const actions = [
  { label: "Dépôt", Icon: CreditCard },
  { label: "Retrait", Icon: CircleDollarSign },
  { label: "Aide", Icon: CircleHelp },
  { label: "Pointage", Icon: ClipboardCheck },
];

export function SctActionDock() {
  return (
    <div className="sct-panel grid grid-cols-4 gap-2 p-2.5">
      {actions.map(({ label, Icon }) => (
        <button key={label} type="button" onClick={() => {}} className="group flex min-w-0 flex-col items-center gap-1.5 rounded-[15px] border border-slate-400/30 px-1 py-2.5 text-white transition-transform active:scale-95"
          style={{ background: "linear-gradient(155deg,rgba(45,64,84,.92),rgba(6,17,29,.98))", boxShadow: "inset 0 1px 0 rgba(255,255,255,.18),0 5px 10px rgba(0,0,0,.42)" }}>
          <Icon className="h-6 w-6 text-[#ff9a24] drop-shadow-[0_0_7px_rgba(255,132,0,.65)]" strokeWidth={2.2} />
          <span className="text-[11px] font-semibold leading-none">{label}</span>
        </button>
      ))}
    </div>
  );
}

export function SctMetricIcon({ type }: { type: "wallet" | "coins" | "calendar" }) {
  if (type === "wallet") return <Wallet className="h-7 w-7 text-[#ff9a24]" strokeWidth={1.8} />;
  if (type === "calendar") return <CalendarDays className="h-5 w-5 text-[#f27619]" />;
  return <CircleDollarSign className="h-7 w-7 text-[#ff9a24]" strokeWidth={1.8} />;
}

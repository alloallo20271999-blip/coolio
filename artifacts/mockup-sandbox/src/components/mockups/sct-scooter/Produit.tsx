import React, { useState } from "react";
import { ArrowRight, CalendarDays, Clock3, Coins, Crown, Gem, Heart, Layers, ShoppingCart, Zap } from "lucide-react";
import "./_group.css";
import { SctBottomNav, SctScooterWordmark } from "./_shared/SctChrome";

const base = "/__mockup/images/sct-scooter/";
const categories = ["VIP", "Standard", "Premium", "Limité"];
const products = [
  { id: 1, name: "Scooter VIP1", price: "2,000", total: "90,000", daily: "500", image: "sct-scooter-02.webp" },
  { id: 2, name: "Scooter VIP2", price: "6,000", total: "270,000", daily: "1,500", image: "sct-scooter-02.webp" },
  { id: 3, name: "Scooter VIP3", price: "15,000", total: "675,000", daily: "3,750", image: "sct-scooter-10.webp" },
];

function ProductCard({ product, liked, onLike, onBuy }: { product: typeof products[number]; liked: boolean; onLike: () => void; onBuy: () => void }) {
  return (
    <article className="overflow-hidden rounded-[20px] border border-slate-200/90 bg-white shadow-[0_8px_22px_rgba(16,35,55,.14)]">
      <div className="relative grid min-h-[158px] grid-cols-[44%_56%] overflow-hidden bg-[#f5f8fc]">
        <div className="relative flex items-end justify-center bg-gradient-to-b from-[#f8fbff] to-[#e9f0f7] px-2 pb-2 pt-7">
          <div className="absolute left-0 top-0 z-10 flex items-center gap-1 rounded-br-[12px] bg-gradient-to-r from-[#ff9c22] to-[#e54b00] px-3 py-1 text-[11.5px] font-extrabold text-white shadow-sm">
            <Crown className="h-3.5 w-3.5" /> VIP{product.id}
          </div>
          <div className="pointer-events-none absolute bottom-2 left-3 right-3 h-4 rounded-full bg-gradient-to-b from-white to-slate-300/80 shadow-[0_4px_8px_rgba(15,35,55,.18)]" />
          <img
            src={base + product.image}
            alt={product.name}
            className="relative z-[1] h-[118px] w-full object-contain object-bottom mix-blend-multiply drop-shadow-[0_6px_6px_rgba(20,35,48,.22)]"
          />
        </div>
        <div
          className="relative flex flex-col justify-center bg-gradient-to-br from-[#162b3f] via-[#0a1826] to-[#112437] py-3 pl-7 pr-3 text-white"
          style={{ clipPath: "polygon(11% 0, 100% 0, 100% 100%, 0 100%)" }}
        >
          <div className="pointer-events-none absolute bottom-0 left-[2px] top-0 w-[4px] -skew-x-[10deg] bg-gradient-to-b from-[#ffb43b] via-[#ff7400] to-[#d94100]" />
          <div className="mb-2 flex items-center justify-between gap-1">
            <h2 className="text-[16px] font-extrabold tracking-tight text-white">{product.name}</h2>
            <button
              type="button"
              aria-label={liked ? "Retirer des favoris" : "Ajouter aux favoris"}
              onClick={onLike}
              className="rounded-full p-1 text-white/90 transition-transform active:scale-90"
            >
              <Heart className={`h-4 w-4 ${liked ? "fill-[#ff7410] text-[#ff7410]" : ""}`} />
            </button>
          </div>
          <div className="-skew-x-12 rounded-[8px] border border-orange-200/70 bg-gradient-to-b from-[#ffad2e] via-[#ff7400] to-[#d83e00] px-2 py-1.5 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,.55),0_4px_10px_rgba(0,0,0,.3)]">
            <span className="sct-display sct-num inline-block skew-x-12 text-[16px] text-white">FCFA {product.price}</span>
          </div>
          <button
            type="button"
            onClick={onBuy}
            className="mt-2 flex items-center justify-between rounded-full bg-gradient-to-b from-[#ffad25] to-[#e84b00] py-1.5 pl-3.5 pr-1.5 text-[13px] font-extrabold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,.55),0_4px_10px_rgba(0,0,0,.3)] transition-transform active:scale-95"
          >
            <span className="inline-flex items-center gap-1.5">
              <ShoppingCart className="h-3.5 w-3.5" /> Acheter
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#e65100]">
              <ArrowRight className="h-3.5 w-3.5 stroke-[2.6]" />
            </span>
          </button>
        </div>
      </div>
      <div className="grid grid-cols-3 divide-x divide-slate-200 bg-white px-1 py-2.5 text-slate-900">
        <div className="flex items-center justify-center gap-1.5">
          <Coins className="h-4 w-4 shrink-0 text-[#f27414]" />
          <div>
            <b className="sct-num block text-[10.5px] leading-tight">FCFA {product.total}</b>
            <small className="block text-[9px] text-slate-500">Revenu total</small>
          </div>
        </div>
        <div className="flex items-center justify-center gap-1.5">
          <CalendarDays className="h-4 w-4 shrink-0 text-[#f27414]" />
          <div>
            <b className="sct-num block text-[10.5px] leading-tight">FCFA {product.daily}</b>
            <small className="block text-[9px] text-slate-500">Revenu quotidien</small>
          </div>
        </div>
        <div className="flex items-center justify-center gap-1.5">
          <Clock3 className="h-4 w-4 shrink-0 text-[#f27414]" />
          <div>
            <b className="block text-[10.5px] leading-tight">180 jours</b>
            <small className="block text-[9px] text-slate-500">Durée</small>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Produit() {
  const [category, setCategory] = useState("VIP");
  const [liked, setLiked] = useState<number[]>([]);
  const [notice, setNotice] = useState("");
  const iconFor = (label: string) =>
    label === "VIP" ? <Crown className="h-3.5 w-3.5" /> : label === "Standard" ? <Layers className="h-3.5 w-3.5" /> : label === "Premium" ? <Gem className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />;

  return (
    <main className="sct-shell-light min-h-[100dvh] pb-28">
      <header className="relative h-[168px] overflow-hidden bg-[#061423]">
        <img src={base + "sct-night-skyline.png"} alt="" className="absolute inset-0 h-full w-full object-cover opacity-85" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#04101d]/75 via-[#061524]/45 to-[#061423]/90" />
        <div className="relative z-10 px-4 pt-3.5">
          <SctScooterWordmark size={22} />
        </div>
        <div className="relative z-10 mt-1 flex flex-col items-center justify-center text-center">
          <div className="sct-display sct-num text-[29px] leading-none text-white drop-shadow-[0_2px_10px_rgba(0,0,0,.7)]">FCFA 0</div>
          <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#ffa424] to-[#e54b00] px-4 py-1 text-[11.5px] font-extrabold text-white shadow-[0_4px_14px_rgba(255,115,0,.5)]">
            ▮ Mes revenus
          </span>
        </div>
        <img
          src={base + "sct-orange-rider.png"}
          alt="Pilote sur scooter orange"
          className="pointer-events-none absolute -bottom-1 -right-2 z-[2] h-[112px] w-auto object-contain drop-shadow-[0_8px_10px_rgba(0,0,0,.65)]"
        />
      </header>
      <section className="relative z-[3] -mt-4 space-y-3 rounded-t-[22px] bg-[#edf2f7] px-3 pt-3.5">
        <div className="flex gap-2">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => {
                setCategory(item);
                setNotice("");
              }}
              type="button"
              className={`flex flex-1 items-center justify-center gap-1 rounded-full px-1 py-2 text-[11px] font-extrabold transition-all active:scale-95 ${
                category === item
                  ? "bg-gradient-to-b from-[#ff9e20] to-[#e64c00] text-white shadow-[0_4px_12px_rgba(255,113,0,.45)]"
                  : "border border-slate-200/80 bg-white text-slate-800 shadow-[0_2px_6px_rgba(20,40,60,.08)]"
              }`}
            >
              {iconFor(item)}
              {item}
            </button>
          ))}
        </div>
        {notice && (
          <div role="status" className="rounded-xl border border-orange-300 bg-orange-50 px-3 py-2 text-center text-xs font-semibold text-orange-900">
            {notice}
          </div>
        )}
        <div className="space-y-3.5">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              liked={liked.includes(product.id)}
              onLike={() => setLiked((v) => (v.includes(product.id) ? v.filter((id) => id !== product.id) : [...v, product.id]))}
              onBuy={() => setNotice(`${product.name} sélectionné — connectez-vous pour poursuivre l’achat.`)}
            />
          ))}
        </div>
      </section>
      <SctBottomNav active="produit" variant="light" />
    </main>
  );
}

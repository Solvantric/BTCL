"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, MapPin, Plus } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Product, Shop } from "@/lib/types";
import { useCart } from "@/lib/db";
import { discount } from "@/lib/search";
import { cn, img, money } from "@/lib/utils";
import { Stars } from "../ui";

export function ProductCard({ p, shop, className, priority }: { p: Product; shop?: Shop; className?: string; priority?: boolean }) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const off = discount(p);
  const out = p.stock <= 0;

  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (out) return;
    add(p.id);
    setAdded(true);
    toast.success("Added to bag", { description: `${p.name} · ${shop?.name ?? ""}` });
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <Link href={`/marketplace/${p.id}`} className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-bg-soft">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img(p.images[0], 600, 750)}
          alt={p.name}
          loading={priority ? "eager" : "lazy"}
          className={cn("absolute inset-0 h-full w-full object-cover transition duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]", p.images[1] && "group-hover:opacity-0", out && "grayscale")}
        />
        {p.images[1] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img(p.images[1], 600, 750)} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-[1.06] object-cover opacity-0 transition duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100" />
        )}
        <div className="absolute start-2.5 top-2.5 flex flex-col gap-1.5">
          {off > 0 && <span className="rounded-[3px] bg-accent px-2 py-1 text-[11px] font-bold text-white">−{off}%</span>}
          {p.featured && !off && <span className="rounded-[3px] bg-ink px-2 py-1 text-[10.5px] font-bold uppercase tracking-wider text-bg">Featured</span>}
          {out && <span className="rounded-[3px] bg-white/90 px-2 py-1 text-[10.5px] font-bold uppercase tracking-wider text-black">Sold out</span>}
        </div>
        <motion.button
          onClick={onAdd}
          disabled={out}
          whileTap={{ scale: 0.9 }}
          aria-label="Add to bag"
          className={cn(
            "absolute bottom-3 end-3 grid h-11 w-11 place-items-center rounded-full shadow-lg transition-all duration-300",
            added ? "bg-[#12B76A] text-white" : "bg-white text-black hover:bg-accent hover:text-white",
            "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100",
            out && "hidden"
          )}
        >
          {added ? <Check size={18} weight="bold" /> : <Plus size={18} weight="bold" />}
        </motion.button>
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        {shop && (
          <p className="flex items-center gap-1 truncate text-[12px] font-medium text-ink-muted">
            <span className="truncate">{shop.name}</span>
            <span className="text-line">•</span>
            <MapPin size={11} className="shrink-0" />
            <span className="shrink-0">L{shop.floor}</span>
          </p>
        )}
        <h3 className="mt-1 line-clamp-2 text-[14.5px] font-medium leading-snug text-ink transition-colors group-hover:text-accent-text">{p.name}</h3>
        <div className="mt-1.5 flex items-center gap-1.5">
          <Stars value={p.rating} size={12} />
          <span className="text-[11.5px] text-ink-muted">({p.reviews})</span>
        </div>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-[16px] font-bold tabular text-ink">{money(p.price)}</span>
          {off > 0 && <span className="text-[12.5px] tabular text-ink-muted line-through">{money(p.compareAt!)}</span>}
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[4/5] rounded-[6px]" />
      <div className="skeleton mt-3 h-3 w-1/2 rounded" />
      <div className="skeleton mt-2 h-4 w-4/5 rounded" />
      <div className="skeleton mt-3 h-4 w-1/3 rounded" />
    </div>
  );
}

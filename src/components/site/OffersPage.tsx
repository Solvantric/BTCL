"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Tag } from "@phosphor-icons/react";
import type { ShopCategory } from "@/lib/types";
import { db, useHydrated, useShopMap } from "@/lib/db";
import { CAT, FLOOR } from "@/lib/catalog";
import { discount } from "@/lib/search";
import { ProductCard, ProductCardSkeleton } from "../market/ProductCard";
import { EASE, FadeUp, TextReveal } from "../motion";
import { ShopLogo } from "../ui";

export function OffersPage() {
  const hydrated = useHydrated();
  const products = db.products.use();
  const shopMap = useShopMap();
  const [cat, setCat] = useState<ShopCategory | null>(null);
  const deals = useMemo(() => products.filter((p) => p.published && discount(p) > 0).sort((a, b) => discount(b) - discount(a)), [products]);
  const cats = [...new Set(deals.map((d) => d.category))];
  const list = deals.filter((d) => !cat || d.category === cat);
  const topShops = useMemo(() => {
    const m = new Map<string, { n: number; best: number }>();
    for (const d of deals) {
      const e = m.get(d.shopId) ?? { n: 0, best: 0 };
      e.n++;
      e.best = Math.max(e.best, discount(d));
      m.set(d.shopId, e);
    }
    return [...m.entries()].sort((a, b) => b[1].best - a[1].best).slice(0, 8);
  }, [deals]);

  return (
    <div className="pb-24">
      <section className="relative overflow-hidden bg-accent pb-16 pt-[140px] text-white md:pt-[170px]">
        <motion.div className="pointer-events-none absolute -right-20 top-10 font-display text-[28vw] font-bold leading-none text-white/10" initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 1.4, ease: EASE }}>
          %
        </motion.div>
        <div className="container-site relative">
          <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-white/80">— Offers & deals</span>
          <TextReveal immediate highlightLast={false} text={"This week's best\ndeals in the mall"} className="text-display mt-4 text-[clamp(2.4rem,5.6vw,4.8rem)] !text-white" />
          <p className="mt-4 max-w-xl text-[16.5px] text-white/80">{deals.length} products on sale across {topShops.length}+ stores. Prices are set by each shop — reserve online and pick up in-store.</p>
        </div>
      </section>

      <div className="container-site">
        <FadeUp className="-mt-8 relative z-10 rounded-[12px] border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
          <p className="meta-label mb-3">Stores with the biggest savings</p>
          <div className="no-scrollbar flex gap-3 overflow-x-auto" data-lenis-prevent>
            {topShops.map(([id, e]) => {
              const s = shopMap.get(id);
              if (!s) return null;
              return (
                <Link key={id} href={`/shops/${id}`} className="flex w-[220px] shrink-0 items-center gap-3 rounded-[8px] border border-line p-2.5 transition hover:border-accent">
                  <ShopLogo shop={s} size={40} />
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] font-semibold text-ink">{s.name}</span>
                    <span className="text-[12px] text-ink-muted">
                      Up to <b className="text-accent-text">{e.best}% off</b> · {FLOOR[s.floor].name}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </FadeUp>

        <div className="no-scrollbar -mx-1 mt-10 flex gap-2 overflow-x-auto px-1">
          <button data-on={!cat} onClick={() => setCat(null)} className="chip">
            <Tag size={14} /> All deals
          </button>
          {cats.map((c) => (
            <button key={c} data-on={cat === c} onClick={() => setCat(c)} className="chip">
              {CAT[c].label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {!hydrated
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : list.map((p, i) => (
                <FadeUp key={p.id} delay={(i % 4) * 0.05}>
                  <ProductCard p={p} shop={shopMap.get(p.shopId)} />
                </FadeUp>
              ))}
        </div>
      </div>
    </div>
  );
}

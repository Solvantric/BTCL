"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, MagnifyingGlass, MapPin, MapTrifold, Phone, Storefront } from "@phosphor-icons/react";
import { db, useHydrated } from "@/lib/db";
import { CAT, FLOOR } from "@/lib/catalog";
import { img } from "@/lib/utils";
import { ProductCard } from "./ProductCard";
import { MiniLocator } from "../floor/FloorMap";
import { EASE, FadeUp } from "../motion";
import { Empty, ShopLogo, Stars } from "../ui";

export function ShopPage({ id }: { id: string }) {
  const hydrated = useHydrated();
  const shops = db.shops.use();
  const units = db.units.use();
  const products = db.products.use();
  const shop = shops.find((s) => s.id === id);
  const unit = units.find((u) => u.id === shop?.unitId);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"popular" | "low" | "high">("popular");
  const list = useMemo(() => {
    const l = products.filter((p) => p.shopId === id && p.published && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
    return l.sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : b.sold - a.sold));
  }, [products, id, q, sort]);

  if (!shop) return <div className="container-site pt-40">{hydrated && <Empty icon={<Storefront size={26} />} title="Shop not found" action={<Link href="/directory" className="btn btn-primary btn-sm">Store directory</Link>} />}</div>;

  return (
    <div className="pb-24">
      <section className="relative h-[46vh] min-h-[360px] overflow-hidden bg-bg-deep">
        <motion.img src={shop.cover ?? img(CAT[shop.category].image, 2000)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: EASE }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/40" />
        <div className="container-site relative flex h-full items-end pb-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7, ease: EASE }}>
              <ShopLogo shop={shop} size={96} className="rounded-[14px] ring-4 ring-white/20" />
            </motion.div>
            <div className="text-white">
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-white/70">{CAT[shop.category].label}</p>
              <h1 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold uppercase leading-none">{shop.name}</h1>
              <p className="mt-2 text-[15px] text-white/75">{shop.tagline}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-white/80">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} /> {FLOOR[shop.floor].name}, shop {shop.unitId}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={14} /> {shop.hours}
                </span>
                <span className="flex items-center gap-1.5">
                  <Stars value={shop.rating} size={12} /> {shop.rating} ({shop.reviews})
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-site mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <h2 className="me-auto text-[20px] font-semibold text-ink">
              Products <span className="text-ink-muted">({list.length})</span>
            </h2>
            <label className="relative">
              <MagnifyingGlass size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search this store" className="field !h-10 !w-56 !ps-9" />
            </label>
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="field !h-10 !w-auto">
              <option value="popular">Best selling</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>
          {shop.marketplace && list.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
              {list.map((p, i) => (
                <FadeUp key={p.id} delay={(i % 3) * 0.05}>
                  <ProductCard p={p} />
                </FadeUp>
              ))}
            </div>
          ) : (
            <Empty className="rounded-[12px] border border-dashed border-line" icon={<Storefront size={26} />} title={shop.marketplace ? "No products match" : "This store sells in person only"} sub={shop.marketplace ? "Try another word." : "Visit the shop in the mall — use the floor map for directions."} />
          )}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="overflow-hidden rounded-[12px] border border-line">
            <div className="aspect-[5/3] bg-bg-soft p-2">{unit && <MiniLocator unit={unit} all={units} />}</div>
            <div className="p-4">
              <p className="text-[15px] font-semibold text-ink">
                {FLOOR[shop.floor].name} · {FLOOR[shop.floor].theme}
              </p>
              <p className="text-[13px] text-ink-muted">Shop {shop.unitId}</p>
              <Link href={`/directory?shop=${shop.id}`} className="btn btn-primary btn-sm mt-4 w-full">
                <MapTrifold size={16} /> Get directions
              </Link>
            </div>
          </div>
          <div className="rounded-[12px] border border-line p-4 text-[14px]">
            <p className="font-semibold text-ink">About</p>
            <p className="mt-1 text-ink-muted">{shop.description}</p>
            <a href={`tel:${shop.phone}`} className="mt-3 flex items-center gap-2 font-medium text-ink hover:text-accent">
              <Phone size={16} /> {shop.phone}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}

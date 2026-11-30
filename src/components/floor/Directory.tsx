"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Clock, MagnifyingGlass, MapPin, NavigationArrow, Phone, Storefront, X } from "@phosphor-icons/react";
import type { FloorId, ShopCategory } from "@/lib/types";
import { db, useShopMap } from "@/lib/db";
import { CAT, CATEGORIES, FLOOR, FLOORS } from "@/lib/catalog";
import { tokens } from "@/lib/search";
import { cn } from "@/lib/utils";
import { FloorMap } from "./FloorMap";
import { FloorStack } from "./FloorStack";
import { EASE } from "../motion";
import { ShopLogo, Stars } from "../ui";

export function Directory() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const units = db.units.use();
  const shops = db.shops.use();
  const shopMap = useShopMap();

  const initialShop = sp.get("shop");
  const initialFloor = (Number(sp.get("floor")) || (initialShop ? shopMap.get(initialShop)?.floor : 1) || 1) as FloorId;
  const [floor, setFloor] = useState<FloorId>(initialFloor);
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cat, setCat] = useState<ShopCategory | null>((sp.get("cat") as ShopCategory) ?? null);
  const [selected, setSelected] = useState<string | null>(initialShop ? (shopMap.get(initialShop)?.unitId ?? null) : null);
  const [route, setRoute] = useState(!!initialShop);

  // follow ?shop= links (e.g. from product pages) once data is available
  useEffect(() => {
    const id = sp.get("shop");
    if (!id) return;
    const s = shopMap.get(id);
    if (s) {
      setFloor(s.floor);
      setSelected(s.unitId);
      setRoute(true);
    }
  }, [sp, shopMap]);

  useEffect(() => {
    const p = new URLSearchParams();
    p.set("floor", String(floor));
    const sel = units.find((u) => u.id === selected);
    if (sel?.shopId) p.set("shop", sel.shopId);
    if (q) p.set("q", q);
    if (cat) p.set("cat", cat);
    router.replace(`${pathname}?${p.toString()}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [floor, selected, q, cat]);

  const matches = useMemo(() => {
    const qt = tokens(q);
    return shops.filter((s) => (!cat || s.category === cat) && (!qt.length || qt.every((w) => tokens(`${s.name} ${CAT[s.category].label} ${s.unitId}`).some((t) => t.startsWith(w)))));
  }, [shops, q, cat]);
  const filtering = !!q.trim() || !!cat;
  const highlight = useMemo(() => (filtering ? new Set(matches.map((s) => s.unitId)) : null), [filtering, matches]);
  const perFloor = useMemo(() => {
    const c: Partial<Record<FloorId, number>> = {};
    for (const s of matches) c[s.floor] = (c[s.floor] ?? 0) + 1;
    return c;
  }, [matches]);

  const selUnit = units.find((u) => u.id === selected) ?? null;
  const selShop = selUnit?.shopId ? shopMap.get(selUnit.shopId) : undefined;
  const list = [...matches].sort((a, b) => (a.floor === floor ? -1 : 0) - (b.floor === floor ? -1 : 0) || a.floor - b.floor || a.name.localeCompare(b.name));
  const floorCats = useMemo(() => [...new Set(shops.filter((s) => s.floor === floor).map((s) => s.category))], [shops, floor]);

  const pick = (shopId: string) => {
    const s = shopMap.get(shopId);
    if (!s) return;
    setFloor(s.floor);
    setSelected(s.unitId);
    setRoute(true);
    if (window.innerWidth < 1024) document.getElementById("map")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="pb-20">
      <section className="border-b border-line bg-bg-soft pb-8 pt-[120px] md:pt-[140px]">
        <div className="container-site flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="text-eyebrow">Store directory</span>
            <h1 className="text-display mt-3 text-[clamp(2.2rem,5vw,4rem)]">
              Floor <span className="text-accent">map</span>
            </h1>
            <p className="mt-2 max-w-xl text-[15.5px] text-ink-muted">Search any of {shops.length} stores, tap it on the map and follow the red route from the information desk to its door.</p>
          </div>
          <div className="hidden w-[210px] lg:block">
            <FloorStack active={floor} onChange={(f) => { setFloor(f); setSelected(null); }} labels={false} className="-my-6" />
          </div>
        </div>
      </section>

      <div className="container-site mt-8 grid gap-8 lg:grid-cols-[360px_1fr]">
        {/* panel */}
        <aside className="order-2 min-w-0 lg:order-1">
          <div className="lg:sticky lg:top-24">
            <div className="flex h-12 items-center gap-2 rounded-[8px] border border-line bg-surface px-3 focus-within:border-accent">
              <MagnifyingGlass size={18} className="text-accent" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a shop, brand or category" className="h-full flex-1 bg-transparent text-[14.5px] text-ink outline-none placeholder:text-ink-muted" />
              {q && (
                <button onClick={() => setQ("")} className="text-ink-muted" aria-label="Clear">
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="no-scrollbar -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
              <button data-on={!cat} onClick={() => setCat(null)} className="chip !h-8 !text-[12px]">
                All
              </button>
              {CATEGORIES.map((c) => (
                <button key={c.key} data-on={cat === c.key} onClick={() => setCat(cat === c.key ? null : c.key)} className="chip !h-8 !text-[12px]">
                  <span className="h-2 w-2 rounded-full" style={{ background: c.color }} /> {c.short}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {selShop && (
                <motion.div key={selShop.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease: EASE }} className="mt-4 overflow-hidden rounded-[12px] border border-accent/40 bg-surface shadow-[var(--shadow-card)]">
                  <div className="h-1 bg-accent" />
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <ShopLogo shop={selShop} size={52} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[16px] font-semibold leading-tight text-ink">{selShop.name}</p>
                        <p className="text-[12.5px] text-ink-muted">{CAT[selShop.category].label}</p>
                        <Stars value={selShop.rating} size={11} showValue className="mt-1" />
                      </div>
                      <button onClick={() => setSelected(null)} className="text-ink-muted hover:text-ink" aria-label="Close">
                        <X size={16} />
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-[12.5px]">
                      <span className="flex items-center gap-1.5 rounded-[6px] bg-bg-soft px-2.5 py-2 text-ink">
                        <MapPin size={14} className="text-accent" /> {FLOOR[selShop.floor].name} · {selShop.unitId}
                      </span>
                      <span className="flex items-center gap-1.5 rounded-[6px] bg-bg-soft px-2.5 py-2 text-ink">
                        <Clock size={14} className="text-accent" /> {selShop.hours}
                      </span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => setRoute((r) => !r)} className={cn("btn btn-sm flex-1", route ? "btn-primary" : "btn-secondary")}>
                        <NavigationArrow size={15} weight="fill" /> {route ? "Route shown" : "Show route"}
                      </button>
                      {selShop.marketplace ? (
                        <Link href={`/shops/${selShop.id}`} className="btn btn-secondary btn-sm flex-1">
                          <Storefront size={15} /> Shop online
                        </Link>
                      ) : (
                        <a href={`tel:${selShop.phone}`} className="btn btn-secondary btn-sm flex-1">
                          <Phone size={15} /> Call
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-4 flex items-center justify-between">
              <p className="meta-label">{filtering ? `${matches.length} matching stores` : "All stores"}</p>
              {filtering && (
                <button onClick={() => { setQ(""); setCat(null); }} className="text-[12.5px] font-semibold text-accent-text">
                  Reset
                </button>
              )}
            </div>
            <ul className="mt-2 max-h-[52vh] space-y-1 overflow-y-auto pe-1" data-lenis-prevent>
              {list.slice(0, 120).map((s) => {
                const on = selected === s.unitId;
                return (
                  <li key={s.id}>
                    <button onClick={() => pick(s.id)} className={cn("flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 text-start transition", on ? "bg-bg-tint" : "hover:bg-bg-soft")}>
                      <ShopLogo shop={s} size={34} />
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate text-[13.5px] font-medium", on ? "text-accent-text" : "text-ink")}>{s.name}</span>
                        <span className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: CAT[s.category].color }} /> {CAT[s.category].short} · {s.unitId}
                        </span>
                      </span>
                      <span className={cn("rounded-[4px] px-1.5 py-0.5 text-[11px] font-bold", s.floor === floor ? "bg-ink text-bg" : "bg-bg-soft text-ink-muted")}>L{s.floor}</span>
                    </button>
                  </li>
                );
              })}
              {list.length === 0 && <li className="py-8 text-center text-[13.5px] text-ink-muted">No stores match. Try another name.</li>}
            </ul>
          </div>
        </aside>

        {/* map */}
        <div id="map" className="order-1 min-w-0 scroll-mt-24 lg:order-2">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="flex rounded-[10px] border border-line bg-surface p-1">
              {FLOORS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    setFloor(f.id);
                    setSelected(null);
                  }}
                  className={cn("relative grid h-11 w-14 place-items-center rounded-[7px] font-display text-[17px] font-semibold transition", floor === f.id ? "text-white" : "text-ink hover:bg-bg-soft")}
                  aria-label={f.name}
                >
                  {floor === f.id && <motion.span layoutId="floor-btn" className="absolute inset-0 rounded-[7px] bg-accent" transition={{ duration: 0.35, ease: EASE }} />}
                  <span className="relative">L{f.id}</span>
                  {filtering && (perFloor[f.id] ?? 0) > 0 && (
                    <span className={cn("absolute -end-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-bold", floor === f.id ? "bg-ink text-bg" : "bg-accent text-white")}>{perFloor[f.id]}</span>
                  )}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={floor} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="ms-2">
                <p className="font-display text-[20px] font-semibold uppercase leading-none text-ink">{FLOOR[floor].theme}</p>
                <p className="text-[12.5px] text-ink-muted">
                  {FLOOR[floor].name} · {shops.filter((s) => s.floor === floor).length} stores
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="rounded-[14px] border border-line bg-bg-soft p-2 sm:p-4">
            <FloorMap floor={floor} units={units} shops={shopMap} selectedId={selected} onSelect={(id) => { setSelected(id); setRoute(true); }} highlight={highlight} showRoute={route} />
          </div>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-ink-muted">
            {floorCats.map((c) => (
              <button key={c} onClick={() => setCat(cat === c ? null : c)} className={cn("flex items-center gap-1.5 transition hover:text-ink", cat === c && "font-semibold text-ink")}>
                <span className="h-3 w-3 rounded-[3px] border" style={{ background: `color-mix(in srgb, ${CAT[c].color} 25%, transparent)`, borderColor: CAT[c].color }} /> {CAT[c].label}
              </button>
            ))}
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] border border-line bg-[repeating-linear-gradient(45deg,var(--line)_0_2px,transparent_2px_5px)]" /> To let / coming soon
            </span>
            <Link href="/rent?view=map" className="ms-auto flex items-center gap-1 font-semibold text-accent-text">
              Lease a space <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

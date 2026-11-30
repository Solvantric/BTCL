"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CaretDown, FadersHorizontal, MagnifyingGlass, MapPin, SquaresFour, Star, Storefront, X, Rows } from "@phosphor-icons/react";
import type { FloorId, ShopCategory } from "@/lib/types";
import { db, useHydrated, useShopMap } from "@/lib/db";
import { CAT, FLOOR, FLOORS, MARKET_CATEGORIES } from "@/lib/catalog";
import { EMPTY_FILTERS, SORTS, buildIndex, runSearch, shopsSummary, suggest, type Filters, type SortKey } from "@/lib/search";
import { cn, img, money } from "@/lib/utils";
import { ProductCard, ProductCardSkeleton } from "./ProductCard";
import { PriceFilter } from "./PriceFilter";
import { CatIcon } from "../icons";
import { EASE } from "../motion";
import { Drawer, Empty, ShopLogo, Stars } from "../ui";

const PAGE = 24;

function parse(sp: URLSearchParams): Filters {
  const list = (k: string) => (sp.get(k) ? sp.get(k)!.split(",").filter(Boolean) : []);
  return {
    q: sp.get("q") ?? "",
    cats: list("cat") as ShopCategory[],
    shops: list("shop"),
    floors: list("floor").map(Number) as FloorId[],
    min: sp.get("min") ? Number(sp.get("min")) : null,
    max: sp.get("max") ? Number(sp.get("max")) : null,
    rating: Number(sp.get("rating") ?? 0),
    inStock: sp.get("stock") === "1",
    onSale: sp.get("sale") === "1",
    sort: (sp.get("sort") as SortKey) ?? "relevance",
  };
}
function serialize(f: Filters) {
  const sp = new URLSearchParams();
  if (f.q) sp.set("q", f.q);
  if (f.cats.length) sp.set("cat", f.cats.join(","));
  if (f.shops.length) sp.set("shop", f.shops.join(","));
  if (f.floors.length) sp.set("floor", f.floors.join(","));
  if (f.min != null) sp.set("min", String(f.min));
  if (f.max != null) sp.set("max", String(f.max));
  if (f.rating) sp.set("rating", String(f.rating));
  if (f.inStock) sp.set("stock", "1");
  if (f.onSale) sp.set("sale", "1");
  if (f.sort !== "relevance") sp.set("sort", f.sort);
  return sp.toString();
}

export function Marketplace() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useHydrated();
  const f = useMemo(() => parse(new URLSearchParams(sp.toString())), [sp]);
  const set = useCallback(
    (patch: Partial<Filters>) => {
      const next = { ...f, ...patch };
      const qs = serialize(next);
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [f, pathname, router]
  );
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const products = db.products.use();
  const shops = db.shops.use();
  const shopMap = useShopMap();
  const index = useMemo(() => buildIndex(products, shopMap), [products, shopMap]);
  const results = useMemo(() => runSearch(index, shopMap, f), [index, shopMap, f]);

  // facet counts — each facet ignores its own selection
  const facet = useMemo(() => {
    const cats = new Map<string, number>();
    for (const p of runSearch(index, shopMap, f, { ignore: ["cats"] })) cats.set(p.category, (cats.get(p.category) ?? 0) + 1);
    const shopC = new Map<string, number>();
    for (const p of runSearch(index, shopMap, f, { ignore: ["shops"] })) shopC.set(p.shopId, (shopC.get(p.shopId) ?? 0) + 1);
    const floors = new Map<number, number>();
    for (const p of runSearch(index, shopMap, f, { ignore: ["floors"] })) {
      const fl = shopMap.get(p.shopId)?.floor ?? 0;
      floors.set(fl, (floors.get(fl) ?? 0) + 1);
    }
    const prices = runSearch(index, shopMap, f, { ignore: ["min", "max"] }).map((p) => p.price);
    return { cats, shops: shopC, floors, prices };
  }, [index, shopMap, f]);

  const sellers = useMemo(() => (f.q ? shopsSummary(runSearch(index, shopMap, f, { ignore: ["shops"] })) : []), [index, shopMap, f]);

  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setLimit(PAGE), [sp]);
  const [dense, setDense] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);

  const activeCount = f.cats.length + f.shops.length + f.floors.length + (f.min != null || f.max != null ? 1 : 0) + (f.rating ? 1 : 0) + (f.inStock ? 1 : 0) + (f.onSale ? 1 : 0);
  const title = f.q ? `“${f.q}”` : f.cats.length === 1 ? CAT[f.cats[0]].label : "All products";

  const filters = (
    <FilterPanel
      f={f}
      set={set}
      toggle={toggle}
      facet={facet}
      shops={shops.filter((s) => s.marketplace)}
    />
  );

  return (
    <div className="pb-24">
      {/* top band */}
      <section className="relative overflow-hidden border-b border-line bg-bg-soft pb-8 pt-[120px] md:pt-[140px]">
        <div className="container-site">
          <nav className="mb-4 text-[12.5px] text-ink-muted">
            <Link href="/" className="hover:text-accent">Home</Link> <span className="mx-1.5">/</span> <span className="text-ink">Marketplace</span>
          </nav>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-display text-[clamp(2.2rem,5vw,4rem)]">
                Shop the <span className="text-accent">mall</span>
              </h1>
              <p className="mt-2 max-w-xl text-[15.5px] text-ink-muted">Every product from every participating store in Bashundhara City. Compare shops, filter by price, and pick up in-store or get it delivered.</p>
            </div>
            <SearchBox value={f.q} onSubmit={(q) => set({ q, sort: q ? f.sort : f.sort === "relevance" ? "relevance" : f.sort })} />
          </div>

          <div className="no-scrollbar -mx-1 mt-7 flex gap-2 overflow-x-auto px-1 pb-1">
            <button data-on={f.cats.length === 0} onClick={() => set({ cats: [] })} className="chip">
              <SquaresFour size={15} /> All
            </button>
            {MARKET_CATEGORIES.map((c) => (
              <button key={c.key} data-on={f.cats.includes(c.key)} onClick={() => set({ cats: f.cats.length === 1 && f.cats[0] === c.key ? [] : [c.key] })} className="chip">
                <CatIcon cat={c.key} size={15} /> {c.short}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container-site">
        {/* shops selling this */}
        <AnimatePresence>
          {f.q && sellers.length > 0 && (
            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="pt-8">
              <div className="mb-3 flex items-end justify-between">
                <div>
                  <p className="meta-label">Compare shops</p>
                  <p className="text-[16px] font-semibold text-ink">
                    {sellers.length} shop{sellers.length > 1 ? "s" : ""} sell “{f.q}” in Bashundhara City
                  </p>
                </div>
                {f.shops.length > 0 && (
                  <button onClick={() => set({ shops: [] })} className="text-[13px] font-semibold text-accent-text hover:underline">
                    Show all shops
                  </button>
                )}
              </div>
              <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-2" data-lenis-prevent>
                {sellers.map((s, i) => {
                  const shop = shopMap.get(s.shopId);
                  if (!shop) return null;
                  const on = f.shops.includes(s.shopId);
                  const cheapest = i === sellers.reduce((best, x, k) => (x.min < sellers[best].min ? k : best), 0);
                  return (
                    <motion.button
                      key={s.shopId}
                      layout
                      onClick={() => set({ shops: toggle(f.shops, s.shopId) })}
                      className={cn("relative flex w-[250px] shrink-0 items-center gap-3 rounded-[10px] border bg-surface p-3 text-start transition", on ? "border-accent ring-2 ring-accent/20" : "border-line hover:border-ink-muted")}
                    >
                      {cheapest && <span className="absolute -top-2 end-3 rounded-[3px] bg-[#12B76A] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Lowest price</span>}
                      <ShopLogo shop={shop} size={44} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-semibold text-ink">{shop.name}</span>
                        <span className="flex items-center gap-1 text-[11.5px] text-ink-muted">
                          <MapPin size={11} /> {FLOOR[shop.floor].name} · {shop.unitId}
                        </span>
                        <span className="mt-0.5 flex items-center gap-2 text-[12px]">
                          <span className="font-semibold tabular text-ink">{s.min === s.max ? money(s.min) : `${money(s.min)} – ${money(s.max)}`}</span>
                          <span className="text-ink-muted">· {s.count} item{s.count > 1 ? "s" : ""}</span>
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <div className="mt-8 grid gap-10 lg:grid-cols-[270px_1fr]">
          {/* desktop filters */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pe-2" data-lenis-prevent>
              {filters}
            </div>
          </aside>

          <div className="min-w-0">
            {/* toolbar */}
            <div className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
              <div className="me-auto">
                <h2 className="text-[19px] font-semibold text-ink">{title}</h2>
                <p className="text-[13px] text-ink-muted">{hydrated ? `${results.length} product${results.length === 1 ? "" : "s"}` : "Loading…"}</p>
              </div>
              <button onClick={() => setMobileFilters(true)} className="chip lg:hidden">
                <FadersHorizontal size={15} /> Filters {activeCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] text-white">{activeCount}</span>}
              </button>
              <label className="relative">
                <span className="sr-only">Sort by</span>
                <select value={f.sort} onChange={(e) => set({ sort: e.target.value as SortKey })} className="field !h-[34px] !w-auto !rounded-full !pe-9 !text-[13px] appearance-none">
                  {SORTS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <CaretDown size={13} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
              </label>
              <div className="hidden overflow-hidden rounded-full border border-line md:flex">
                <button onClick={() => setDense(false)} className={cn("grid h-[34px] w-10 place-items-center", !dense ? "bg-ink text-bg" : "text-ink-muted")} aria-label="Large grid">
                  <Rows size={15} />
                </button>
                <button onClick={() => setDense(true)} className={cn("grid h-[34px] w-10 place-items-center", dense ? "bg-ink text-bg" : "text-ink-muted")} aria-label="Dense grid">
                  <SquaresFour size={15} />
                </button>
              </div>
            </div>

            {/* active filter pills */}
            {activeCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 py-4">
                {f.cats.map((c) => (
                  <Pill key={c} onRemove={() => set({ cats: f.cats.filter((x) => x !== c) })}>{CAT[c].label}</Pill>
                ))}
                {f.shops.map((s) => (
                  <Pill key={s} onRemove={() => set({ shops: f.shops.filter((x) => x !== s) })}>{shopMap.get(s)?.name}</Pill>
                ))}
                {f.floors.map((fl) => (
                  <Pill key={fl} onRemove={() => set({ floors: f.floors.filter((x) => x !== fl) })}>Level {fl}</Pill>
                ))}
                {(f.min != null || f.max != null) && (
                  <Pill onRemove={() => set({ min: null, max: null })}>
                    {f.min != null ? money(f.min) : "Any"} – {f.max != null ? money(f.max) : "Any"}
                  </Pill>
                )}
                {f.rating > 0 && <Pill onRemove={() => set({ rating: 0 })}>{f.rating}★ & up</Pill>}
                {f.inStock && <Pill onRemove={() => set({ inStock: false })}>In stock</Pill>}
                {f.onSale && <Pill onRemove={() => set({ onSale: false })}>On sale</Pill>}
                <button onClick={() => set({ ...EMPTY_FILTERS, q: f.q, sort: f.sort })} className="ms-1 text-[13px] font-semibold text-accent-text hover:underline">
                  Clear all
                </button>
              </div>
            )}

            {/* grid */}
            {!hydrated ? (
              <div className={cn("mt-6 grid gap-x-5 gap-y-10", dense ? "grid-cols-2 md:grid-cols-4 xl:grid-cols-5" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4")}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : results.length === 0 ? (
              <NoResults q={f.q} index={index} shops={shops} onPick={(q) => set({ ...EMPTY_FILTERS, q })} onClear={() => set({ ...EMPTY_FILTERS, q: f.q })} hasFilters={activeCount > 0} />
            ) : (
              <>
                <motion.div layout className={cn("mt-6 grid gap-x-5 gap-y-10", dense ? "grid-cols-2 md:grid-cols-4 xl:grid-cols-5" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4")}>
                  {results.slice(0, limit).map((p, i) => (
                    <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: Math.min(i % PAGE, 12) * 0.03, ease: EASE }}>
                      <ProductCard p={p} shop={shopMap.get(p.shopId)} priority={i < 4} />
                    </motion.div>
                  ))}
                </motion.div>
                {limit < results.length && (
                  <div className="mt-14 flex flex-col items-center gap-3">
                    <p className="text-[13px] text-ink-muted">
                      Showing {limit} of {results.length}
                    </p>
                    <div className="h-1 w-48 overflow-hidden rounded bg-line">
                      <div className="h-full bg-accent" style={{ width: `${(limit / results.length) * 100}%` }} />
                    </div>
                    <button onClick={() => setLimit((l) => l + PAGE)} className="btn btn-secondary btn-sm mt-2">
                      Load more
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <Drawer open={mobileFilters} onClose={() => setMobileFilters(false)} side="left" label="Filters">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <p className="text-[17px] font-semibold text-ink">Filters</p>
          <button onClick={() => setMobileFilters(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-bg-soft" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{filters}</div>
        <div className="flex gap-2 border-t border-line p-4">
          <button onClick={() => set({ ...EMPTY_FILTERS, q: f.q })} className="btn btn-secondary btn-sm flex-1">
            Reset
          </button>
          <button onClick={() => setMobileFilters(false)} className="btn btn-primary btn-sm flex-[2]">
            Show {results.length} products
          </button>
        </div>
      </Drawer>
    </div>
  );
}

function Pill({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <motion.span layout initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-bg-tint ps-3 pe-1.5 text-[12.5px] font-medium text-accent-text">
      {children}
      <button onClick={onRemove} className="grid h-5 w-5 place-items-center rounded-full hover:bg-accent hover:text-white" aria-label="Remove filter">
        <X size={11} weight="bold" />
      </button>
    </motion.span>
  );
}

function SearchBox({ value, onSubmit }: { value: string; onSubmit: (q: string) => void }) {
  const [q, setQ] = useState(value);
  const [focus, setFocus] = useState(false);
  const products = db.products.use();
  const shops = db.shops.use();
  const shopMap = useShopMap();
  const index = useMemo(() => buildIndex(products, shopMap), [products, shopMap]);
  const res = useMemo(() => suggest(index, shops, q), [index, shops, q]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setQ(value), [value]);
  const open = focus && q.trim() && q.trim() !== value && (res.products.length > 0 || res.shops.length > 0);

  return (
    <div ref={box} className="relative w-full lg:max-w-[460px]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(q.trim());
          setFocus(false);
          (document.activeElement as HTMLElement)?.blur();
        }}
        className="flex h-14 items-center gap-2 rounded-[8px] border border-line bg-surface ps-4 pe-1.5 shadow-sm transition focus-within:border-accent focus-within:shadow-[0_0_0_4px_var(--accent-glow)]"
      >
        <MagnifyingGlass size={20} className="text-accent" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 150)}
          placeholder="Search sunglasses, saree, phone…"
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-muted"
          aria-label="Search products"
        />
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              onSubmit("");
            }}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-muted hover:bg-bg-soft"
            aria-label="Clear"
          >
            <X size={15} />
          </button>
        )}
        <button className="btn btn-primary !h-11 !px-5">Search</button>
      </form>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-[10px] border border-line bg-surface shadow-[var(--shadow-pop)]">
            <ul className="p-1.5">
              {res.products.map((p) => (
                <li key={p.id}>
                  <button onMouseDown={() => onSubmit(p.name)} className="flex w-full items-center gap-3 rounded-[6px] px-2.5 py-2 text-start hover:bg-bg-soft">
                    <MagnifyingGlass size={14} className="text-ink-muted" />
                    <span className="flex-1 truncate text-[14px] text-ink">{p.name}</span>
                    <span className="text-[12px] text-ink-muted">{CAT[p.category].short}</span>
                  </button>
                </li>
              ))}
              {res.shops.map((s) => (
                <li key={s.id}>
                  <Link href={`/shops/${s.id}`} className="flex w-full items-center gap-3 rounded-[6px] px-2.5 py-2 hover:bg-bg-soft">
                    <Storefront size={14} className="text-accent" />
                    <span className="flex-1 truncate text-[14px] text-ink">{s.name}</span>
                    <span className="text-[12px] text-ink-muted">Store</span>
                  </Link>
                </li>
              ))}
            </ul>
            <button onMouseDown={() => onSubmit(q.trim())} className="flex w-full items-center justify-between border-t border-line bg-surface-2 px-4 py-2.5 text-[13px] font-semibold text-accent-text">
              See all {res.total} results <ArrowRight size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line py-5 first:pt-0">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-[13px] font-bold uppercase tracking-[0.12em] text-ink">
        {title}
        <CaretDown size={14} className={cn("transition", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
            <div className="pt-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Check({ on, onClick, label, count, icon }: { on: boolean; onClick: () => void; label: React.ReactNode; count?: number; icon?: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={count === 0 && !on} className="group flex w-full items-center gap-2.5 py-1.5 text-start text-[14px] disabled:opacity-40">
      <span className={cn("grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[4px] border transition", on ? "border-accent bg-accent text-white" : "border-line bg-surface group-hover:border-ink-muted")}>
        {on && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4l2.5 2.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </span>
      {icon}
      <span className={cn("flex-1 truncate", on ? "font-semibold text-ink" : "text-ink-body")}>{label}</span>
      {count != null && <span className="text-[12px] tabular text-ink-muted">{count}</span>}
    </button>
  );
}

function FilterPanel({
  f,
  set,
  toggle,
  facet,
  shops,
}: {
  f: Filters;
  set: (p: Partial<Filters>) => void;
  toggle: <T>(arr: T[], v: T) => T[];
  facet: { cats: Map<string, number>; shops: Map<string, number>; floors: Map<number, number>; prices: number[] };
  shops: { id: string; name: string; floor: FloorId }[];
}) {
  const [shopQ, setShopQ] = useState("");
  const [allShops, setAllShops] = useState(false);
  const shopList = shops
    .filter((s) => (facet.shops.get(s.id) ?? 0) > 0 || f.shops.includes(s.id))
    .filter((s) => !shopQ || s.name.toLowerCase().includes(shopQ.toLowerCase()))
    .sort((a, b) => (facet.shops.get(b.id) ?? 0) - (facet.shops.get(a.id) ?? 0));
  return (
    <div>
      <Section title="Price">
        <PriceFilter prices={facet.prices} min={f.min} max={f.max} onChange={(min, max) => set({ min, max })} />
      </Section>
      <Section title="Category">
        {MARKET_CATEGORIES.map((c) => (
          <Check key={c.key} on={f.cats.includes(c.key)} onClick={() => set({ cats: toggle(f.cats, c.key) })} label={c.label} count={facet.cats.get(c.key) ?? 0} icon={<CatIcon cat={c.key} size={15} className="text-ink-muted" />} />
        ))}
      </Section>
      <Section title="Shop">
        <input value={shopQ} onChange={(e) => setShopQ(e.target.value)} placeholder="Find a shop…" className="field mb-2 !h-9 !text-[13px]" />
        {(allShops ? shopList : shopList.slice(0, 8)).map((s) => (
          <Check key={s.id} on={f.shops.includes(s.id)} onClick={() => set({ shops: toggle(f.shops, s.id) })} label={s.name} count={facet.shops.get(s.id) ?? 0} />
        ))}
        {shopList.length > 8 && (
          <button onClick={() => setAllShops((a) => !a)} className="mt-1 text-[13px] font-semibold text-accent-text">
            {allShops ? "Show fewer" : `Show all ${shopList.length} shops`}
          </button>
        )}
        {shopList.length === 0 && <p className="text-[13px] text-ink-muted">No shops match.</p>}
      </Section>
      <Section title="Customer rating">
        {[4.5, 4, 3.5].map((r) => (
          <Check
            key={r}
            on={f.rating === r}
            onClick={() => set({ rating: f.rating === r ? 0 : r })}
            label={
              <span className="flex items-center gap-1.5">
                <Stars value={r} size={13} /> {r} & up
              </span>
            }
          />
        ))}
      </Section>
      <Section title="Floor">
        {FLOORS.filter((fl) => fl.id !== 5).map((fl) => (
          <Check key={fl.id} on={f.floors.includes(fl.id)} onClick={() => set({ floors: toggle(f.floors, fl.id) })} label={`${fl.name} · ${fl.theme}`} count={facet.floors.get(fl.id) ?? 0} />
        ))}
      </Section>
      <Section title="Availability">
        <Check on={f.inStock} onClick={() => set({ inStock: !f.inStock })} label="In stock only" />
        <Check on={f.onSale} onClick={() => set({ onSale: !f.onSale })} label={<span className="flex items-center gap-1.5">On sale <span className="rounded-[3px] bg-accent px-1 text-[10px] font-bold text-white">%</span></span>} />
      </Section>
    </div>
  );
}

function NoResults({ q, index, shops, onPick, onClear, hasFilters }: { q: string; index: ReturnType<typeof buildIndex>; shops: { id: string; name: string; marketplace: boolean }[]; onPick: (q: string) => void; onClear: () => void; hasFilters: boolean }) {
  const ideas = ["Sunglasses", "Smartwatch", "Saree", "Sneakers", "Perfume", "Headphones"];
  return (
    <Empty
      className="mt-6 rounded-[12px] border border-dashed border-line"
      icon={<MagnifyingGlass size={26} />}
      title={q ? `No products found for “${q}”` : "No products match these filters"}
      sub={hasFilters ? "Try removing a filter or widening the price range." : "Check the spelling or try a broader word."}
      action={
        <div className="flex flex-col items-center gap-4">
          {hasFilters && (
            <button onClick={onClear} className="btn btn-primary btn-sm">
              Clear filters
            </button>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            {ideas.map((i) => (
              <button key={i} onClick={() => onPick(i)} className="chip">
                {i}
              </button>
            ))}
          </div>
          <Link href={`/directory${q ? `?q=${encodeURIComponent(q)}` : ""}`} className="text-[13px] font-semibold text-accent-text hover:underline">
            Search the store directory instead →
          </Link>
        </div>
      }
    />
  );
}


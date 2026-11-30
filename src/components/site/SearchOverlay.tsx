"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, MagnifyingGlass, Storefront, X } from "@phosphor-icons/react";
import { db, useShopMap } from "@/lib/db";
import { buildIndex, suggest, tokens } from "@/lib/search";
import { CAT, MARKET_CATEGORIES } from "@/lib/catalog";
import { img, money } from "@/lib/utils";
import { CatIcon } from "../icons";
import { EASE } from "../motion";
import { ShopLogo, useEsc, useScrollLock } from "../ui";
import { LevelTag, useFocusTrap } from "./kit";

const POPULAR = ["Sunglasses", "Saree", "Smartwatch", "Sneakers", "Perfume", "Headphones", "Panjabi", "Laptop"];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const products = db.products.use();
  const shops = db.shops.use();
  const shopMap = useShopMap();
  const index = useMemo(() => buildIndex(products, shopMap), [products, shopMap]);
  const res = useMemo(() => suggest(index, shops, q), [index, shops, q]);
  // any store in the mall (incl. food & services) by name
  const directory = useMemo(() => {
    const qt = tokens(q);
    if (!qt.length) return [];
    return shops.filter((s) => qt.every((w) => tokens(s.name + " " + CAT[s.category].label).some((t) => t.startsWith(w)))).slice(0, 5);
  }, [shops, q]);
  useScrollLock(open);
  useEsc(open, onClose);
  const trap = useFocusTrap<HTMLDivElement>(open);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else setQ("");
  }, [open]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  // arrow keys walk through the results, command-palette style
  const onArrows = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const list = [inputRef.current!, ...e.currentTarget.querySelectorAll<HTMLElement>("[data-results] :is(a,button)")];
    const at = list.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    list[(at + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length]?.focus();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div ref={trap} role="dialog" aria-modal="true" aria-label="Search" onKeyDown={onArrows} className="fixed inset-0 z-[90]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <div className="absolute inset-0 bg-bg/80 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative mx-auto mt-0 w-full max-w-3xl overflow-hidden border border-line bg-surface shadow-[var(--shadow-pop)] sm:mt-[8vh] sm:rounded-[4px]"
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (q.trim()) go(`/marketplace?q=${encodeURIComponent(q.trim())}`);
              }}
              className="flex items-center gap-3 border-b border-line px-5 transition-colors focus-within:border-accent"
            >
              <MagnifyingGlass size={22} className="text-accent" />
              <input
                ref={inputRef}
                aria-label="Search products, brands or shops"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search products, brands or any shop in the mall…"
                className="h-[64px] flex-1 bg-transparent text-[17px] text-ink !outline-none placeholder:text-ink-muted"
              />
              <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-[4px] text-ink-muted hover:bg-bg-soft hover:text-ink" aria-label="Close search">
                <X size={18} />
              </button>
            </form>

            <div data-results className="max-h-[70vh] overflow-y-auto p-5">
              {!q.trim() ? (
                <div>
                  <p className="meta-label mb-3">Popular searches</p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR.map((p) => (
                      <button key={p} className="chip" onClick={() => setQ(p)}>
                        <MagnifyingGlass size={13} /> {p}
                      </button>
                    ))}
                  </div>
                  <p className="meta-label mb-3 mt-7">Browse categories</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {MARKET_CATEGORIES.slice(0, 8).map((c) => (
                      <button key={c.key} onClick={() => go(`/marketplace?cat=${c.key}`)} className="group flex items-center gap-2.5 rounded-[4px] border border-line p-2.5 text-start text-[13px] font-medium text-ink transition hover:border-accent">
                        <CatIcon cat={c.key} size={18} className="text-accent" /> {c.short}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
                  <div>
                    <p className="meta-label mb-2">Products {res.total ? `· ${res.total} found` : ""}</p>
                    {res.products.length === 0 && <p className="py-6 text-[14px] text-ink-muted">No products match “{q}”. Try another word — we also understand Banglish like “chosma” or “shari”.</p>}
                    <ul>
                      {res.products.map((p) => {
                        const s = shopMap.get(p.shopId);
                        return (
                          <li key={p.id}>
                            <button onClick={() => go(`/marketplace?q=${encodeURIComponent(p.name)}`)} className="flex w-full items-center gap-3 rounded-[4px] p-2 text-start transition hover:bg-bg-soft">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={img(p.images[0], 120, 120)} alt="" className="h-12 w-12 rounded-[4px] object-cover" />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[14px] font-medium text-ink">{p.name}</span>
                                <span className="block truncate text-[12.5px] text-ink-muted">from {money(p.price)} · {s?.name}</span>
                              </span>
                              <ArrowUpRight size={16} className="text-ink-muted" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    {res.total > 0 && (
                      <button onClick={() => go(`/marketplace?q=${encodeURIComponent(q.trim())}`)} className="mt-2 flex w-full items-center justify-between rounded-[4px] bg-bg-tint px-4 py-3 text-[14px] font-semibold text-accent-text">
                        See all {res.total} results for “{q.trim()}”
                        <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                  <div>
                    {res.cats.length > 0 && (
                      <>
                        <p className="meta-label mb-2">Categories</p>
                        <div className="mb-5 flex flex-wrap gap-2">
                          {res.cats.map((c) => (
                            <button key={c.key} onClick={() => go(`/marketplace?cat=${c.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`)} className="chip">
                              <CatIcon cat={c.key} size={14} /> {c.label}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                    <p className="meta-label mb-2">Find a shop in the mall</p>
                    {directory.length === 0 && <p className="text-[13px] text-ink-muted">No shop names match.</p>}
                    <ul className="space-y-1">
                      {directory.map((s) => (
                        <li key={s.id}>
                          <Link href={`/directory?shop=${s.id}`} onClick={onClose} className="flex items-center gap-3 rounded-[4px] p-2 transition hover:bg-bg-soft">
                            <ShopLogo shop={s} size={36} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13.5px] font-medium text-ink">{s.name}</span>
                              <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink-muted">
                                <LevelTag floor={s.floor} /> {s.unitId}
                              </span>
                            </span>
                            {s.marketplace ? <Storefront size={16} className="text-accent" /> : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-line bg-bg-soft px-5 py-2.5 text-[12px] text-ink-muted">
              <span>Press <kbd className="rounded border border-line bg-surface px-1">Enter</kbd> to search the marketplace</span>
              <span className="hidden sm:inline"><kbd className="rounded border border-line bg-surface px-1">Esc</kbd> to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

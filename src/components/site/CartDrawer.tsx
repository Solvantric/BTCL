"use client";
import { useMemo } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, MapPin, ShoppingBag, Trash, X } from "@phosphor-icons/react";
import { db, useCart, useHydrated, useShopMap } from "@/lib/db";
import { FLOOR } from "@/lib/catalog";
import { img, money } from "@/lib/utils";
import type { Product, Shop } from "@/lib/types";
import { Drawer, Empty, QtyStepper, ShopLogo } from "../ui";

export function useCartGroups() {
  const lines = useCart((s) => s.lines);
  const products = db.products.use();
  const shopMap = useShopMap();
  return useMemo(() => {
    const pm = new Map(products.map((p) => [p.id, p]));
    const groups = new Map<string, { shop: Shop; items: { p: Product; qty: number }[]; subtotal: number }>();
    for (const l of lines) {
      const p = pm.get(l.productId);
      if (!p) continue;
      const shop = shopMap.get(p.shopId);
      if (!shop) continue;
      const g = groups.get(shop.id) ?? { shop, items: [], subtotal: 0 };
      g.items.push({ p, qty: l.qty });
      g.subtotal += p.price * l.qty;
      groups.set(shop.id, g);
    }
    const list = [...groups.values()];
    return { groups: list, total: list.reduce((s, g) => s + g.subtotal, 0), count: lines.reduce((s, l) => s + l.qty, 0) };
  }, [lines, products, shopMap]);
}

export function CartDrawer() {
  const open = useCart((s) => s.open);
  const setOpen = useCart((s) => s.setOpen);
  const setQty = useCart((s) => s.setQty);
  const hydrated = useHydrated();
  const { groups, total, count } = useCartGroups();
  const close = () => setOpen(false);

  return (
    <Drawer open={open} onClose={close} label="Shopping bag">
      <div className="flex items-center justify-between border-b border-line px-6 py-5">
        <div>
          <p className="font-display text-[22px] uppercase text-ink">Your bag</p>
          <p className="text-[13px] text-ink-muted">{count} item{count === 1 ? "" : "s"} from {groups.length} shop{groups.length === 1 ? "" : "s"}</p>
        </div>
        <button onClick={close} className="grid h-10 w-10 place-items-center rounded-full hover:bg-bg-soft" aria-label="Close bag">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {!hydrated || groups.length === 0 ? (
          <Empty
            icon={<ShoppingBag size={26} />}
            title="Your bag is empty"
            sub="Browse products from hundreds of mall stores and pick up in-store or get them delivered."
            action={
              <Link href="/marketplace" onClick={close} className="btn btn-primary btn-sm">
                Start shopping <ArrowRight size={14} />
              </Link>
            }
          />
        ) : (
          <div className="space-y-6">
            <AnimatePresence initial={false}>
              {groups.map((g) => (
                <motion.div key={g.shop.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="rounded-[10px] border border-line">
                  <div className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-3">
                    <ShopLogo shop={g.shop} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-ink">{g.shop.name}</p>
                      <p className="flex items-center gap-1 text-[12px] text-ink-muted">
                        <MapPin size={12} /> {FLOOR[g.shop.floor].name} · Shop {g.shop.unitId}
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold tabular text-ink">{money(g.subtotal)}</span>
                  </div>
                  <ul className="divide-y divide-line">
                    <AnimatePresence initial={false}>
                      {g.items.map(({ p, qty }) => (
                        <motion.li key={p.id} layout exit={{ opacity: 0, x: 40 }} className="flex gap-3 p-4">
                          <Link href={`/marketplace/${p.id}`} onClick={close} className="shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img(p.images[0], 160, 160)} alt="" className="h-20 w-20 rounded-[8px] object-cover" />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link href={`/marketplace/${p.id}`} onClick={close} className="line-clamp-2 text-[14px] font-medium text-ink hover:text-accent-text">
                              {p.name}
                            </Link>
                            <p className="mt-0.5 text-[13px] text-ink-muted">{money(p.price)}</p>
                            <div className="mt-2 flex items-center justify-between">
                              <QtyStepper size="sm" value={qty} max={Math.max(1, p.stock)} onChange={(v) => setQty(p.id, v)} />
                              <button onClick={() => setQty(p.id, 0)} className="text-ink-muted transition hover:text-[var(--bad)]" aria-label="Remove">
                                <Trash size={17} />
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {hydrated && groups.length > 0 && (
        <div className="border-t border-line px-6 py-5">
          <div className="mb-1 flex items-center justify-between text-[14px]">
            <span className="text-ink-muted">Subtotal</span>
            <span className="font-display text-[24px] font-semibold tabular text-ink">{money(total)}</span>
          </div>
          <p className="mb-4 text-[12.5px] text-ink-muted">Each shop gets its own order. Pickup is free; delivery in Dhaka from ৳80 per shop.</p>
          <Link href="/checkout" onClick={close} className="btn btn-primary w-full">
            Checkout <ArrowRight size={16} weight="bold" />
          </Link>
        </div>
      )}
    </Drawer>
  );
}

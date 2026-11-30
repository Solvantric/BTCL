"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, MapTrifold, Package, Storefront, Truck } from "@phosphor-icons/react";
import { db, useHydrated, useShopMap } from "@/lib/db";
import { FLOOR } from "@/lib/catalog";
import { money } from "@/lib/utils";
import { EASE } from "../motion";
import { Empty, ShopLogo } from "../ui";

export function OrderDone({ group }: { group: string }) {
  const hydrated = useHydrated();
  const orders = db.orders.use().filter((o) => o.groupCode === group);
  const shopMap = useShopMap();
  if (!hydrated) return <div className="min-h-screen" />;
  if (!orders.length)
    return (
      <div className="container-site pb-24 pt-40">
        <Empty icon={<Package size={26} />} title="Order not found" action={<Link href="/marketplace" className="btn btn-primary btn-sm">Back to marketplace</Link>} />
      </div>
    );
  const total = orders.reduce((s, o) => s + o.total, 0);
  const pickup = orders[0].fulfilment === "pickup";
  return (
    <div className="pb-24 pt-[130px]">
      <div className="container-site max-w-3xl">
        <div className="text-center">
          <motion.svg viewBox="0 0 80 80" className="mx-auto h-24 w-24" initial="h" animate="v">
            <motion.circle cx="40" cy="40" r="36" fill="none" stroke="#12B76A" strokeWidth="4" variants={{ h: { pathLength: 0 }, v: { pathLength: 1 } }} transition={{ duration: 0.8, ease: EASE }} />
            <motion.path d="M24 41l11 11 21-23" fill="none" stroke="#12B76A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" variants={{ h: { pathLength: 0 }, v: { pathLength: 1 } }} transition={{ duration: 0.5, delay: 0.7, ease: EASE }} />
          </motion.svg>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7, ease: EASE }} className="text-display mt-6 text-[clamp(2rem,4.5vw,3.4rem)]">
            Order <span className="text-accent">placed!</span>
          </motion.h1>
          <p className="mt-2 text-[15.5px] text-ink-muted">
            Thank you, {orders[0].customer.name.split(" ")[0]}. {orders.length > 1 ? `${orders.length} shops have` : "The shop has"} received your order and will call {orders[0].customer.phone} to confirm.
          </p>
          <p className="mt-3 inline-block rounded-full bg-bg-soft px-4 py-1.5 text-[13px] text-ink">
            Reference <b className="tabular">{group}</b> · Total <b className="tabular">{money(total)}</b>
          </p>
        </div>

        <div className="mt-10 space-y-4">
          {orders.map((o, i) => {
            const s = shopMap.get(o.shopId)!;
            return (
              <motion.div key={o.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.1, duration: 0.6, ease: EASE }} className="rounded-[12px] border border-line p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <ShopLogo shop={s} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-ink">{s.name}</p>
                    <p className="text-[12.5px] text-ink-muted">
                      {FLOOR[s.floor].name} · shop {s.unitId} · order {o.code}
                    </p>
                  </div>
                  <span className="pill pill-warn">Waiting for shop</span>
                </div>
                <ul className="mt-4 space-y-1 text-[13.5px]">
                  {o.items.map((it) => (
                    <li key={it.productId} className="flex justify-between">
                      <span className="text-ink-body">
                        {it.qty} × {it.name}
                      </span>
                      <span className="tabular text-ink">{money(it.price * it.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-[13px]">
                  <span className="flex items-center gap-1.5 text-ink-muted">
                    {pickup ? <Storefront size={15} /> : <Truck size={15} />}
                    {pickup ? "Pick up at the counter — show this reference" : `Delivery to ${o.customer.address}`}
                  </span>
                  {pickup && (
                    <Link href={`/directory?shop=${s.id}`} className="flex items-center gap-1.5 font-semibold text-accent-text hover:underline">
                      <MapTrifold size={15} /> Directions to shop
                    </Link>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
        <div className="mt-10 flex justify-center gap-3">
          <Link href="/marketplace" className="btn btn-primary">
            Continue shopping <ArrowRight size={16} weight="bold" />
          </Link>
        </div>
      </div>
    </div>
  );
}

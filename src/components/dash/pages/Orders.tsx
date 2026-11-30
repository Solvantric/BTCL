"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ClipboardText, MapPin, Phone, Storefront, Truck, X, EnvelopeSimple, Money, DeviceMobile, CreditCard } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Order, OrderStatus } from "@/lib/types";
import { db, useSession, useShopMap } from "@/lib/db";
import { ORDER_META } from "@/lib/billing";
import { cn, fmtDateTime, img, money, timeAgo } from "@/lib/utils";
import { Btn, Card, PageHeader, SearchInput, Select, Tabs } from "../kit";
import { Drawer, Empty, ShopLogo } from "../../ui";
import { EASE } from "../../motion";

const PAY = { cod: ["Cash / pay at counter", Money], bkash: ["bKash", DeviceMobile], card: ["Card", CreditCard] } as const;

export function OrdersPage() {
  const role = useSession((s) => s.role);
  const shopId = useSession((s) => s.shopId);
  const all = db.orders.use();
  const shops = db.shops.use();
  const shopMap = useShopMap();
  const isAdmin = role === "admin";
  const mine = useMemo(() => (isAdmin ? all : all.filter((o) => o.shopId === shopId)), [all, isAdmin, shopId]);
  const [tab, setTab] = useState<OrderStatus | "all">(isAdmin ? "all" : "new");
  const [q, setQ] = useState("");
  const [shopF, setShopF] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const list = mine
    .filter((o) => tab === "all" || o.status === tab)
    .filter((o) => shopF === "all" || o.shopId === shopF)
    .filter((o) => !q || `${o.code} ${o.customer.name} ${o.customer.phone}`.toLowerCase().includes(q.toLowerCase()));
  const count = (s: OrderStatus) => mine.filter((o) => o.status === s).length;
  const current = all.find((o) => o.id === open) ?? null;

  return (
    <>
      <PageHeader title={isAdmin ? "All orders" : "Orders"} sub={isAdmin ? "Every marketplace order across the mall." : "Orders customers placed on the marketplace. Confirm quickly — customers see the status."} />
      <Card pad={false}>
        <div className="px-4 pt-2">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { key: "all", label: "All", count: mine.length },
              { key: "new", label: "New", count: count("new"), tone: "warn" },
              { key: "confirmed", label: "Confirmed", count: count("confirmed"), tone: "info" },
              { key: "ready", label: "Ready", count: count("ready"), tone: "info" },
              { key: "completed", label: "Completed", count: count("completed"), tone: "ok" },
              { key: "cancelled", label: "Cancelled", count: count("cancelled") },
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Order code, customer or phone" className="w-full sm:w-72" />
          {isAdmin && (
            <Select value={shopF} onChange={setShopF}>
              <option value="all">All shops</option>
              {shops
                .filter((s) => s.marketplace)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </Select>
          )}
          <span className="ms-auto text-[13px] text-ink-muted">
            {list.length} orders · <b className="tabular text-ink">{money(list.reduce((s, o) => s + o.total, 0))}</b>
          </span>
        </div>
        {list.length === 0 ? (
          <Empty icon={<ClipboardText size={26} />} title={tab === "new" ? "No new orders" : "No orders here"} sub={tab === "new" ? "You're all caught up." : undefined} />
        ) : (
          <ul className="divide-y divide-line">
            {list.slice(0, 100).map((o, i) => {
              const s = shopMap.get(o.shopId);
              const meta = ORDER_META[o.status];
              return (
                <motion.li key={o.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i, 12) * 0.02 }}>
                  <button onClick={() => setOpen(o.id)} className={cn("flex w-full flex-wrap items-center gap-4 px-5 py-4 text-start transition hover:bg-bg-soft", o.status === "new" && "bg-warn-bg/30")}>
                    <div className="flex -space-x-3">
                      {o.items.slice(0, 3).map((it) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={it.productId} src={img(it.image, 80, 80)} alt="" className="h-11 w-11 rounded-[8px] object-cover ring-2 ring-surface" />
                      ))}
                    </div>
                    <div className="min-w-[180px] flex-1">
                      <p className="text-[14px] font-semibold text-ink">
                        {o.customer.name} <span className="font-normal text-ink-muted">· {o.code}</span>
                      </p>
                      <p className="truncate text-[12.5px] text-ink-muted">
                        {o.items.map((it) => `${it.qty}× ${it.name}`).join(", ")}
                      </p>
                    </div>
                    {isAdmin && s && (
                      <span className="flex items-center gap-2 text-[12.5px] text-ink-body">
                        <ShopLogo shop={s} size={22} /> {s.name}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 text-[12.5px] text-ink-muted">
                      {o.fulfilment === "pickup" ? <Storefront size={15} /> : <Truck size={15} />}
                      {o.fulfilment === "pickup" ? "Pickup" : "Delivery"}
                    </span>
                    <span className="w-24 text-[12.5px] text-ink-muted">{timeAgo(o.createdAt)}</span>
                    <span className="w-24 text-end text-[14px] font-semibold tabular text-ink">{money(o.total)}</span>
                    <span className={cn("pill w-[92px] justify-center", meta.pill)}>{meta.label}</span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        )}
      </Card>
      <OrderDrawer order={current} onClose={() => setOpen(null)} />
    </>
  );
}

function OrderDrawer({ order: o, onClose }: { order: Order | null; onClose: () => void }) {
  const shopMap = useShopMap();
  const role = useSession((s) => s.role);
  const s = o ? shopMap.get(o.shopId) : undefined;
  const set = (status: OrderStatus) => {
    if (!o) return;
    db.orders.update(o.id, { status });
    toast.success(`Order ${o.code}: ${ORDER_META[status].label}`, { description: status === "confirmed" ? "The customer has been notified by SMS." : undefined });
  };
  const steps: OrderStatus[] = ["new", "confirmed", "ready", "completed"];
  return (
    <Drawer open={!!o} onClose={onClose} width="max-w-lg" label="Order">
      {o && (
        <>
          <div className="flex items-start justify-between border-b border-line px-6 py-5">
            <div>
              <p className="text-[12.5px] text-ink-muted">{fmtDateTime(o.createdAt)}</p>
              <p className="text-[19px] font-semibold text-ink">Order {o.code}</p>
              <span className={cn("pill mt-1.5", ORDER_META[o.status].pill)}>{ORDER_META[o.status].label}</span>
            </div>
            <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full hover:bg-bg-soft" aria-label="Close">
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            {o.status !== "cancelled" && (
              <div className="flex items-center">
                {steps.map((st, i) => {
                  const reached = steps.indexOf(o.status) >= i;
                  return (
                    <div key={st} className="flex flex-1 items-center last:flex-none">
                      <motion.span animate={{ scale: reached ? 1 : 0.85 }} className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-bold", reached ? "bg-[#12B76A] text-white" : "bg-bg-soft text-ink-muted")}>
                        {i + 1}
                      </motion.span>
                      {i < steps.length - 1 && (
                        <span className="mx-1 h-[3px] flex-1 overflow-hidden rounded bg-bg-soft">
                          <motion.span className="block h-full bg-[#12B76A]" initial={false} animate={{ width: steps.indexOf(o.status) > i ? "100%" : "0%" }} transition={{ duration: 0.5, ease: EASE }} />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="grid grid-cols-4 text-center text-[11px] text-ink-muted">
              <span>New</span>
              <span>Confirmed</span>
              <span>Ready</span>
              <span>Completed</span>
            </div>

            <section className="rounded-[10px] border border-line p-4">
              <p className="meta-label mb-2">Customer</p>
              <p className="text-[15px] font-semibold text-ink">{o.customer.name}</p>
              <a href={`tel:${o.customer.phone}`} className="mt-1 flex items-center gap-2 text-[13.5px] text-accent-text">
                <Phone size={15} /> {o.customer.phone}
              </a>
              {o.customer.email && (
                <p className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-body">
                  <EnvelopeSimple size={15} /> {o.customer.email}
                </p>
              )}
              <p className="mt-2 flex items-start gap-2 text-[13.5px] text-ink-body">
                {o.fulfilment === "pickup" ? <Storefront size={15} className="mt-0.5" /> : <MapPin size={15} className="mt-0.5" />}
                {o.fulfilment === "pickup" ? `Pickup at ${s?.name} (${s?.unitId})` : o.customer.address}
              </p>
              {o.customer.note && <p className="mt-2 rounded-[8px] bg-warn-bg px-3 py-2 text-[13px] text-warn-ink">“{o.customer.note}”</p>}
            </section>

            <section>
              <p className="meta-label mb-2">Items</p>
              <ul className="divide-y divide-line rounded-[10px] border border-line">
                {o.items.map((it) => (
                  <li key={it.productId} className="flex items-center gap-3 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img(it.image, 100, 100)} alt="" className="h-12 w-12 rounded-[6px] object-cover" />
                    <span className="min-w-0 flex-1 text-[13.5px] text-ink">{it.name}</span>
                    <span className="text-[13px] text-ink-muted">
                      {it.qty} × {money(it.price)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 space-y-1 text-[13.5px]">
                <div className="flex justify-between text-ink-muted">
                  <span>Subtotal</span>
                  <span className="tabular">{money(o.subtotal)}</span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Delivery</span>
                  <span className="tabular">{o.deliveryFee ? money(o.deliveryFee) : "—"}</span>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-[15px] font-semibold text-ink">
                  <span>Total</span>
                  <span className="tabular">{money(o.total)}</span>
                </div>
                <p className="flex items-center gap-1.5 pt-1 text-[12.5px] text-ink-muted">
                  {(() => {
                    const [l, I] = PAY[o.payment];
                    return (
                      <>
                        <I size={14} /> {l}
                      </>
                    );
                  })()}
                </p>
              </div>
            </section>
          </div>
          {role === "shop" && o.status !== "completed" && o.status !== "cancelled" && (
            <div className="flex gap-2 border-t border-line px-6 py-4">
              <Btn variant="danger" onClick={() => confirm("Cancel this order?") && set("cancelled")}>
                Cancel order
              </Btn>
              <Btn variant="primary" className="flex-1" onClick={() => set(ORDER_META[o.status].next!)}>
                {ORDER_META[o.status].action}
              </Btn>
            </div>
          )}
        </>
      )}
    </Drawer>
  );
}

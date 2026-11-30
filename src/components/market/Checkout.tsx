"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, CreditCard, DeviceMobile, LockSimple, MapPin, Money, ShoppingBag, Storefront, Truck } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Fulfilment, PayMethod } from "@/lib/types";
import { db, useCart, useHydrated } from "@/lib/db";
import { FLOOR } from "@/lib/catalog";
import { cn, img, money } from "@/lib/utils";
import { useCartGroups } from "../site/CartDrawer";
import { EASE } from "../motion";
import { Empty, ShopLogo } from "../ui";

const DELIVERY = 80;

export function Checkout() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { groups, total } = useCartGroups();
  const clear = useCart((s) => s.clear);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", note: "" });
  const [ful, setFul] = useState<Fulfilment>("pickup");
  const [pay, setPay] = useState<PayMethod>("cod");
  const [busy, setBusy] = useState(false);
  const fees = ful === "delivery" ? groups.length * DELIVERY : 0;

  if (!hydrated) return <div className="min-h-screen" />;
  if (!groups.length)
    return (
      <div className="container-site pb-24 pt-40">
        <Empty icon={<ShoppingBag size={26} />} title="Your bag is empty" sub="Add a few products and come back to check out." action={<Link href="/marketplace" className="btn btn-primary btn-sm">Go to marketplace</Link>} />
      </div>
    );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !/^01\d{9}$/.test(form.phone.replace(/\D/g, ""))) return toast.error("Please enter your name and a valid 11-digit mobile number (01XXXXXXXXX).");
    if (ful === "delivery" && !form.address.trim()) return toast.error("Please add a delivery address.");
    setBusy(true);
    const group = `BC-${Date.now().toString().slice(-6)}`;
    groups.forEach((g, i) => {
      const subtotal = g.subtotal;
      db.orders.create({
        code: `${group}-${i + 1}`,
        groupCode: group,
        shopId: g.shop.id,
        customer: { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() || undefined, address: ful === "delivery" ? form.address.trim() : undefined, note: form.note.trim() || undefined },
        fulfilment: ful,
        payment: pay,
        items: g.items.map(({ p, qty }) => ({ productId: p.id, name: p.name, image: p.images[0], price: p.price, qty })),
        subtotal,
        deliveryFee: ful === "delivery" ? DELIVERY : 0,
        total: subtotal + (ful === "delivery" ? DELIVERY : 0),
        status: "new",
      });
      g.items.forEach(({ p, qty }) => db.products.update(p.id, { stock: Math.max(0, p.stock - qty), sold: p.sold + qty }));
    });
    clear();
    setTimeout(() => router.push(`/order/${group}`), 500);
  };

  const F = (k: keyof typeof form) => ({ value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }) });

  return (
    <div className="pb-24 pt-[120px] md:pt-[140px]">
      <div className="container-site">
        <h1 className="text-display text-[clamp(2rem,4.5vw,3.4rem)]">
          Check<span className="text-accent">out</span>
        </h1>
        <p className="mt-1 text-[15px] text-ink-muted">Your bag has items from {groups.length} shop{groups.length > 1 ? "s" : ""}. Each shop receives its own order.</p>

        <form onSubmit={submit} className="mt-10 grid gap-10 lg:grid-cols-[1fr_420px]">
          <div className="space-y-8">
            <Block n={1} title="Your details">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Full name *</label>
                  <input className="field" placeholder="e.g. Nusrat Jahan" {...F("name")} />
                </div>
                <div>
                  <label className="label">Mobile number *</label>
                  <input className="field" inputMode="tel" placeholder="01XXXXXXXXX" {...F("phone")} />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Email (for the receipt)</label>
                  <input className="field" type="email" placeholder="you@example.com" {...F("email")} />
                </div>
              </div>
            </Block>

            <Block n={2} title="How do you want it?">
              <div className="grid gap-3 sm:grid-cols-2">
                <Option on={ful === "pickup"} onClick={() => setFul("pickup")} icon={<Storefront size={22} />} title="Pick up in store" sub="Free · ready in about 1 hour" />
                <Option on={ful === "delivery"} onClick={() => setFul("delivery")} icon={<Truck size={22} />} title="Home delivery" sub={`${money(DELIVERY)} per shop · Dhaka, 1–2 days`} />
              </div>
              {ful === "delivery" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 overflow-hidden">
                  <label className="label">Delivery address *</label>
                  <textarea className="field" rows={2} placeholder="House, road, area, Dhaka" {...F("address")} />
                </motion.div>
              )}
              <div className="mt-4">
                <label className="label">Note for the shop</label>
                <input className="field" placeholder="Size, colour, a time to call…" {...F("note")} />
              </div>
            </Block>

            <Block n={3} title="Payment">
              <div className="grid gap-3 sm:grid-cols-3">
                <Option on={pay === "cod"} onClick={() => setPay("cod")} icon={<Money size={22} />} title={ful === "pickup" ? "Pay at counter" : "Cash on delivery"} sub="Cash or card" />
                <Option on={pay === "bkash"} onClick={() => setPay("bkash")} icon={<DeviceMobile size={22} />} title="bKash" sub="Pay on confirmation" />
                <Option on={pay === "card"} onClick={() => setPay("card")} icon={<CreditCard size={22} />} title="Card" sub="Visa · Mastercard · Amex" />
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-ink-muted">
                <LockSimple size={13} /> Prototype: no real payment is taken.
              </p>
            </Block>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[12px] border border-line bg-surface">
              <p className="border-b border-line px-5 py-4 text-[16px] font-semibold text-ink">Order summary</p>
              <div className="max-h-[46vh] divide-y divide-line overflow-y-auto" data-lenis-prevent>
                {groups.map((g) => (
                  <div key={g.shop.id} className="px-5 py-4">
                    <div className="mb-3 flex items-center gap-2.5">
                      <ShopLogo shop={g.shop} size={28} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-semibold text-ink">{g.shop.name}</p>
                        <p className="flex items-center gap-1 text-[11.5px] text-ink-muted">
                          <MapPin size={11} /> {FLOOR[g.shop.floor].name} · {g.shop.unitId}
                        </p>
                      </div>
                    </div>
                    {g.items.map(({ p, qty }) => (
                      <div key={p.id} className="flex items-center gap-3 py-1.5">
                        <div className="relative">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={img(p.images[0], 100, 100)} alt="" className="h-12 w-12 rounded-[6px] object-cover" />
                          <span className="absolute -end-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10.5px] font-bold text-bg">{qty}</span>
                        </div>
                        <span className="line-clamp-2 flex-1 text-[13px] text-ink">{p.name}</span>
                        <span className="text-[13px] font-semibold tabular text-ink">{money(p.price * qty)}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t border-line px-5 py-4 text-[14px]">
                <Row l="Subtotal" v={money(total)} />
                <Row l={ful === "delivery" ? `Delivery (${groups.length} shop${groups.length > 1 ? "s" : ""})` : "Pickup"} v={fees ? money(fees) : "Free"} />
                <div className="flex items-end justify-between border-t border-line pt-3">
                  <span className="font-semibold text-ink">Total</span>
                  <span className="font-display text-[28px] font-semibold tabular text-ink">{money(total + fees)}</span>
                </div>
              </div>
              <div className="px-5 pb-5">
                <button disabled={busy} className="btn btn-primary w-full">
                  {busy ? "Placing order…" : "Place order"} <ArrowRight size={16} weight="bold" />
                </button>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

function Block({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: n * 0.08, ease: EASE }} className="rounded-[12px] border border-line p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-accent font-display text-[15px] font-semibold text-white">{n}</span>
        <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}
function Option({ on, onClick, icon, title, sub }: { on: boolean; onClick: () => void; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <button type="button" onClick={onClick} className={cn("flex items-start gap-3 rounded-[10px] border p-4 text-start transition", on ? "border-accent bg-bg-tint ring-2 ring-accent/15" : "border-line hover:border-ink-muted")}>
      <span className={cn("mt-0.5", on ? "text-accent" : "text-ink-muted")}>{icon}</span>
      <span>
        <span className="block text-[14.5px] font-semibold text-ink">{title}</span>
        <span className="text-[12.5px] text-ink-muted">{sub}</span>
      </span>
    </button>
  );
}
const Row = ({ l, v }: { l: string; v: string }) => (
  <div className="flex justify-between">
    <span className="text-ink-muted">{l}</span>
    <span className="tabular text-ink">{v}</span>
  </div>
);

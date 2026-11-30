"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Buildings, CaretDown, Check, LockSimple, Storefront } from "@phosphor-icons/react";
import { db, useSession } from "@/lib/db";
import { DEMO_SHOP_ID } from "@/lib/seed";
import { CAT, FLOOR } from "@/lib/catalog";
import { cn, img, unsplash } from "@/lib/utils";
import { Logo } from "../site/Logo";
import { EASE } from "../motion";
import { ShopLogo } from "../ui";

export function SignIn() {
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const shops = db.shops.use();
  const [role, setRole] = useState<"admin" | "shop">("admin");
  const [shopId, setShopId] = useState(DEMO_SHOP_ID);
  const [pick, setPick] = useState(false);
  const [q, setQ] = useState("");
  const shop = shops.find((s) => s.id === shopId);
  const list = useMemo(() => shops.filter((s) => s.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => Number(b.marketplace) - Number(a.marketplace) || a.name.localeCompare(b.name)), [shops, q]);

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    signIn(role, role === "shop" ? shopId : undefined);
    router.push("/dashboard");
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-bg-deep lg:block">
        <motion.img src={img(unsplash("1519567241046-7f570eee3ce6"), 1800)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: EASE }} />
        <div className="absolute inset-0 bg-gradient-to-tr from-black/90 via-black/40 to-accent/30" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/">
            <Logo light />
          </Link>
          <div>
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: EASE }} className="font-display text-[56px] font-semibold uppercase leading-[0.98]">
              Mall operations,
              <br />
              <span className="text-accent">in one place</span>
            </motion.h1>
            <p className="mt-5 max-w-md text-[16px] text-white/70">Admins manage tenants, spaces and every facility bill. Shop owners publish products, receive orders and see what they owe — all in real time.</p>
          </div>
          <p className="text-[12.5px] text-white/50">Prototype · data is saved in this browser only</p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-bg px-5 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-10 inline-flex items-center gap-2 text-[13px] text-ink-muted hover:text-accent">
            <ArrowLeft size={14} /> Back to website
          </Link>
          <h2 className="font-display text-[34px] font-semibold uppercase leading-none text-ink">Sign in</h2>
          <p className="mt-2 text-[14.5px] text-ink-muted">Choose a demo account — no password needed.</p>

          <form onSubmit={go} className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["admin", Buildings, "Mall admin", "BTCL management"],
                  ["shop", Storefront, "Shop owner", "Tenant dashboard"],
                ] as const
              ).map(([k, I, t, d]) => (
                <button type="button" key={k} onClick={() => setRole(k)} className={cn("relative rounded-[12px] border p-4 text-start transition", role === k ? "border-accent bg-bg-tint ring-2 ring-accent/15" : "border-line hover:border-ink-muted")}>
                  {role === k && (
                    <motion.span layoutId="role-check" className="absolute end-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-accent text-white">
                      <Check size={12} weight="bold" />
                    </motion.span>
                  )}
                  <I size={26} className={role === k ? "text-accent" : "text-ink-muted"} />
                  <p className="mt-3 text-[15px] font-semibold text-ink">{t}</p>
                  <p className="text-[12.5px] text-ink-muted">{d}</p>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {role === "shop" ? (
                <motion.div key="shop" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-visible">
                  <label className="label">Shop account</label>
                  <div className="relative">
                    <button type="button" onClick={() => setPick((p) => !p)} className="field flex !h-14 items-center gap-3 text-start">
                      {shop && <ShopLogo shop={shop} size={34} />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-semibold">{shop?.name}</span>
                        <span className="block truncate text-[12px] text-ink-muted">
                          {shop && `${CAT[shop.category].label} · ${FLOOR[shop.floor].name} · ${shop.unitId}`}
                        </span>
                      </span>
                      <CaretDown size={14} className="text-ink-muted" />
                    </button>
                    <AnimatePresence>
                      {pick && (
                        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-[10px] border border-line bg-surface shadow-[var(--shadow-pop)]">
                          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shops…" className="w-full border-b border-line bg-transparent px-4 py-3 text-[14px] text-ink outline-none" />
                          <ul className="max-h-64 overflow-y-auto p-1">
                            {list.map((s) => (
                              <li key={s.id}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShopId(s.id);
                                    setPick(false);
                                  }}
                                  className={cn("flex w-full items-center gap-3 rounded-[6px] px-2.5 py-2 text-start hover:bg-bg-soft", s.id === shopId && "bg-bg-tint")}
                                >
                                  <ShopLogo shop={s} size={28} />
                                  <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink">{s.name}</span>
                                  <span className="text-[11px] text-ink-muted">{s.marketplace ? "Online" : "In-store"}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <label className="label">Email</label>
                  <input className="field !h-12" readOnly value="admin@bashundhara-city.com" />
                </motion.div>
              )}
            </AnimatePresence>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <LockSimple size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input className="field !h-12 !ps-10" type="password" readOnly value="demo-password" />
              </div>
            </div>
            <button className="btn btn-primary w-full">
              Continue as {role === "admin" ? "admin" : shop?.name} <ArrowRight size={16} weight="bold" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

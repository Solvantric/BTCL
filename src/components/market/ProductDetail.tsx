"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Clock, MapPin, MapTrifold, Package, Phone, ShieldCheck, ShoppingBag, Storefront, Truck } from "@phosphor-icons/react";
import { toast } from "sonner";
import { db, useCart, useHydrated, useShopMap } from "@/lib/db";
import { CAT, FLOOR } from "@/lib/catalog";
import { discount } from "@/lib/search";
import { generatedReviews } from "@/lib/seed";
import { cn, fmtDate, img, money } from "@/lib/utils";
import { ProductCard } from "./ProductCard";
import { EASE, FadeUp } from "../motion";
import { Empty, QtyStepper, ShopLogo, Stars } from "../ui";

export function ProductDetail({ id }: { id: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const products = db.products.use();
  const reviews = db.reviews.use();
  const shopMap = useShopMap();
  const p = products.find((x) => x.id === id);
  const shop = p ? shopMap.get(p.shopId) : undefined;
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState<string | null>(null);

  const others = useMemo(() => (p?.templateKey ? products.filter((x) => x.templateKey === p.templateKey && x.id !== p.id && x.published).sort((a, b) => a.price - b.price) : []), [products, p]);
  const more = useMemo(() => (p ? products.filter((x) => x.shopId === p.shopId && x.id !== p.id && x.published).slice(0, 4) : []), [products, p]);
  const allReviews = useMemo(() => (p ? [...reviews.filter((r) => r.productId === p.id), ...generatedReviews(p)] : []), [reviews, p]);

  if (!p || !shop || (!p.published && hydrated)) {
    return (
      <div className="container-site pt-40">
        {hydrated ? (
          <Empty icon={<Package size={26} />} title="This product isn't available" sub="It may have been removed by the shop." action={<Link href="/marketplace" className="btn btn-primary btn-sm">Back to marketplace</Link>} />
        ) : (
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="skeleton aspect-square rounded-[8px]" />
            <div className="space-y-4">
              <div className="skeleton h-8 w-3/4 rounded" />
              <div className="skeleton h-6 w-1/3 rounded" />
            </div>
          </div>
        )}
      </div>
    );
  }

  const off = discount(p);
  const out = p.stock <= 0;
  const cheapestElsewhere = others[0];
  const addToBag = (buyNow = false) => {
    add(p.id, qty);
    if (buyNow) router.push("/checkout");
    else {
      toast.success(`Added ${qty} to bag`, { description: p.name, action: { label: "View bag", onClick: () => setOpen(true) } });
    }
  };

  return (
    <div className="pb-24 pt-[110px] md:pt-[130px]">
      <div className="container-site">
        <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-[12.5px] text-ink-muted">
          <Link href="/" className="hover:text-accent">Home</Link> /<Link href="/marketplace" className="hover:text-accent">Marketplace</Link> /
          <Link href={`/marketplace?cat=${p.category}`} className="hover:text-accent">{CAT[p.category].label}</Link> /<span className="truncate text-ink">{p.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* gallery */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div
              className="relative aspect-square cursor-zoom-in overflow-hidden rounded-[8px] bg-bg-soft"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onMouseLeave={() => setZoom(null)}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={imgIdx}
                  src={img(p.images[imgIdx], 1400, 1400)}
                  alt={p.name}
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: zoom ? 1.9 : 1 }}
                  exit={{ opacity: 0 }}
                  style={{ transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "50% 50%" }}
                  transition={{ duration: zoom ? 0.25 : 0.5, ease: EASE }}
                />
              </AnimatePresence>
              {off > 0 && <span className="absolute start-4 top-4 rounded-[3px] bg-accent px-2.5 py-1 text-[13px] font-bold text-white">−{off}%</span>}
            </div>
            {p.images.length > 1 && (
              <div className="mt-3 flex gap-3">
                {p.images.map((src, i) => (
                  <button key={i} onClick={() => setImgIdx(i)} className={cn("relative h-20 w-20 overflow-hidden rounded-[6px] border-2 transition", i === imgIdx ? "border-accent" : "border-transparent opacity-70 hover:opacity-100")}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img(src, 200, 200)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* info */}
          <div>
            <Link href={`/shops/${shop.id}`} className="inline-flex items-center gap-2 text-[13px] font-semibold text-accent-text hover:underline">
              <Storefront size={15} /> {shop.name}
            </Link>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="mt-2 text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold leading-tight tracking-tight text-ink">
              {p.name}
            </motion.h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[13.5px]">
              <Stars value={p.rating} size={15} showValue />
              <a href="#reviews" className="text-ink-muted hover:text-accent">
                {p.reviews} reviews
              </a>
              <span className="text-line">|</span>
              <span className="text-ink-muted">{p.sold}+ sold</span>
              <span className="text-line">|</span>
              <span className="text-ink-muted">Brand: {p.brand}</span>
            </div>

            <div className="mt-6 flex items-end gap-3">
              <span className="font-display text-[42px] font-semibold leading-none tabular text-ink">{money(p.price)}</span>
              {off > 0 && (
                <>
                  <span className="pb-1 text-[18px] tabular text-ink-muted line-through">{money(p.compareAt!)}</span>
                  <span className="mb-1 rounded-[3px] bg-bg-tint px-2 py-0.5 text-[13px] font-bold text-accent-text">Save {money(p.compareAt! - p.price)}</span>
                </>
              )}
            </div>
            {cheapestElsewhere && cheapestElsewhere.price < p.price && (
              <p className="mt-2 text-[13px] text-ink-muted">
                Also from {money(cheapestElsewhere.price)} at{" "}
                <Link href={`/marketplace/${cheapestElsewhere.id}`} className="font-semibold text-accent-text hover:underline">
                  {shopMap.get(cheapestElsewhere.shopId)?.name}
                </Link>
              </p>
            )}

            <p className="mt-6 text-[16px] leading-relaxed text-ink-body">{p.description}</p>

            {p.colors && (
              <div className="mt-6">
                <p className="meta-label mb-2">Colour {color && <span className="normal-case tracking-normal text-ink">· {color}</span>}</p>
                <div className="flex flex-wrap gap-2">
                  {p.colors.map((c) => (
                    <button key={c} data-on={color === c} onClick={() => setColor(c)} className="chip">
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-7 flex items-center gap-3 text-[13.5px]">
              {out ? (
                <span className="pill pill-bad">Out of stock</span>
              ) : p.stock <= 5 ? (
                <span className="pill pill-warn">Only {p.stock} left</span>
              ) : (
                <span className="pill pill-ok">In stock</span>
              )}
              <span className="text-ink-muted">Ready for pickup today at shop {shop.unitId}</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <QtyStepper value={qty} onChange={(v) => setQty(Math.max(1, v))} max={Math.max(1, p.stock)} />
              <button disabled={out} onClick={() => addToBag()} className="btn btn-secondary flex-1">
                <ShoppingBag size={18} weight="bold" /> Add to bag
              </button>
              <button disabled={out} onClick={() => addToBag(true)} className="btn btn-primary flex-1">
                Buy now <ArrowRight size={16} weight="bold" />
              </button>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {[
                [Storefront, "Free pickup", "Collect at the shop counter"],
                [Truck, "Delivery ৳80", "Inside Dhaka, 1–2 days"],
                [ShieldCheck, "Genuine store", "Sold by a mall tenant"],
              ].map(([I, t, d]) => {
                const Ico = I as typeof Truck;
                return (
                  <div key={t as string} className="rounded-[8px] border border-line p-3.5">
                    <Ico size={20} className="text-accent" />
                    <p className="mt-2 text-[13.5px] font-semibold text-ink">{t as string}</p>
                    <p className="text-[12px] text-ink-muted">{d as string}</p>
                  </div>
                );
              })}
            </div>

            {/* shop card */}
            <div className="mt-7 overflow-hidden rounded-[10px] border border-line">
              <div className="flex items-center gap-4 p-4">
                <ShopLogo shop={shop} size={56} />
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] font-semibold text-ink">{shop.name}</p>
                  <p className="text-[13px] text-ink-muted">{shop.tagline}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-ink-muted">
                    <span className="flex items-center gap-1">
                      <MapPin size={13} /> {FLOOR[shop.floor].name}, shop {shop.unitId}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={13} /> {shop.hours}
                    </span>
                    <Stars value={shop.rating} size={11} showValue />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 border-t border-line text-[13px] font-semibold">
                <Link href={`/directory?shop=${shop.id}`} className="flex items-center justify-center gap-1.5 py-3 text-accent-text transition hover:bg-bg-tint">
                  <MapTrifold size={16} /> Show on map
                </Link>
                <Link href={`/shops/${shop.id}`} className="flex items-center justify-center gap-1.5 border-x border-line py-3 text-ink transition hover:bg-bg-soft">
                  <Storefront size={16} /> Visit store
                </Link>
                <a href={`tel:${shop.phone}`} className="flex items-center justify-center gap-1.5 py-3 text-ink transition hover:bg-bg-soft">
                  <Phone size={16} /> Call
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* compare */}
        {others.length > 0 && (
          <FadeUp className="mt-20">
            <span className="text-eyebrow">Price comparison</span>
            <h2 className="text-display mt-3 text-[clamp(1.8rem,3.4vw,2.8rem)]">
              Same item, <span className="text-accent">other shops</span>
            </h2>
            <div className="mt-6 overflow-hidden rounded-[10px] border border-line">
              {[p, ...others].sort((a, b) => a.price - b.price).map((o, i) => {
                const s = shopMap.get(o.shopId)!;
                const me = o.id === p.id;
                return (
                  <Link key={o.id} href={`/marketplace/${o.id}`} className={cn("flex items-center gap-4 border-b border-line px-4 py-3.5 transition last:border-0 hover:bg-bg-soft", me && "bg-bg-tint")}>
                    <span className="w-6 text-center font-display text-[18px] text-ink-muted">{i + 1}</span>
                    <ShopLogo shop={s} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14.5px] font-semibold text-ink">
                        {s.name} {me && <span className="ms-1 text-[11px] font-bold uppercase text-accent-text">· viewing</span>}
                      </span>
                      <span className="text-[12.5px] text-ink-muted">
                        {FLOOR[s.floor].name} · {s.unitId} · {o.stock > 0 ? `${o.stock} in stock` : "Out of stock"}
                      </span>
                    </span>
                    <span className="hidden sm:block">
                      <Stars value={o.rating} size={12} />
                    </span>
                    <span className="text-end">
                      <span className="block text-[16px] font-bold tabular text-ink">{money(o.price)}</span>
                      {i === 0 && <span className="text-[11px] font-bold uppercase text-ok-ink">Lowest price</span>}
                    </span>
                  </Link>
                );
              })}
            </div>
          </FadeUp>
        )}

        {/* reviews */}
        <section id="reviews" className="mt-20 grid gap-10 lg:grid-cols-[320px_1fr]">
          <div>
            <span className="text-eyebrow">Reviews</span>
            <p className="mt-3 font-display text-[64px] font-semibold leading-none text-ink">{p.rating.toFixed(1)}</p>
            <Stars value={p.rating} size={18} className="mt-2" />
            <p className="mt-1 text-[13px] text-ink-muted">Based on {p.reviews + reviews.filter((r) => r.productId === p.id).length} reviews</p>
            <ReviewForm productId={p.id} />
          </div>
          <div className="divide-y divide-line">
            {allReviews.map((r) => (
              <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-5 first:pt-0">
                <div className="flex items-center justify-between">
                  <p className="text-[14.5px] font-semibold text-ink">{r.name}</p>
                  <span className="text-[12px] text-ink-muted">{fmtDate(r.createdAt.slice(0, 10))}</span>
                </div>
                <Stars value={r.rating} size={13} className="mt-1" />
                <p className="mt-2 text-[14.5px] text-ink-body">{r.text}</p>
                <p className="mt-1 flex items-center gap-1 text-[12px] text-ok-ink">
                  <Check size={12} weight="bold" /> Verified purchase
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {more.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 flex items-end justify-between">
              <h2 className="text-display text-[clamp(1.6rem,3vw,2.4rem)]">More from {shop.name}</h2>
              <Link href={`/shops/${shop.id}`} className="text-[13px] font-semibold text-accent-text hover:underline">
                Visit store →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
              {more.map((m) => (
                <ProductCard key={m.id} p={m} shop={shop} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function ReviewForm({ productId }: { productId: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="btn btn-secondary btn-sm mt-6">
        Write a review
      </button>
    );
  return (
    <form
      className="mt-6 space-y-3 rounded-[10px] border border-line p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim() || !text.trim()) return toast.error("Please add your name and a short review.");
        db.reviews.create({ productId, name: name.trim(), rating, text: text.trim() });
        toast.success("Thanks for your review!");
        setOpen(false);
        setName("");
        setText("");
      }}
    >
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button type="button" key={i} onClick={() => setRating(i)} className={cn("text-[24px] leading-none transition", i <= rating ? "text-[#F5A524]" : "text-line")} aria-label={`${i} stars`}>
            ★
          </button>
        ))}
      </div>
      <input className="field" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
      <textarea className="field" rows={3} placeholder="How was the product and the shop?" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn btn-primary btn-sm w-full">Post review</button>
    </form>
  );
}

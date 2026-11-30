"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, Car, Clock, CreditCard, Lightning, MapPin, MagnifyingGlass, Package, Storefront, Train, UploadSimple, Wheelchair, WifiHigh,
  ChartLineUp, Receipt, CheckCircle, Baby, MoonStars, Bank, ArrowLeft,
} from "@phosphor-icons/react";
import type { FloorId } from "@/lib/types";
import { db, useHydrated, useShopMap } from "@/lib/db";
import { CAT, FLOOR, FLOORS, MALL, MARKET_CATEGORIES } from "@/lib/catalog";
import { discount } from "@/lib/search";
import { cn, img, money, moneyShort, unsplash } from "@/lib/utils";
import { Counter, EASE, FadeUp, Parallax, RevealImage, SectionHeading, Stagger, StaggerItem, TextReveal, Tilt } from "../motion";
import { ProductCard, ProductCardSkeleton } from "../market/ProductCard";
import { FloorStack } from "../floor/FloorStack";
import { CatIcon } from "../icons";
import { ShopLogo } from "../ui";

/* ─── Marquee ────────────────────────────────────────────────────────────── */
export function Marquee() {
  const words = ["Fashion", "Jewellery", "Eyewear", "Watches", "Beauty", "Tech", "Kids", "Home", "Food Court", "Cineplex"];
  return (
    <div className="marquee-pause overflow-hidden border-b border-line bg-bg py-6">
      <div className="marquee-track flex w-max items-center gap-10">
        {[...words, ...words].map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-[clamp(2rem,4vw,3.4rem)] font-semibold uppercase leading-none">
            <span className={i % 2 ? "text-ink" : "text-transparent [-webkit-text-stroke:1.5px_var(--ink)]"}>{w}</span>
            <span className="h-3 w-3 rotate-45 bg-accent" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── Stats ──────────────────────────────────────────────────────────────── */
export function Stats() {
  const shops = db.shops.use();
  const products = db.products.use();
  const units = db.units.use();
  const stats = [
    { v: shops.length, s: "+", l: "Stores & outlets", d: "fashion to food" },
    { v: 5, s: "", l: "Shopping levels", d: "mapped shop by shop" },
    { v: products.filter((p) => p.published).length, s: "+", l: "Products online", d: "from mall stores" },
    { v: units.filter((u) => u.status === "vacant").length, s: "", l: "Spaces to let", d: "live availability" },
  ];
  return (
    <section className="border-b border-line">
      <div className="container-site grid grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <FadeUp key={s.l} delay={i * 0.08} className={cn("py-10 lg:py-14", i % 2 === 1 && "border-s border-line ps-6", i >= 2 && "border-t border-line lg:border-t-0", i > 0 && "lg:border-s lg:ps-10")}>
            <Counter value={s.v} suffix={s.s} className="num-accent block text-[clamp(2.6rem,5vw,4.4rem)]" />
            <p className="mt-3 text-[15px] font-semibold text-ink">{s.l}</p>
            <p className="text-[13.5px] text-ink-muted">{s.d}</p>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}

/* ─── Explore floors ─────────────────────────────────────────────────────── */
export function ExploreFloors() {
  const [floor, setFloor] = useState<FloorId>(1);
  const [auto, setAuto] = useState(true);
  const shops = db.shops.use();
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setFloor((f) => ((f % 5) + 1) as FloorId), 3800);
    return () => clearInterval(t);
  }, [auto]);
  const counts = useMemo(() => {
    const c: Partial<Record<FloorId, number>> = {};
    for (const s of shops) c[s.floor] = (c[s.floor] ?? 0) + 1;
    return c;
  }, [shops]);
  const f = FLOOR[floor];
  const sample = shops.filter((s) => s.floor === floor).slice(0, 6);

  return (
    <section className="section-y relative overflow-hidden bg-bg-deep text-white">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="container-site relative">
        <div className="mb-12 max-w-3xl">
          <FadeUp>
            <span className="text-eyebrow">Never get lost again</span>
          </FadeUp>
          <TextReveal text={"Five levels.\nEvery shop, mapped."} className="text-display mt-4 text-[clamp(2.2rem,5vw,4.4rem)] !text-white" />
          <FadeUp delay={0.15}>
            <p className="mt-4 max-w-xl text-[16.5px] text-white/65">Pick a level to see what&apos;s there. On the floor map you can search any store and follow a walking route from the information desk right to its door.</p>
          </FadeUp>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <FadeUp onMouseEnter={() => setAuto(false)} className="mx-auto w-full max-w-[600px]">
            <FloorStack
              active={floor}
              onChange={(x) => {
                setAuto(false);
                setFloor(x);
              }}
              counts={counts}
              dark
            />
          </FadeUp>

          <div className="relative min-h-[460px]">
            <AnimatePresence mode="wait">
              <motion.div key={floor} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.55, ease: EASE }}>
                <div className="relative aspect-[16/9] overflow-hidden rounded-[6px]">
                  <motion.img src={img(f.image, 1200)} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease: EASE }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-4 start-5 flex items-end gap-4">
                    <span className="font-display text-[72px] font-bold leading-none text-accent">L{floor}</span>
                    <span className="pb-2">
                      <span className="block font-display text-[26px] uppercase leading-none">{f.theme}</span>
                      <span className="text-[13px] text-white/70">{counts[floor]} stores</span>
                    </span>
                  </div>
                </div>
                <p className="mt-5 text-[16px] text-white/75">{f.blurb}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {f.cats.map((c) => (
                    <span key={c} className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[12.5px] text-white/85">
                      <CatIcon cat={c} size={14} /> {CAT[c].label}
                    </span>
                  ))}
                </div>
                <div className="mt-5 flex -space-x-2">
                  {sample.map((s) => (
                    <ShopLogo key={s.id} shop={s} size={40} className="ring-2 ring-bg-deep" />
                  ))}
                </div>
                <Link href={`/directory?floor=${floor}`} className="btn btn-primary mt-7">
                  Open Level {floor} map <ArrowRight size={16} weight="bold" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Categories bento ───────────────────────────────────────────────────── */
export function Categories() {
  const products = db.products.use();
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of products) if (p.published) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, [products]);
  const tiles = MARKET_CATEGORIES.slice(0, 8);
  return (
    <section className="section-y">
      <div className="container-site">
        <SectionHeading
          eyebrow="Shop by category"
          title={"Everything you came for,\nunder one roof"}
          action={
            <Link href="/marketplace" className="btn btn-secondary btn-sm">
              All categories <ArrowRight size={14} />
            </Link>
          }
        />
        <Stagger className="grid auto-rows-[200px] grid-cols-2 gap-3 md:auto-rows-[230px] md:grid-cols-4 md:gap-4">
          {tiles.map((c, i) => (
            <StaggerItem key={c.key} className={cn(i === 0 && "md:col-span-2 md:row-span-2", i === 3 && "md:row-span-2")}>
              <Link href={`/marketplace?cat=${c.key}`} className="group relative block h-full overflow-hidden rounded-[6px] bg-bg-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(c.image, i === 0 ? 1200 : 700)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent transition group-hover:from-black/85" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-5">
                  <div>
                    <span className="mb-2 inline-grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-accent">
                      <CatIcon cat={c.key} size={18} />
                    </span>
                    <p className={cn("font-display font-semibold uppercase leading-tight text-white", i === 0 ? "text-[30px] md:text-[40px]" : "text-[20px]")}>{c.label}</p>
                    <p className="text-[12.5px] text-white/70">{counts[c.key] ?? 0} products</p>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 translate-y-3 place-items-center rounded-full bg-white text-black opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight size={18} />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ─── Trending products ──────────────────────────────────────────────────── */
export function Trending() {
  const hydrated = useHydrated();
  const products = db.products.use();
  const shopMap = useShopMap();
  const tabs = ["all", "eyewear", "watches", "footwear", "beauty", "mobile"] as const;
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");
  const list = useMemo(
    () =>
      products
        .filter((p) => p.published && p.stock > 0 && (tab === "all" || p.category === tab))
        .sort((a, b) => b.sold * (b.featured ? 1.5 : 1) - a.sold * (a.featured ? 1.5 : 1))
        .slice(0, 12),
    [products, tab]
  );
  const track = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="section-y bg-bg-soft">
      <div className="container-site">
        <SectionHeading
          eyebrow="Marketplace · trending now"
          title={"Shop mall stores\nonline"}
          sub="Real products from real shops inside Bashundhara City. Order online, then pick up at the counter or get it delivered."
          action={
            <div className="flex gap-2">
              <button onClick={() => scroll(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-line bg-surface transition hover:border-accent hover:text-accent" aria-label="Previous">
                <ArrowLeft size={18} />
              </button>
              <button onClick={() => scroll(1)} className="grid h-12 w-12 place-items-center rounded-full border border-line bg-surface transition hover:border-accent hover:text-accent" aria-label="Next">
                <ArrowRight size={18} />
              </button>
            </div>
          }
        />
        <div className="no-scrollbar -mx-1 mb-8 flex gap-2 overflow-x-auto px-1">
          {tabs.map((t) => (
            <button key={t} data-on={tab === t} onClick={() => setTab(t)} className="chip">
              {t === "all" ? "All trending" : CAT[t].label}
            </button>
          ))}
        </div>
        <div ref={track} className="no-scrollbar -mx-[clamp(1rem,4vw,3rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-[clamp(1rem,4vw,3rem)] pb-2 md:gap-6" data-lenis-prevent>
          {!hydrated
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-[64%] shrink-0 sm:w-[38%] lg:w-[23%]">
                  <ProductCardSkeleton />
                </div>
              ))
            : list.map((p, i) => (
                <motion.div key={p.id} className="w-[64%] shrink-0 snap-start sm:w-[38%] lg:w-[23%]" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: (i % 5) * 0.06, ease: EASE }}>
                  <ProductCard p={p} shop={shopMap.get(p.shopId)} />
                </motion.div>
              ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/marketplace" className="btn btn-primary">
            Explore the marketplace <ArrowRight size={16} weight="bold" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─── How the marketplace works (sticky story) ───────────────────────────── */
export function HowItWorks() {
  const steps = [
    { icon: MagnifyingGlass, t: "Search once", d: "Type “sunglasses” and see every pair from every eyewear shop in the mall — with prices, ratings and the floor they're on." },
    { icon: Storefront, t: "Compare shops", d: "Filter by price range, rating, floor or shop. The same item at three shops? We show you who has the best price." },
    { icon: Package, t: "Pick up or deliver", d: "Each shop gets your order instantly. Collect it at the counter on your next visit, or get it delivered across Dhaka." },
  ];
  return (
    <section className="section-y">
      <div className="container-site grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <span className="text-eyebrow">How it works</span>
          <TextReveal text={"One search.\nEvery shop."} className="text-display mt-4 text-[clamp(2.2rem,5vw,4.4rem)]" />
          <FadeUp delay={0.1}>
            <p className="mt-5 max-w-md text-[16.5px] text-ink-muted">The Bashundhara City marketplace puts the whole mall in your pocket — the way the world&apos;s best malls do it.</p>
          </FadeUp>
          <FadeUp delay={0.2}>
            <Tilt className="mt-10 hidden max-w-md lg:block">
              <div className="frame-corners">
                <RevealImage src={img(unsplash("1483985988355-763728e1935b"), 1000)} alt="Shopper with bags" className="aspect-[4/3] rounded-[4px]" />
              </div>
            </Tilt>
          </FadeUp>
        </div>
        <div className="space-y-6">
          {steps.map((s, i) => (
            <FadeUp key={s.t} delay={i * 0.05}>
              <div className="card card-hover group p-8 md:p-10">
                <div className="flex items-start justify-between">
                  <span className="icon-chip">
                    <s.icon size={24} />
                  </span>
                  <span className="num-accent text-[64px] opacity-15 transition group-hover:opacity-100">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-display text-[28px] font-semibold uppercase text-ink">{s.t}</h3>
                <p className="mt-2 text-[16px] text-ink-muted">{s.d}</p>
              </div>
            </FadeUp>
          ))}
          <FadeUp>
            <div className="flex flex-wrap gap-3 pt-2">
              {[
                [CreditCard, "Cash, bKash or card"],
                [CheckCircle, "Genuine mall stores"],
                [Clock, "Same-day pickup"],
              ].map(([I, l]) => {
                const Ico = I as typeof CreditCard;
                return (
                  <span key={l as string} className="flex items-center gap-2 rounded-full bg-bg-soft px-4 py-2 text-[13px] font-medium text-ink">
                    <Ico size={16} className="text-accent" /> {l as string}
                  </span>
                );
              })}
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

/* ─── Offers band ────────────────────────────────────────────────────────── */
export function OffersBand() {
  const hydrated = useHydrated();
  const products = db.products.use();
  const shopMap = useShopMap();
  const deals = useMemo(
    () =>
      products
        .filter((p) => p.published && p.stock > 0 && discount(p) >= 15)
        .sort((a, b) => discount(b) - discount(a))
        .slice(0, 4),
    [products]
  );
  const [left, setLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  useEffect(() => {
    const end = new Date();
    end.setDate(end.getDate() + ((6 - end.getDay() + 7) % 7 || 7));
    end.setHours(23, 59, 59);
    const tick = () => {
      const ms = Math.max(0, end.getTime() - Date.now());
      setLeft({ d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 });
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="relative overflow-hidden bg-accent py-20 text-white md:py-28">
      <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-black/20 blur-3xl" />
      <div className="container-site relative grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:items-center">
        <div>
          <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-white/80">— Weekend deals</span>
          <TextReveal text={"Up to 30% off\nacross the mall"} highlightLast={false} className="text-display mt-4 text-[clamp(2.2rem,5vw,4.2rem)] !text-white" />
          <div className="mt-8 flex gap-3">
            {(["d", "h", "m", "s"] as const).map((k) => (
              <div key={k} className="w-[70px] rounded-[6px] bg-black/20 py-3 text-center backdrop-blur">
                <span className="block font-display text-[30px] font-semibold tabular leading-none">{String(left[k]).padStart(2, "0")}</span>
                <span className="text-[10.5px] uppercase tracking-[0.2em] text-white/70">{{ d: "days", h: "hrs", m: "min", s: "sec" }[k]}</span>
              </div>
            ))}
          </div>
          <Link href="/offers" className="btn mt-9 bg-white text-black hover:bg-black hover:text-white">
            See all offers <ArrowRight size={16} weight="bold" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {(hydrated ? deals : []).map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }}>
              <Link href={`/marketplace/${p.id}`} className="group block rounded-[8px] bg-white p-2.5 text-black shadow-2xl transition hover:-translate-y-1">
                <div className="relative aspect-square overflow-hidden rounded-[5px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(p.images[0], 400, 400)} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <span className="absolute start-2 top-2 rounded-[3px] bg-accent px-2 py-1 text-[12px] font-bold text-white">−{discount(p)}%</span>
                </div>
                <p className="mt-2 line-clamp-1 text-[13px] font-medium">{p.name}</p>
                <p className="text-[11.5px] text-black/50">{shopMap.get(p.shopId)?.name}</p>
                <p className="mt-1 text-[14px] font-bold">{money(p.price)}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Dine & Entertain ───────────────────────────────────────────────────── */
export function DineEntertain() {
  const items = [
    { t: "Food Court", d: "20+ kitchens from kacchi to waffles on Level 5.", img: unsplash("1555396273-367ea4eb4db5"), href: "/directory?floor=5&cat=food", cls: "md:col-span-2 md:row-span-2" },
    { t: "Starlight Cineplex", d: "Latest releases on the big screen.", img: unsplash("1517604931442-7e0c8ed2963c"), href: "/directory?shop=s-starlight-cineplex", cls: "" },
    { t: "Funtasia Play Zone", d: "Games, VR and rides for the whole family.", img: unsplash("1558060370-d644479cb6f7"), href: "/directory?shop=s-funtasia-play-zone", cls: "" },
  ];
  return (
    <section className="section-y">
      <div className="container-site">
        <SectionHeading eyebrow="Dine & entertain" title={"Stay for the food,\nthe films and the fun"} />
        <div className="grid auto-rows-[260px] gap-4 md:grid-cols-3">
          {items.map((it, i) => (
            <FadeUp key={it.t} delay={i * 0.08} className={it.cls}>
              <Link href={it.href} className="group relative block h-full overflow-hidden rounded-[6px]">
                <Parallax src={img(it.img, 1400)} alt={it.t} className="absolute inset-0" strength={40} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-display text-[clamp(1.6rem,3vw,2.6rem)] font-semibold uppercase leading-none text-white">{it.t}</p>
                  <p className="mt-2 max-w-sm text-[14.5px] text-white/75">{it.d}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.1em] text-white">
                    Find it on the map <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Leasing CTA ────────────────────────────────────────────────────────── */
export function LeasingCta() {
  const units = db.units.use();
  const vacant = units.filter((u) => u.status === "vacant");
  const min = vacant.length ? Math.min(...vacant.map((u) => u.rent)) : 0;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["8%", "-18%"]);
  return (
    <section ref={ref} className="relative overflow-hidden bg-bg-deep py-24 text-white md:py-32">
      <motion.p style={{ x }} className="pointer-events-none absolute top-10 whitespace-nowrap font-display text-[14vw] font-bold uppercase leading-none text-white/[0.04]">
        Space available · Space available
      </motion.p>
      <div className="container-site relative grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="text-eyebrow">For retailers & brands</span>
          <TextReveal text={"Open your store at\nBashundhara City"} className="text-display mt-4 text-[clamp(2.2rem,5vw,4.2rem)] !text-white" />
          <FadeUp delay={0.1}>
            <p className="mt-5 max-w-lg text-[16.5px] text-white/65">See every vacant shop with its size, monthly rent, service charge and exact location on the floor — then send an enquiry in one minute.</p>
          </FadeUp>
          <FadeUp delay={0.2} className="mt-9 flex flex-wrap gap-3">
            <Link href="/rent" className="btn btn-primary">
              View available spaces <ArrowRight size={16} weight="bold" />
            </Link>
            <Link href="/rent?view=map" className="btn btn-ghost-light">
              See them on the map
            </Link>
          </FadeUp>
        </div>
        <Stagger className="grid grid-cols-2 gap-4">
          {[
            { v: vacant.length, l: "Units available now", money: false },
            { v: min, l: "Rent from / month", money: true },
            { v: units.filter((u) => u.status === "reserved").length, l: "Reserved this month", money: false },
            { v: Math.round((1 - vacant.length / units.length) * 100), l: "Occupancy (%)", money: false },
          ].map((s) => (
            <StaggerItem key={s.l} className="rounded-[6px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
              <span className="num-accent block text-[clamp(2rem,4vw,3.2rem)]">{s.money ? moneyShort(s.v) : <Counter value={s.v} />}</span>
              <span className="mt-2 block text-[13.5px] text-white/60">{s.l}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ─── For shop owners ────────────────────────────────────────────────────── */
export function OwnersCta() {
  return (
    <section className="section-y overflow-hidden">
      <div className="container-site grid gap-14 lg:grid-cols-2 lg:items-center">
        <FadeUp className="order-2 lg:order-1">
          <Tilt max={5}>
            <div className="rounded-[14px] border border-line bg-surface p-4 shadow-[var(--shadow-pop)]">
              <div className="mb-3 flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
                <span className="ms-3 text-[11.5px] text-ink-muted">Shop dashboard · Sunshade House</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  ["Sales this month", "৳1.8L", "ok"],
                  ["New orders", "4", "warn"],
                  ["Bills due", "৳1.6L", "bad"],
                ].map(([l, v, t]) => (
                  <div key={l} className="rounded-[10px] border border-line p-3">
                    <p className="text-[11px] text-ink-muted">{l}</p>
                    <p className={cn("mt-1 font-display text-[22px] font-semibold", t === "ok" ? "text-ok-ink" : t === "warn" ? "text-warn-ink" : "text-bad-ink")}>{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-[10px] border border-dashed border-accent/50 bg-bg-tint p-5 text-center">
                <UploadSimple size={26} className="mx-auto text-accent" />
                <p className="mt-2 text-[13px] font-semibold text-ink">Drop product photos here</p>
                <p className="text-[11.5px] text-ink-muted">Add price & stock → Publish → live on the marketplace</p>
              </div>
              <div className="mt-3 space-y-2">
                {[
                  ["Rent · November", "৳1,29,500", "warn", "Due 10 Dec"],
                  ["Electricity · 512 units", "৳7,168", "ok", "Paid"],
                ].map(([a, b, t, c]) => (
                  <div key={a} className="flex items-center justify-between rounded-[8px] bg-surface-2 px-3 py-2 text-[12.5px]">
                    <span className="text-ink">{a}</span>
                    <span className="flex items-center gap-3">
                      <span className="tabular text-ink">{b}</span>
                      <span className={cn("pill", t === "ok" ? "pill-ok" : "pill-warn")}>{c}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Tilt>
        </FadeUp>
        <div className="order-1 lg:order-2">
          <span className="text-eyebrow">For shop owners</span>
          <TextReveal text={"Your store,\nonline in minutes"} className="text-display mt-4 text-[clamp(2.2rem,5vw,4.2rem)]" />
          <Stagger className="mt-8 space-y-5">
            {[
              [UploadSimple, "Upload & publish products", "Snap a photo, set a price and stock — it's live on the marketplace instantly."],
              [Receipt, "See every bill in one place", "Rent, service charge, electricity, water — with due dates and payment status."],
              [ChartLineUp, "Get orders straight to you", "Customer details, pickup or delivery, and one-click status updates."],
            ].map(([I, t, d]) => {
              const Ico = I as typeof Receipt;
              return (
                <StaggerItem key={t as string} className="group flex gap-4">
                  <span className="icon-chip shrink-0">
                    <Ico size={22} />
                  </span>
                  <span>
                    <span className="block text-[17px] font-semibold text-ink">{t as string}</span>
                    <span className="text-[15px] text-ink-muted">{d as string}</span>
                  </span>
                </StaggerItem>
              );
            })}
          </Stagger>
          <FadeUp delay={0.2}>
            <Link href="/sign-in" className="btn btn-primary mt-9">
              Open the shop dashboard <ArrowRight size={16} weight="bold" />
            </Link>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

/* ─── Plan your visit ────────────────────────────────────────────────────── */
export function VisitStrip() {
  const facts = [
    { i: Clock, t: "10 AM – 9 PM", d: "Every day except Tuesday" },
    { i: MapPin, t: "Panthapath", d: "Tejgaon, Dhaka 1215" },
    { i: Car, t: "Basement parking", d: "Three levels, 24/7 security" },
    { i: Train, t: "Karwan Bazar Metro", d: "≈ 10 min walk" },
  ];
  const amen = [
    [WifiHigh, "Free Wi-Fi"],
    [Wheelchair, "Step-free access"],
    [Baby, "Baby care rooms"],
    [MoonStars, "Prayer rooms"],
    [Bank, "ATMs & money exchange"],
    [Lightning, "Full power backup"],
  ] as const;
  return (
    <section className="section-y bg-bg-soft">
      <div className="container-site">
        <SectionHeading
          eyebrow="Plan your visit"
          title={"Easy to reach,\neasy to enjoy"}
          action={
            <Link href="/visit" className="btn btn-secondary btn-sm">
              Visitor guide <ArrowRight size={14} />
            </Link>
          }
        />
        <Stagger className="grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((f) => (
            <StaggerItem key={f.t} className="group bg-surface p-7">
              <span className="icon-chip">
                <f.i size={22} />
              </span>
              <p className="mt-5 font-display text-[22px] font-semibold uppercase text-ink">{f.t}</p>
              <p className="text-[14px] text-ink-muted">{f.d}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <FadeUp className="mt-6 flex flex-wrap gap-2">
          {amen.map(([I, l]) => (
            <span key={l} className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-[13px] text-ink">
              <I size={16} className="text-accent" /> {l}
            </span>
          ))}
          <a href={MALL.mapsUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-bg transition hover:bg-accent hover:text-white">
            Directions on Google Maps <ArrowUpRight size={14} />
          </a>
        </FadeUp>
      </div>
    </section>
  );
}

export { FLOORS };

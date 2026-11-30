"use client";
import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, Toilet } from "@phosphor-icons/react";
import type { FloorId, ShopCategory } from "@/lib/types";
import { CAT, CATEGORIES, MALL, type CategoryMeta } from "@/lib/catalog";
import { db, useShopMap } from "@/lib/db";
import { HOLIDAY_LABEL, HOURS_LABEL } from "@/lib/hours";
import { discount } from "@/lib/search";
import { money } from "@/lib/utils";
import { CatIcon } from "../icons";
import { ProductCard } from "../market/ProductCard";
import { AisleLine, Photo } from "../motion";
import { Enter, EnterGroup, EnterItem, LevelTag, SectionHead } from "../site/kit";
import { ShopLogo } from "../ui";
import { FloorPreview } from "./FloorPreview";

function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="aisle-host relative inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-semibold text-ink md:self-auto">
      {children} <ArrowRight size={16} aria-hidden />
      <span className="aisle-rule" />
    </Link>
  );
}

/* ─── Shop by category ───────────────────────────────────────────────────── */
export function Categories() {
  const shops = db.shops.use();
  const where = useMemo(() => {
    const m = new Map<ShopCategory, Map<FloorId, number>>();
    for (const s of shops) {
      const f = m.get(s.category) ?? new Map<FloorId, number>();
      f.set(s.floor, (f.get(s.floor) ?? 0) + 1);
      m.set(s.category, f);
    }
    return m;
  }, [shops]);

  const tile = (c: CategoryMeta) => {
    const floors = [...(where.get(c.key) ?? [])].sort((a, b) => b[1] - a[1]);
    const total = floors.reduce((n, [, k]) => n + k, 0);
    const main = floors[0]?.[0] ?? 1;
    return (
      <EnterItem key={c.key} className="w-[190px] shrink-0 snap-start lg:w-auto">
        {/* the directory reads `cat`; `floor` opens the level with most of these shops */}
        <Link href={`/directory?cat=${c.key}&floor=${main}`} className="site-card aisle-host flex h-full flex-col gap-4 p-4 lg:flex-row lg:items-center">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[4px]" style={{ background: `color-mix(in srgb, ${c.color} 16%, var(--surface))`, color: `color-mix(in srgb, ${c.color} 45%, var(--ink))` }}>
            <CatIcon cat={c.key} size={24} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold leading-snug text-ink">{c.label}</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[13px] text-ink-muted">
              {total} {total === 1 ? "shop" : "shops"}
              {floors
                .map(([f]) => f)
                .sort()
                .map((f) => (
                  <LevelTag key={f} floor={f} />
                ))}
            </span>
          </span>
          <span className="aisle-rule !-bottom-[3px]" />
        </Link>
      </EnterItem>
    );
  };

  return (
    <section className="section-y bg-bg-soft">
      <div className="container-site">
        <SectionHead eyebrow="Categories" title="Shop by category" action={<MoreLink href="/directory">Full directory</MoreLink>} />
        <div className="no-scrollbar -mx-[clamp(1rem,4vw,3rem)] flex snap-x snap-mandatory scroll-px-[clamp(1rem,4vw,3rem)] gap-3 overflow-x-auto px-[clamp(1rem,4vw,3rem)] py-2 lg:mx-0 lg:block lg:snap-none lg:overflow-visible lg:p-0">
          {[0, 8].map((at) => (
            <EnterGroup key={at} gap={0.06} className="flex gap-3 lg:mb-4 lg:grid lg:grid-cols-4 lg:gap-4 lg:last:mb-0">
              {CATEGORIES.slice(at, at + 8).map(tile)}
            </EnterGroup>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Featured shops ─────────────────────────────────────────────────────── */
export function FeaturedShops() {
  const shops = db.shops.use();
  // best-rated online shop of each category, so the row stays varied
  const list = useMemo(() => {
    const best = new Map<ShopCategory, (typeof shops)[number]>();
    for (const s of shops) {
      if (!s.marketplace) continue;
      const b = best.get(s.category);
      if (!b || s.rating > b.rating || (s.rating === b.rating && s.reviews > b.reviews)) best.set(s.category, s);
    }
    return [...best.values()].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 8);
  }, [shops]);
  return (
    <section className="section-y">
      <div className="container-site">
        <SectionHead eyebrow="Featured shops" title="Top rated in the mall" action={<MoreLink href="/directory">All shops</MoreLink>} />
        <EnterGroup gap={0.06} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((s) => (
            <EnterItem key={s.id}>
              <Link href={`/shops/${s.id}`} className="site-card aisle-host flex h-full items-center gap-4 p-5">
                <ShopLogo shop={s} size={52} className="!rounded-[4px]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-semibold leading-snug text-ink">{s.name}</span>
                  <span className="mt-1.5 flex items-center gap-2 text-[13px] text-ink-muted">
                    <LevelTag floor={s.floor} /> <span className="truncate">{CAT[s.category].short}</span>
                  </span>
                </span>
                <span className="aisle-rule !-bottom-[3px]" />
              </Link>
            </EnterItem>
          ))}
        </EnterGroup>
      </div>
    </section>
  );
}

/* ─── Offers preview ─────────────────────────────────────────────────────── */
export function OffersPreview() {
  const products = db.products.use();
  const shopMap = useShopMap();
  const list = useMemo(
    () =>
      products
        .filter((p) => p.published && p.stock > 0 && discount(p) > 0)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [products]
  );
  return (
    <section className="section-y">
      <div className="container-site">
        <SectionHead eyebrow="Offers" title="Latest price drops" action={<MoreLink href="/offers">All offers</MoreLink>} />
        <EnterGroup className="grid gap-4 md:grid-cols-3 md:gap-5">
          {list.map((p) => {
            const shop = shopMap.get(p.shopId);
            return (
              <EnterItem key={p.id}>
                <Link href="/offers" className="site-card aisle-host flex h-full max-md:flex-row md:flex-col">
                  <span className="relative block overflow-hidden rounded-t-[3px] bg-bg-soft max-md:w-[38%] max-md:shrink-0 max-md:rounded-l-[3px] max-md:rounded-tr-none md:aspect-[4/3]">
                    <Photo src={p.images[0]} alt="" sizes="(min-width: 768px) 32vw, 40vw" className="site-zoom" />
                  </span>
                  <span className="flex flex-1 flex-col p-5">
                    <span className="font-display text-[22px] font-semibold uppercase leading-none text-accent-text">{discount(p)}% off</span>
                    <span className="mt-2.5 text-[16px] font-semibold leading-snug text-ink">{p.name}</span>
                    {shop && (
                      <span className="mt-2 flex items-center gap-2 text-[13px] text-ink-muted">
                        <LevelTag floor={shop.floor} /> {shop.name}
                      </span>
                    )}
                    <span className="mt-auto flex items-baseline gap-2 pt-4">
                      <span className="tabular text-[17px] font-bold text-ink">{money(p.price)}</span>
                      <span className="tabular text-[14px] text-ink-muted line-through">{money(p.compareAt!)}</span>
                    </span>
                  </span>
                  <span className="aisle-rule !-bottom-[3px]" />
                </Link>
              </EnterItem>
            );
          })}
        </EnterGroup>
      </div>
    </section>
  );
}

/* ─── Marketplace preview ────────────────────────────────────────────────── */
export function MarketPreview() {
  const products = db.products.use();
  const shopMap = useShopMap();
  const list = useMemo(
    () =>
      products
        .filter((p) => p.published && p.stock > 0)
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 4),
    [products]
  );
  return (
    <section className="section-y bg-bg-soft">
      <div className="container-site">
        <SectionHead eyebrow="Marketplace" title="Best sellers online" action={<MoreLink href="/marketplace">Shop all products</MoreLink>} />
        <EnterGroup className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-5">
          {list.map((p) => (
            <EnterItem key={p.id}>
              <ProductCard p={p} shop={shopMap.get(p.shopId)} />
            </EnterItem>
          ))}
        </EnterGroup>
      </div>
    </section>
  );
}

/* ─── Eat, watch, play ───────────────────────────────────────────────────── */
export function EatWatchPlay() {
  const shops = db.shops.use();
  const food = shops.filter((s) => s.category === "food");
  // the two big venues come from the directory, so a closed one drops out by itself
  const venue = (id: string, image: string, text: string) => {
    const s = shops.find((x) => x.id === id);
    return s ? [{ key: id, title: s.name, text, floor: s.floor, image, href: `/directory?shop=${id}` }] : [];
  };
  const items = [
    ...(food.length ? [{ key: "food", title: "Food court", text: `${food.length} places to eat`, floor: food[0].floor, image: CAT.food.image, href: `/directory?cat=food&floor=${food[0].floor}` }] : []),
    ...venue("s-starlight-cineplex", CAT.entertainment.image, "Cinema"),
    ...venue("s-funtasia-play-zone", CAT.kids.image, "Family play zone"),
  ];
  return (
    <section className="section-y">
      <div className="container-site">
        <SectionHead eyebrow="Food and fun" title="Eat, watch, play" action={<MoreLink href="/directory?floor=5">See Level 5</MoreLink>} />
        <EnterGroup className="grid gap-4 md:grid-cols-3 md:gap-5">
          {items.map((it) => (
            <EnterItem key={it.key}>
              <Link href={it.href} className="site-card aisle-host flex h-full flex-col">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-t-[3px] bg-bg-soft">
                  <Photo src={it.image} alt="" sizes="(min-width: 768px) 32vw, 92vw" className="site-zoom" />
                </span>
                <span className="block p-5">
                  <span className="block font-display text-[22px] font-semibold uppercase leading-tight text-ink">{it.title}</span>
                  <span className="mt-2 flex items-center gap-2 text-[14px] text-ink-muted">
                    <LevelTag floor={it.floor} /> {it.text}
                  </span>
                </span>
                <span className="aisle-rule !-bottom-[3px]" />
              </Link>
            </EnterItem>
          ))}
        </EnterGroup>
      </div>
    </section>
  );
}

/* ─── Find your way ──────────────────────────────────────────────────────── */
export function FindYourWay() {
  return (
    <section className="section-y bg-bg-soft">
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <SectionHead eyebrow="Floor map" title={"Find your way,\nstep by step"} sub="Pick a shop and follow the red line from the information desk to its door." className="!mb-8" />
          <Link href="/directory" className="cta cta-primary">
            Open the floor map <ArrowRight size={16} weight="bold" aria-hidden />
          </Link>
        </div>
        <Enter>
          <FloorPreview />
        </Enter>
      </div>
    </section>
  );
}

/* ─── Plan your visit ────────────────────────────────────────────────────── */
export function VisitStrip() {
  const steps = [
    { icon: Clock, title: "Opening hours", text: `${HOURS_LABEL}. Closed on ${HOLIDAY_LABEL}.` },
    { icon: MapPin, title: "Getting here", text: MALL.address },
    { icon: Toilet, title: "Facilities", text: "Lifts, washrooms, prayer rooms and an information desk on every level." },
  ];
  return (
    <section className="section-y">
      <div className="container-site">
        <SectionHead eyebrow="Plan your visit" title="Before you come" action={<MoreLink href="/visit">Visitor guide</MoreLink>} />
        <EnterGroup className="grid gap-8 md:grid-cols-3 md:gap-6">
          {steps.map((s, i) => (
            <EnterItem key={s.title}>
              <Link href="/visit" className="group block">
                <span className="flex items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[4px] bg-bg-tint text-accent-text">
                    <s.icon size={24} aria-hidden />
                  </span>
                  {i < steps.length - 1 && <AisleLine className="hidden flex-1 md:block" delay={0.2 + i * 0.2} />}
                </span>
                <span className="mt-5 block font-display text-[20px] font-semibold uppercase text-ink transition-colors group-hover:text-accent-text">{s.title}</span>
                <span className="mt-1 block max-w-xs text-ink-body">{s.text}</span>
              </Link>
            </EnterItem>
          ))}
        </EnterGroup>
      </div>
    </section>
  );
}

/* ─── Rent a space ───────────────────────────────────────────────────────── */
export function RentBand() {
  return (
    <section className="border-t border-line bg-bg-tint py-12 md:py-14">
      <Enter className="container-site flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <h2 className="text-display text-[clamp(1.7rem,3vw,2.5rem)]">Open your shop here</h2>
        <Link href="/rent" className="cta cta-primary self-start md:self-auto">
          See available spaces <ArrowRight size={16} weight="bold" aria-hidden />
        </Link>
      </Enter>
    </section>
  );
}

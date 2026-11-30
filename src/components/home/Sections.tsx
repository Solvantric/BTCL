"use client";
import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, Toilet } from "@phosphor-icons/react";
import { CAT, MALL } from "@/lib/catalog";
import { db, useShopMap } from "@/lib/db";
import { HOLIDAY_LABEL, HOURS_LABEL } from "@/lib/hours";
import { discount } from "@/lib/search";
import { money } from "@/lib/utils";
import { ProductCard } from "../market/ProductCard";
import { AisleLine, Photo, RevealBlock, RevealGroup, RevealItem } from "../motion";
import { LevelTag, MoreLink, SectionHead } from "../site/kit";
import { FloorPreview } from "./FloorPreview";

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
        <SectionHead eyebrow="Offers" title="Latest price drops" sub="Fresh discounts set by the shops themselves. Reserve online and collect at the counter." action={<MoreLink href="/offers">All offers</MoreLink>} />
        <RevealGroup className="grid gap-4 md:grid-cols-3 md:gap-5">
          {list.map((p) => {
            const shop = shopMap.get(p.shopId);
            return (
              <RevealItem key={p.id}>
                <Link href="/offers" className="site-card aisle-host flex h-full max-md:flex-row md:flex-col">
                  <span className="relative block overflow-hidden rounded-t-[17px] bg-bg-soft max-md:w-[38%] max-md:shrink-0 max-md:rounded-l-[17px] max-md:rounded-tr-none md:aspect-[4/3]">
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
              </RevealItem>
            );
          })}
        </RevealGroup>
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
        <SectionHead eyebrow="Marketplace" title="Best sellers online" sub="What shoppers are buying most, from shops on every level. Compare prices, then pick up or get it delivered." action={<MoreLink href="/marketplace">Shop all products</MoreLink>} />
        <RevealGroup className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-5">
          {list.map((p) => (
            <RevealItem key={p.id}>
              <ProductCard p={p} shop={shopMap.get(p.shopId)} />
            </RevealItem>
          ))}
        </RevealGroup>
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
        <SectionHead eyebrow="Food and fun" title="Eat, watch, play" sub="Level 5 is the place to slow down: a full food court, the cinema and a play zone for the family." action={<MoreLink href="/directory?floor=5">See Level 5</MoreLink>} />
        <RevealGroup className="grid gap-4 md:grid-cols-3 md:gap-5">
          {items.map((it) => (
            <RevealItem key={it.key}>
              <Link href={it.href} className="site-card aisle-host flex h-full flex-col">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-t-[17px] bg-bg-soft">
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
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

/* ─── Find your way ──────────────────────────────────────────────────────── */
export function FindYourWay() {
  return (
    <section className="section-y">
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <SectionHead eyebrow="Floor map" title={"Find your way,\nstep by step"} sub="Pick a shop and follow the red line from the information desk to its door, with the distance and walking time." className="!mb-8" />
          <Link href="/directory" className="cta cta-primary">
            Open the floor map <ArrowRight size={16} weight="bold" aria-hidden />
          </Link>
        </div>
        <RevealBlock>
          <FloorPreview />
        </RevealBlock>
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
    <section className="section-y bg-bg-soft">
      <div className="container-site">
        <SectionHead eyebrow="Plan your visit" title="Before you come" sub="Three things worth knowing before you set out." action={<MoreLink href="/visit">Visitor guide</MoreLink>} />
        <RevealGroup className="grid gap-8 md:grid-cols-3 md:gap-6">
          {steps.map((s, i) => (
            <RevealItem key={s.title}>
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
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

/* ─── Rent a space ───────────────────────────────────────────────────────── */
export function RentBand() {
  return (
    <section className="border-t border-line bg-bg-tint py-12 md:py-14">
      <RevealBlock className="container-site flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-display text-[clamp(1.7rem,3vw,2.5rem)]">Open your shop here</h2>
          <p className="mt-2 max-w-xl text-ink-body">Compare vacant units by size, rent and location, then send an enquiry.</p>
        </div>
        <Link href="/rent" className="cta cta-primary self-start md:self-auto">
          See available spaces <ArrowRight size={16} weight="bold" aria-hidden />
        </Link>
      </RevealBlock>
    </section>
  );
}

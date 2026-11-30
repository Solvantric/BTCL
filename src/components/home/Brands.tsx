"use client";
import { useMemo, useRef } from "react";
import Link from "next/link";
import { useInView } from "framer-motion";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import type { Product, ShopCategory } from "@/lib/types";
import { CAT, MARKET_CATEGORIES } from "@/lib/catalog";
import { db } from "@/lib/db";
import { Photo, useMedia } from "../motion";
import { Enter, PauseButton, Placeholder, SectionHead, useAutoplay } from "../site/kit";

const EVERY_MS = 3000;

interface Brand {
  name: string;
  cat: ShopCategory;
  shops: number;
  image: string;
}

/** The most widely stocked brand of each category, with a photo of its best seller. */
function pickBrands(products: Product[]): Brand[] {
  const by = new Map<string, { name: string; cat: ShopCategory; shops: Set<string>; best: Product }>();
  for (const p of products) {
    if (!p.published || !p.images.length || !p.brand) continue;
    const key = `${p.category}|${p.brand}`;
    const b = by.get(key);
    if (!b) by.set(key, { name: p.brand, cat: p.category, shops: new Set([p.shopId]), best: p });
    else {
      b.shops.add(p.shopId);
      if (p.sold > b.best.sold) b.best = p;
    }
  }
  const all = [...by.values()].sort((a, b) => b.shops.size - a.shops.size || a.name.localeCompare(b.name));
  return MARKET_CATEGORIES.flatMap((c) => all.find((b) => b.cat === c.key) ?? []).map((b) => ({ name: b.name, cat: b.cat, shops: b.shops.size, image: b.best.images[0] }));
}

export function Brands() {
  const products = db.products.use();
  const brands = useMemo(() => pickBrands(products), [products]);
  const track = useRef<HTMLUListElement>(null);
  const inView = useInView(track);
  const still = useMedia("(prefers-reduced-motion: reduce)");

  const step = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.children[0] as HTMLElement | undefined;
    const next = el?.children[1] as HTMLElement | undefined;
    if (!el || !card) return;
    const w = next ? next.offsetLeft - card.offsetLeft : card.offsetWidth;
    const max = el.scrollWidth - el.clientWidth;
    const atEnd = el.scrollLeft >= max - 4;
    const atStart = el.scrollLeft <= 4;
    const left = dir === 1 ? (atEnd ? 0 : el.scrollLeft + w) : atStart ? max : el.scrollLeft - w;
    el.scrollTo({ left, behavior: still ? "auto" : "smooth" });
  };
  const auto = useAutoplay(EVERY_MS, inView, () => step(1));

  // pressing an arrow means the visitor has taken over
  const go = (dir: 1 | -1) => {
    auto.pause();
    step(dir);
  };

  if (!brands.length) return null;
  return (
    <section className="section-y bg-bg-soft" aria-label="Brands" aria-roledescription="carousel">
      <div className="container-site">
        <SectionHead
          eyebrow="Brands"
          title="Brands we work with"
          action={
            <div className="flex gap-2">
              <PauseButton bordered playing={auto.playing} onClick={auto.toggle} what="brands" />
              <button onClick={() => go(-1)} aria-label="Previous brands" className="cta cta-secondary !px-4">
                <ArrowLeft size={18} aria-hidden />
              </button>
              <button onClick={() => go(1)} aria-label="Next brands" className="cta cta-secondary !px-4">
                <ArrowRight size={18} aria-hidden />
              </button>
            </div>
          }
        />
        <Enter>
          <ul ref={track} {...auto.hold} className="no-scrollbar relative -mx-[clamp(1rem,4vw,3rem)] flex snap-x snap-mandatory scroll-px-[clamp(1rem,4vw,3rem)] gap-4 overflow-x-auto px-[clamp(1rem,4vw,3rem)] py-2 xl:mx-0 xl:scroll-px-0 xl:px-0">
            {brands.map((b) => (
              <li key={b.cat + b.name} className="w-[62%] shrink-0 snap-start sm:w-[34%] lg:w-[calc((100%-4rem)/5)]">
                <Link href={`/marketplace?q=${encodeURIComponent(b.name)}&cat=${b.cat}`} className="site-card aisle-host flex h-full flex-col">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-t-[3px] bg-bg-soft">
                    <Photo src={b.image} alt="" sizes="(min-width: 1024px) 250px, (min-width: 640px) 34vw, 62vw" className="site-zoom" />
                  </span>
                  <span className="block p-5">
                    <span className="block font-display text-[22px] font-semibold uppercase leading-tight text-ink">{b.name}</span>
                    <span className="mt-1 block text-[14px] text-ink-muted">
                      {CAT[b.cat].short}, {b.shops} {b.shops === 1 ? "shop" : "shops"}
                    </span>
                  </span>
                  <span className="aisle-rule !-bottom-[3px]" />
                </Link>
              </li>
            ))}
          </ul>
        </Enter>
        {/* TODO: replace the demo brand names and product photos with the real partner brands and logos */}
        <p className="mt-5 text-[14px] text-ink-muted">
          Demo brands. <Placeholder>partner brand names and logos</Placeholder>
        </p>
      </div>
    </section>
  );
}

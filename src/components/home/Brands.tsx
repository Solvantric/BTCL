"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import type { Product, ShopCategory } from "@/lib/types";
import { CAT, MARKET_CATEGORIES } from "@/lib/catalog";
import { db } from "@/lib/db";
import { EASE, Photo, RevealBlock, useMedia } from "../motion";
import { PauseButton, Placeholder, SectionHead, useAutoplay } from "../site/kit";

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
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root);
  const lg = useMedia("(min-width: 1024px)");
  const md = useMedia("(min-width: 640px)");
  const [start, setStart] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const n = brands.length;

  const step = (d: 1 | -1) => {
    setDir(d);
    setStart((s) => (s + d + n) % n);
  };
  const auto = useAutoplay(EVERY_MS, inView && n > 0, () => step(1));
  // taking over by arrow or swipe stops the autoplay
  const go = (d: 1 | -1) => {
    auto.pause();
    step(d);
  };

  if (!n) return null;
  const shown = Array.from({ length: Math.min(n, lg ? 4 : md ? 3 : 2) }, (_, i) => brands[(start + i) % n]);

  return (
    <section className="section-y bg-bg-soft" aria-label="Brands" aria-roledescription="carousel">
      <div className="container-site">
        <SectionHead
          eyebrow="Brands"
          title={"Brands\nwe work with"}
          sub="The most widely stocked brand in each category. Choose one to see every shop that sells it."
          action={
            <div className="flex gap-2">
              <PauseButton bordered playing={auto.playing} onClick={auto.toggle} what="brands" />
              <button onClick={() => go(-1)} aria-label="Previous brand" className="cta cta-secondary !px-4">
                <ArrowLeft size={18} aria-hidden />
              </button>
              <button onClick={() => go(1)} aria-label="Next brand" className="cta cta-secondary !px-4">
                <ArrowRight size={18} aria-hidden />
              </button>
            </div>
          }
        />
        <RevealBlock>
          <div ref={root} {...auto.hold} className="-mx-3 overflow-hidden px-3 py-3">
            <motion.ul
              className="relative grid touch-pan-y grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
              onPanEnd={(_, i) => Math.abs(i.offset.x) > 50 && Math.abs(i.offset.x) > Math.abs(i.offset.y) && go(i.offset.x < 0 ? 1 : -1)}
            >
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                {shown.map((b) => (
                  <motion.li
                    key={b.cat + b.name}
                    layout="position"
                    custom={dir}
                    variants={{ from: (d: number) => ({ opacity: 0, x: d * 80 }), here: { opacity: 1, x: 0 }, gone: (d: number) => ({ opacity: 0, x: d * -80 }) }}
                    initial="from"
                    animate="here"
                    exit="gone"
                    transition={{ duration: 0.6, ease: EASE }}
                  >
                    <Link href={`/marketplace?q=${encodeURIComponent(b.name)}&cat=${b.cat}`} draggable={false} className="site-card aisle-host flex h-full flex-col !rounded-[22px] p-2.5">
                      <span className="relative block aspect-[4/3] overflow-hidden rounded-[15px] bg-bg-soft">
                        <Photo src={b.image} alt="" sizes="(min-width: 1024px) 300px, (min-width: 640px) 32vw, 46vw" className="site-zoom pointer-events-none" />
                      </span>
                      <span className="block px-2.5 pb-3 pt-4">
                        <span className="block truncate font-display text-[19px] font-semibold uppercase leading-tight text-ink md:text-[22px]">{b.name}</span>
                        <span className="mt-1 block text-[14px] text-ink-muted">
                          {CAT[b.cat].short}, {b.shops} {b.shops === 1 ? "shop" : "shops"}
                        </span>
                      </span>
                      <span className="aisle-rule !-bottom-[3px]" />
                    </Link>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          </div>
        </RevealBlock>
        {/* TODO: replace the demo brand names and product photos with the real partner brands and logos */}
        <p className="mt-3 text-[14px] text-ink-muted">
          Demo brands. <Placeholder>partner brand names and logos</Placeholder>
        </p>
      </div>
    </section>
  );
}

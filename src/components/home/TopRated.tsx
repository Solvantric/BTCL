"use client";
import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Star } from "@phosphor-icons/react";
import type { Product, Shop, ShopCategory } from "@/lib/types";
import { CAT } from "@/lib/catalog";
import { db } from "@/lib/db";
import { num } from "@/lib/utils";
import { Photo, RevealGroup, RevealItem } from "../motion";
import { LevelTag, MoreLink, SectionHead } from "../site/kit";
import { ShopLogo } from "../ui";

export function TopRated() {
  const shops = db.shops.use();
  const products = db.products.use();

  // the best-rated online shop of each category, so the row stays varied
  const list = useMemo(() => {
    const best = new Map<ShopCategory, Shop>();
    for (const s of shops) {
      if (!s.marketplace) continue;
      const b = best.get(s.category);
      if (!b || s.rating > b.rating || (s.rating === b.rating && s.reviews > b.reviews)) best.set(s.category, s);
    }
    const top = new Map<string, Product>();
    for (const p of products) if (p.published && p.images.length && p.sold > (top.get(p.shopId)?.sold ?? -1)) top.set(p.shopId, p);
    return [...best.values()]
      .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
      .slice(0, 8)
      .map((shop) => ({ shop, cover: shop.cover ?? top.get(shop.id)?.images[0] ?? CAT[shop.category].image }));
  }, [shops, products]);

  return (
    <section className="section-y">
      <div className="container-site">
        <SectionHead eyebrow="Featured shops" title={"Top rated\nin the mall"} sub="The highest-scoring shop in each category, ranked by customer ratings and reviews. Open one to browse its products." action={<MoreLink href="/directory">All shops</MoreLink>} />
        <RevealGroup gap={0.06} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {list.map(({ shop, cover }) => (
            <RevealItem key={shop.id}>
              <Link href={`/shops/${shop.id}`} className="site-card group flex h-full flex-col !rounded-[22px] p-2.5">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[15px] bg-bg-soft">
                  <Photo src={cover} alt="" sizes="(min-width: 1024px) 290px, (min-width: 640px) 46vw, 92vw" className="site-zoom" />
                  <span className="absolute end-2.5 top-2.5 flex h-8 items-center gap-1 rounded-full bg-surface px-3 text-[13px] font-semibold text-ink">
                    <Star size={14} weight="fill" className="text-warn" aria-hidden />
                    {shop.rating.toFixed(1)}
                    <span className="sr-only"> out of 5</span>
                  </span>
                </span>
                <span className="relative -mt-7 ms-3 w-fit rounded-[16px] bg-surface p-1">
                  <ShopLogo shop={shop} size={52} className="!rounded-[13px]" />
                </span>
                <span className="flex flex-1 flex-col px-3 pb-3 pt-2">
                  <span className="block text-[18px] font-semibold leading-tight text-ink">{shop.name}</span>
                  <span className="mt-1 block text-[14px] leading-snug text-ink-body">{shop.tagline}</span>
                  <span className="mt-3 flex items-center gap-2 text-[13px] text-ink-muted">
                    <LevelTag floor={shop.floor} /> {CAT[shop.category].short}
                  </span>
                  <span className="mt-auto flex items-center justify-between pt-4 text-[13px] text-ink-muted">
                    {num(shop.reviews)} reviews
                    <span className="flex items-center gap-1.5 font-semibold text-accent-text">
                      Visit shop
                      <ArrowRight size={15} weight="bold" aria-hidden className="transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transition-none" />
                    </span>
                  </span>
                </span>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

"use client";
import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { MARKET_CATEGORIES } from "@/lib/catalog";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { Photo, RevealGroup, RevealItem } from "../motion";
import { MoreLink, SectionHead } from "../site/kit";

export function Gallery() {
  const products = db.products.use();
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products) if (p.published) m.set(p.category, (m.get(p.category) ?? 0) + 1);
    return m;
  }, [products]);

  return (
    <section className="section-y bg-bg-soft">
      <div className="container-site">
        <SectionHead eyebrow="Gallery" title={"Everything you came for,\nunder one roof"} sub="A look at what the shops sell. Choose a picture to browse that category online." action={<MoreLink href="/marketplace">All products</MoreLink>} />
        {/* 2×2 + 1×2 + six single tiles = three full rows of four */}
        <RevealGroup gap={0.06} className="grid auto-rows-[170px] grid-flow-dense grid-cols-2 gap-2.5 md:auto-rows-[230px] md:grid-cols-4 md:gap-3">
          {MARKET_CATEGORIES.slice(0, 8).map((c, i) => (
            <RevealItem key={c.key} className={cn(i === 0 ? "col-span-2 row-span-2" : i === 3 ? "row-span-2" : "")}>
              <Link href={`/marketplace?cat=${c.key}`} className="glass-host relative block h-full overflow-hidden rounded-sm bg-bg-tint">
                <Photo src={c.image} alt="" sizes={i === 0 ? "(min-width: 768px) 640px, 92vw" : "(min-width: 768px) 320px, 46vw"} className="glass-photo" />
                <span className="glass">
                  <span className="relative min-w-0 flex-1">
                    <span className={cn("block font-semibold leading-tight", i === 0 ? "text-[18px] md:text-[24px]" : "text-[15px] md:text-[17px]")}>{i === 0 ? c.label : c.short}</span>
                    <span className="mt-0.5 block text-[13px]">{counts.get(c.key) ?? 0} products</span>
                  </span>
                  <ArrowUpRight size={20} weight="bold" aria-hidden className="relative shrink-0" />
                </span>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

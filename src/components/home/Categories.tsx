"use client";
import { useMemo } from "react";
import Link from "next/link";
import type { FloorId, ShopCategory } from "@/lib/types";
import { CATEGORIES } from "@/lib/catalog";
import { db } from "@/lib/db";
import { CatIcon } from "../icons";
import { RevealBlock } from "../motion";
import { MoreLink, SectionHead } from "../site/kit";

export function Categories() {
  const shops = db.shops.use();
  const info = useMemo(() => {
    const m = new Map<ShopCategory, { total: number; floors: Map<FloorId, number> }>();
    for (const s of shops) {
      const e = m.get(s.category) ?? { total: 0, floors: new Map<FloorId, number>() };
      e.total++;
      e.floors.set(s.floor, (e.floors.get(s.floor) ?? 0) + 1);
      m.set(s.category, e);
    }
    return m;
  }, [shops]);

  return (
    <section className="section-y bg-bg-soft">
      <div className="container-site">
        <SectionHead eyebrow="Categories" title={"Shop by\ncategory"} sub="Choose a category to see its shops on the floor map." action={<MoreLink href="/directory">Full directory</MoreLink>} className="!mb-8" />
        <RevealBlock className="flex flex-wrap gap-2.5 md:gap-3">
          {CATEGORIES.map((c) => {
            const e = info.get(c.key);
            const main = [...(e?.floors ?? [])].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 1;
            return (
              // the directory reads `cat`; `floor` opens the level with most of these shops
              <Link key={c.key} href={`/directory?cat=${c.key}&floor=${main}`} className="cat-btn">
                <span className="cat-btn-icon" style={{ background: `color-mix(in srgb, ${c.color} 18%, var(--surface))`, color: `color-mix(in srgb, ${c.color} 50%, var(--ink))` }}>
                  <CatIcon cat={c.key} size={20} weight="duotone" />
                </span>
                <span className="cat-btn-label">
                  <span className="sm:hidden">{c.short}</span>
                  <span className="hidden sm:inline">{c.label}</span>
                </span>
                <span className="cat-btn-count">
                  {e?.total ?? 0}
                  <span className="sr-only"> shops</span>
                </span>
              </Link>
            );
          })}
        </RevealBlock>
      </div>
    </section>
  );
}

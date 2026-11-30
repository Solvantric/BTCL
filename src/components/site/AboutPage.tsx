"use client";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { CAT, CATEGORIES, FLOORS, MALL } from "@/lib/catalog";
import { db } from "@/lib/db";
import { unsplash } from "@/lib/utils";
import { CatIcon } from "../icons";
import { Photo, RevealBlock, RevealGroup, RevealItem, RevealPhoto } from "../motion";
import { CountStat, LevelTag, PageHero, Placeholder, SectionHead } from "./kit";

export function AboutPage() {
  const shops = db.shops.use();
  const products = db.products.use();

  return (
    <>
      <PageHero eyebrow="About the mall" title={"Five levels,\none address"} sub="Fashion, jewellery, tech, food and entertainment on Panthapath, Dhaka." />

      <section className="section-y">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHead eyebrow="Our story" title="How it began" className="!mb-6" />
            <div className="max-w-xl space-y-4 text-ink-body">
              {/* TODO: supply opening year, history and ownership */}
              <p>
                {MALL.full} stands at {MALL.address}. <Placeholder>opening year and history</Placeholder>
              </p>
              <p>
                Each level has its own focus, from {FLOORS[0].theme} on {FLOORS[0].name} to {FLOORS[4].theme} on {FLOORS[4].name}. <Placeholder>ownership and developer</Placeholder>
              </p>
            </div>
          </div>
          <figure>
            <RevealPhoto className="aspect-[4/3] rounded-[4px] bg-bg-soft">
              <Photo src={unsplash("1519567241046-7f570eee3ce6")} alt="Atrium of a shopping mall with shops on two levels" sizes="(min-width: 1320px) 590px, (min-width: 1024px) 46vw, 92vw" />
            </RevealPhoto>
            {/* TODO: this is a stock photo of another mall — replace it with Bashundhara City's own */}
            <figcaption className="mt-3 text-[14px] text-ink-muted">
              Stock photo. <Placeholder>photo of the mall</Placeholder>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section-y bg-bg-soft">
        <div className="container-site">
          <SectionHead eyebrow="At a glance" title="The mall in numbers" sub="Counted live from the shop directory and the online marketplace." />
          <RevealBlock className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <CountStat value={shops.length} label="shops" />
            <CountStat value={FLOORS.length} label="floors" />
            <CountStat value={CATEGORIES.length} label="categories" />
            <CountStat value={products.filter((p) => p.published).length} label="products online" />
          </RevealBlock>
        </div>
      </section>

      <section className="section-y">
        <div className="container-site">
          <SectionHead eyebrow="What's inside" title="A theme for every level" sub="Similar shops sit together, so you can compare them without changing floors." />
          <RevealGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FLOORS.map((f) => (
              <RevealItem key={f.id}>
                <Link href={`/directory?floor=${f.id}`} className="site-card aisle-host flex h-full flex-col p-5">
                  <span>
                    <LevelTag floor={f.id} />
                  </span>
                  <span className="mt-4 block font-display text-[20px] font-semibold uppercase leading-tight text-ink">{f.theme}</span>
                  <span className="mt-4 block space-y-2">
                    {f.cats.map((c) => (
                      <span key={c} className="flex items-center gap-2 text-[14px] text-ink-body">
                        <CatIcon cat={c} size={16} className="shrink-0 text-ink-muted" /> {CAT[c].label}
                      </span>
                    ))}
                  </span>
                  <span className="aisle-rule !-bottom-[3px]" />
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="border-t border-line bg-bg-tint py-12 md:py-14">
        <RevealBlock className="container-site flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <h2 className="text-display text-[clamp(1.7rem,3vw,2.5rem)]">Come and see it</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/visit" className="cta cta-primary">
              Plan your visit <ArrowRight size={16} weight="bold" aria-hidden />
            </Link>
            <Link href="/contact" className="cta cta-secondary">
              Contact us
            </Link>
          </div>
        </RevealBlock>
      </section>
    </>
  );
}

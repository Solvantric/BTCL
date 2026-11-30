"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react";
import { CATEGORIES, FLOORS } from "@/lib/catalog";
import { db } from "@/lib/db";
import { Magnetic } from "../motion";
import { CountStat, HeroTitle } from "../site/kit";
import { HeroSlides } from "./HeroSlides";

const EXAMPLES = ["chosma", "shari", "juta"];

export function Hero() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const shops = db.shops.use();
  const search = (v: string) => router.push(`/marketplace${v ? `?q=${encodeURIComponent(v)}` : ""}`);

  return (
    <section className="border-b border-line bg-bg pt-[76px] md:pt-[112px]">
      <div className="container-site grid items-center gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-14">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-accent-text">Panthapath, Dhaka</p>
          <HeroTitle text={"The whole mall,\none search away"} className="mt-3 font-display text-[clamp(2.5rem,5.1vw,4.75rem)] font-semibold uppercase leading-[1.04] text-ink" />
          <p className="mt-5 max-w-lg text-[17px] text-ink-body">Find any shop on the floor map, or order online and collect at the counter.</p>

          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              search(q.trim());
            }}
            className="mt-8 max-w-xl"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search products and shops
            </label>
            <div className="flex items-center rounded-[4px] border border-line bg-surface p-1.5 transition-colors focus-within:border-accent">
              <MagnifyingGlass size={20} className="ms-3 shrink-0 text-ink-muted" aria-hidden />
              <input id="hero-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products or brands" className="h-11 min-w-0 flex-1 bg-transparent px-3 text-[16px] text-ink !outline-none placeholder:text-ink-muted" />
              <button className="grid h-11 w-11 shrink-0 place-items-center rounded-[4px] bg-bg-soft text-ink transition-colors hover:text-accent-text" aria-label="Search">
                <ArrowRight size={18} weight="bold" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-[14px] text-ink-muted">Try</span>
              {EXAMPLES.map((e) => (
                <button key={e} type="button" onClick={() => search(e)} className="inline-flex min-h-11 items-center px-1.5 text-[14px] font-medium text-ink-body underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent">
                  {e}
                </button>
              ))}
            </div>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <Magnetic strength={0.15}>
              <Link href="/directory" className="cta cta-primary">
                Explore directory <ArrowRight size={16} weight="bold" aria-hidden />
              </Link>
            </Magnetic>
            <Link href="/marketplace" className="cta cta-secondary">
              Shop online
            </Link>
          </div>
        </div>

        <HeroSlides />
      </div>

      <div className="border-t border-line">
        <div className="container-site grid grid-cols-3 gap-4 py-6 md:py-7">
          <CountStat value={shops.length} label="shops" />
          <CountStat value={FLOORS.length} label="floors" />
          <CountStat value={CATEGORIES.length} label="categories" />
        </div>
      </div>
    </section>
  );
}

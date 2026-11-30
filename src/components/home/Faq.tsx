"use client";
import { useState } from "react";
import Link from "next/link";
import { LayoutGroup, motion } from "framer-motion";
import { ArrowRight, Plus } from "@phosphor-icons/react";
import { FLOORS } from "@/lib/catalog";
import { HOLIDAY_LABEL, HOURS_LABEL } from "@/lib/hours";
import { cn, money } from "@/lib/utils";
import { EASE, useMedia } from "../motion";
import { Enter, Placeholder, SectionHead } from "../site/kit";

/** Same fee as the checkout page charges per shop. */
const DELIVERY_FEE = 80;

interface Item {
  q: string;
  a: React.ReactNode;
  link?: [href: string, label: string];
}

const FAQ: Item[] = [
  { q: "When is the mall open?", a: `${HOURS_LABEL}, every day except ${HOLIDAY_LABEL}.`, link: ["/visit", "See all hours"] },
  { q: "How do I find a shop?", a: "Search its name in the directory. The map draws a walking route from the information desk to the shop's door.", link: ["/directory", "Open the directory"] },
  { q: "Can I order online and pick up?", a: `Yes. Pickup is free, and home delivery costs ${money(DELIVERY_FEE)} per shop. Each shop prepares its own order.`, link: ["/marketplace", "Shop online"] },
  { q: "How can I pay for an online order?", a: "Choose cash, bKash or card at checkout." },
  { q: "Where are the prayer rooms and restrooms?", a: `All ${FLOORS.length} levels have both. Look for their icons on the floor map.`, link: ["/visit", "See all facilities"] },
  // TODO: supply parking details
  { q: "Is there parking?", a: <Placeholder>parking levels, hours and charges</Placeholder> },
  { q: "How do I rent a space?", a: "Browse vacant units with their size, rent and location, then send an enquiry.", link: ["/rent", "See available spaces"] },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const phone = useMedia("(max-width: 767px)");
  const duration = phone ? 0.3 : 0.4;

  return (
    <section className="section-y border-t border-line bg-bg">
      <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHead eyebrow="FAQ" title={"Questions,\nanswered"} className="!mb-8" />
          <Link href="/contact" className="cta cta-secondary">
            Ask us something else <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
        <Enter>
          <LayoutGroup>
            <ul className="border-t border-line">
              {FAQ.map((f, i) => {
                const on = open === i;
                return (
                  // rows below an answer slide with transforms, so no height is animated
                  <motion.li key={f.q} layout="position" transition={{ duration, ease: EASE }} className="border-b border-line">
                    <h3>
                      <button id={`faq-q-${i}`} aria-expanded={on} aria-controls={`faq-a-${i}`} data-active={on} onClick={() => setOpen(on ? null : i)} className="aisle-host relative flex w-full items-center gap-4 py-5 text-start md:gap-6 md:py-6">
                        <span aria-hidden className={cn("w-8 shrink-0 font-display text-[16px] font-semibold tabular transition-colors", on ? "text-accent-text" : "text-ink-muted")}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className={cn("flex-1 text-[17px] font-semibold leading-snug transition-colors md:text-[19px]", on ? "text-ink" : "text-ink-body")}>{f.q}</span>
                        <span aria-hidden className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-[4px] border transition-colors", on ? "border-accent bg-bg-tint text-accent-text" : "border-line text-ink")}>
                          <Plus size={18} className={cn("transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", on && "rotate-45")} />
                        </span>
                        <span className="aisle-rule !-bottom-[3px]" />
                      </button>
                    </h3>
                    <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={!on}>
                      {on && (
                        <motion.div initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }} transition={{ duration, ease: EASE }} className="pb-6 pe-4 pt-5 md:ps-14 md:pe-16">
                          <p className="max-w-2xl text-ink-body">{f.a}</p>
                          {f.link && (
                            <Link href={f.link[0]} className="mt-2 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-accent-text hover:underline">
                              {f.link[1]} <ArrowRight size={16} aria-hidden />
                            </Link>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </LayoutGroup>
        </Enter>
      </div>
    </section>
  );
}

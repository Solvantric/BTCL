"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Plus } from "@phosphor-icons/react";
import { FLOORS, MALL } from "@/lib/catalog";
import { HOLIDAY_LABEL, HOURS_LABEL } from "@/lib/hours";
import { cn, money } from "@/lib/utils";
import { AisleLine, EASE, EASE_PREMIUM, RevealBlock } from "../motion";
import { Placeholder } from "../site/kit";

/** Same fee as the checkout page charges per shop. */
const DELIVERY_FEE = 80;

interface Item {
  q: string;
  a: React.ReactNode;
  link?: [href: string, label: string];
}

const GROUPS: { key: string; label: string; items: Item[] }[] = [
  {
    key: "visit",
    label: "Visiting",
    items: [
      { q: "When is the mall open?", a: `${HOURS_LABEL}, every day except ${HOLIDAY_LABEL}. The bar at the top of this site shows whether we are open right now.`, link: ["/visit", "See all hours"] },
      { q: "How do I find a shop?", a: "Search its name in the directory. The map draws a walking route from the information desk to the shop's door, with the distance and time.", link: ["/directory", "Open the directory"] },
      { q: "Where are the prayer rooms and restrooms?", a: `All ${FLOORS.length} levels have both. Look for their icons on the floor map.`, link: ["/visit", "See all facilities"] },
      // TODO: supply parking details
      { q: "Is there parking?", a: <Placeholder>parking levels, hours and charges</Placeholder> },
    ],
  },
  {
    key: "shop",
    label: "Shopping online",
    items: [
      { q: "Can I order online and pick up?", a: "Yes. Choose pick up in store at checkout, then show your order reference at the shop counter. Pickup is free.", link: ["/marketplace", "Shop online"] },
      { q: "How much is home delivery?", a: `${money(DELIVERY_FEE)} per shop, within Dhaka. Each shop prepares and sends its own order.` },
      { q: "How can I pay?", a: "Choose cash, bKash or card at checkout." },
      { q: "Can I compare prices between shops?", a: "Yes. When several shops sell the same item, its product page lists each shop's price.", link: ["/marketplace", "Browse products"] },
    ],
  },
  {
    key: "business",
    label: "For business",
    items: [
      { q: "How do I rent a space?", a: "Browse vacant units with their size, rent and location, then send an enquiry from the unit you like.", link: ["/rent", "See available spaces"] },
      { q: "What can shop owners do online?", a: "Publish products, manage orders, and see every bill with its due date and payment status.", link: ["/sign-in", "Shop owner sign in"] },
    ],
  },
];

const HELP = [
  { label: "Call", value: MALL.phone, href: `tel:${MALL.phone.replace(/[^+\d]/g, "")}` },
  { label: "Email", value: MALL.email, href: `mailto:${MALL.email}` },
  { label: "Message", value: "Write to the mall team", href: "/contact" },
];

export function Faq() {
  const [group, setGroup] = useState(0);
  const [open, setOpen] = useState<number | null>(0);
  const g = GROUPS[group];

  return (
    <section className="border-t border-line bg-bg pt-[clamp(4.5rem,9vw,9rem)]">
      <div className="container-site">
        <RevealBlock className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 className="text-display text-[clamp(2.6rem,6.4vw,6rem)] lg:col-span-8">
            How can we <span className="block text-accent">help you?</span>
          </h2>
          <p className="max-w-md text-[17px] text-ink-body lg:col-span-4">Answers for visitors, online shoppers and shop owners. Choose a topic to begin.</p>
        </RevealBlock>
        <AisleLine className="mt-10 md:mt-14" />

        <RevealBlock className="grid gap-6 pb-16 pt-6 md:pb-24 lg:grid-cols-12 lg:gap-10 lg:pt-12">
          <div role="group" aria-label="FAQ topics" className="no-scrollbar flex gap-7 overflow-x-auto lg:sticky lg:top-28 lg:col-span-4 lg:flex-col lg:gap-1 lg:self-start">
            {GROUPS.map((x, i) => (
              <button
                key={x.key}
                aria-pressed={group === i}
                onClick={() => {
                  setGroup(i);
                  setOpen(0);
                }}
                className={cn("group relative flex min-h-12 w-fit items-center gap-4 whitespace-nowrap text-[17px] transition-colors lg:text-[20px]", group === i ? "font-semibold text-ink" : "text-ink-muted hover:text-ink")}
              >
                <span aria-hidden className={cn("hidden h-[2px] w-8 origin-left bg-accent transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:block", group === i ? "scale-x-100" : "scale-x-0")} />
                <span className={cn("transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", group !== i && "lg:-translate-x-12")}>{x.label}</span>
                <span aria-hidden className={cn("absolute inset-x-0 bottom-0 h-[2px] origin-left bg-accent transition-transform duration-[350ms] lg:hidden", group === i ? "scale-x-100" : "scale-x-0")} />
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.ul key={g.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE_PREMIUM }} className="min-w-0 lg:col-span-8">
              {g.items.map((f, i) => {
                const on = open === i;
                return (
                  <li key={f.q} className="border-b border-line first:border-t lg:first:border-t-0">
                    <h3>
                      <button id={`faq-q-${i}`} aria-expanded={on} aria-controls={on ? `faq-a-${i}` : undefined} onClick={() => setOpen(on ? null : i)} className="group flex w-full items-center justify-between gap-6 py-6 text-start md:py-8">
                        <span className={cn("text-[19px] font-medium leading-snug transition-colors md:text-[24px]", on ? "text-ink" : "text-ink-body group-hover:text-ink")}>{f.q}</span>
                        <Plus size={26} weight="light" aria-hidden className={cn("shrink-0 transition-[transform,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", on ? "rotate-[135deg] text-accent" : "text-ink group-hover:rotate-90")} />
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {on && (
                        <motion.div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="overflow-hidden">
                          <div className="max-w-2xl pb-8 pe-10 md:pb-10">
                            <p className="text-[17px] leading-relaxed text-ink-body">{f.a}</p>
                            {f.link && (
                              <Link href={f.link[0]} className="aisle-host relative mt-4 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-ink">
                                {f.link[1]} <ArrowRight size={16} aria-hidden />
                                <span className="aisle-rule" />
                              </Link>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </motion.ul>
          </AnimatePresence>
        </RevealBlock>
      </div>

      <div className="border-t border-line">
        <div className="container-site grid md:grid-cols-3">
          {HELP.map((h, i) => (
            <a key={h.label} href={h.href} className={cn("group flex items-center justify-between gap-4 border-line py-6 max-md:border-b max-md:last:border-b-0 md:py-9", i > 0 && "md:border-s md:ps-8", i < 2 && "md:pe-8")}>
              <span className="min-w-0">
                <span className="block text-[14px] text-ink-muted">{h.label}</span>
                <span className="mt-1 block break-words text-[17px] font-semibold text-ink transition-colors group-hover:text-accent-text">{h.value}</span>
              </span>
              <ArrowRight size={20} aria-hidden className="shrink-0 text-ink transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transition-none" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

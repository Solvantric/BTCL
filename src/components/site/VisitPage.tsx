"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Baby, Bank, Bus, Car, CaretDown, FirstAid, Lightning, MoonStars, Motorcycle, Package, Train, Wheelchair, WifiHigh, Info, ShieldCheck } from "@phosphor-icons/react";
import { MALL } from "@/lib/catalog";
import { openStatus } from "@/lib/hours";
import { cn, img, unsplash } from "@/lib/utils";
import { EASE, FadeUp, Parallax, SectionHeading, Stagger, StaggerItem, TextReveal } from "../motion";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const FAQ = [
  ["What are the opening hours?", "Shops are open 10 AM to 9 PM. The food court and cineplex stay open until 10 PM. The whole complex is closed on Tuesday, the weekly holiday. Hours may be extended before Eid."],
  ["Is there parking?", "Yes — three basement levels with car and motorbike parking, 24/7 security and CCTV. Charges are posted at the entry gate."],
  ["How do I find a shop?", "Use the Floor Map on this website: search the shop name, then follow the red walking route from the information desk. Information desks are on every level next to the atrium."],
  ["Can I order online and pick up?", "Yes. Order from the Marketplace, choose ‘Pick up in store’ and show your order reference at the shop counter. Most orders are ready within an hour."],
  ["Where are the prayer rooms and washrooms?", "Every level has washrooms and a prayer room off the main corridor — look for the icons on the floor map."],
  ["Is the mall wheelchair accessible?", "All levels are step-free with lifts beside the atrium. Wheelchairs can be borrowed free at the Level 1 information desk."],
];

export function VisitPage() {
  const [status, setStatus] = useState<ReturnType<typeof openStatus> | null>(null);
  const [today, setToday] = useState(-1);
  const [faq, setFaq] = useState<number | null>(0);
  useEffect(() => {
    setStatus(openStatus());
    setToday(new Date().getDay());
  }, []);
  return (
    <div className="pb-24">
      <section className="relative h-[70vh] min-h-[520px] overflow-hidden bg-bg-deep">
        <Parallax src={img(unsplash("1555529669-e69e7aa0ba9a"), 2200)} alt="" className="absolute inset-0 opacity-70" strength={80} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/50" />
        <div className="container-site relative flex h-full flex-col justify-end pb-14 text-white">
          <span className="text-eyebrow">Plan your visit</span>
          <TextReveal immediate text={"Everything you need\nbefore you come"} className="text-display mt-4 text-[clamp(2.4rem,5.6vw,4.8rem)] !text-white" />
          {status && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[14px] backdrop-blur">
              <span className={cn("h-2 w-2 rounded-full", status.open ? "bg-[#12B76A]" : "bg-[#F59E0B]")} /> <b>{status.label}</b> · {status.sub}
            </motion.p>
          )}
        </div>
      </section>

      <section className="section-y">
        <div className="container-site grid gap-12 lg:grid-cols-2">
          <FadeUp>
            <span className="text-eyebrow">Opening hours</span>
            <h2 className="text-display mt-3 text-[clamp(2rem,4vw,3.2rem)]">
              Open six days, <span className="text-accent">closed Tuesday</span>
            </h2>
            <div className="mt-8 overflow-hidden rounded-[10px] border border-line">
              {DAYS.map((d, i) => (
                <div key={d} className={cn("flex items-center justify-between border-b border-line px-5 py-3.5 text-[15px] last:border-0", i === today && "bg-bg-tint")}>
                  <span className={cn("font-medium", i === today ? "text-accent-text" : "text-ink")}>
                    {d} {i === today && <span className="ms-2 text-[11px] font-bold uppercase tracking-wider">Today</span>}
                  </span>
                  <span className={cn("tabular", i === MALL.weeklyHoliday ? "font-semibold text-bad-ink" : "text-ink-body")}>{i === MALL.weeklyHoliday ? "Closed" : "10:00 AM – 9:00 PM"}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[13px] text-ink-muted">Food court & cineplex until 10 PM. Hours can change during Eid and national holidays.</p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <div className="overflow-hidden rounded-[10px] border border-line">
              <iframe title="Map" className="h-[380px] w-full grayscale-[30%]" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=90.3855%2C23.7475%2C90.3960%2C23.7545&layer=mapnik&marker=23.7509%2C90.3907" />
              <div className="flex items-center justify-between gap-4 p-5">
                <div>
                  <p className="text-[15px] font-semibold text-ink">{MALL.full}</p>
                  <p className="text-[13.5px] text-ink-muted">{MALL.address}</p>
                </div>
                <a href={MALL.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm shrink-0">
                  Directions <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      <section className="section-y bg-bg-soft">
        <div className="container-site">
          <SectionHeading eyebrow="Getting here" title={"Metro, bus, car\nor bike"} />
          <Stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              [Train, "Metro rail", "Karwan Bazar station on MRT Line 6, about a 10-minute walk via Panthapath."],
              [Bus, "Bus", "Panthapath and Farmgate stops are served by most city routes."],
              [Car, "Car & ride-share", "Drop-off at the Panthapath main entrance; basement parking on three levels."],
              [Motorcycle, "Motorbike", "Dedicated bike parking in basement 1 with helmet lockers."],
            ].map(([I, t, d]) => {
              const Ico = I as typeof Car;
              return (
                <StaggerItem key={t as string} className="card card-hover group p-7">
                  <span className="icon-chip">
                    <Ico size={24} />
                  </span>
                  <p className="mt-5 text-[18px] font-semibold text-ink">{t as string}</p>
                  <p className="mt-1 text-[14.5px] text-ink-muted">{d as string}</p>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      <section className="section-y">
        <div className="container-site">
          <SectionHeading eyebrow="Facilities" title={"Comfort on\nevery level"} />
          <Stagger className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-line bg-line md:grid-cols-4">
            {[
              [WifiHigh, "Free Wi-Fi"],
              [Wheelchair, "Wheelchairs & lifts"],
              [Baby, "Baby care rooms"],
              [MoonStars, "Prayer rooms"],
              [Bank, "ATMs & exchange"],
              [FirstAid, "First aid"],
              [Lightning, "Full power backup"],
              [ShieldCheck, "24/7 security"],
              [Package, "Parcel & hand-carry desk"],
              [Info, "Information desks"],
              [Car, "Valet on weekends"],
              [Motorcycle, "Bike parking"],
            ].map(([I, t]) => {
              const Ico = I as typeof Car;
              return (
                <StaggerItem key={t as string} className="group flex items-center gap-3 bg-surface p-5">
                  <Ico size={22} className="text-accent" />
                  <span className="text-[14.5px] font-medium text-ink">{t as string}</span>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      <section className="section-y bg-bg-soft">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <span className="text-eyebrow">FAQ</span>
            <TextReveal text={"Questions,\nanswered"} className="text-display mt-4 text-[clamp(2.2rem,5vw,4rem)]" />
          </div>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(([q, a], i) => (
              <div key={q}>
                <button onClick={() => setFaq(faq === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-5 text-start">
                  <span className={cn("text-[17px] font-semibold transition", faq === i ? "text-accent-text" : "text-ink")}>{q}</span>
                  <CaretDown size={18} className={cn("shrink-0 transition", faq === i && "rotate-180 text-accent")} />
                </button>
                <AnimatePresence initial={false}>
                  {faq === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
                      <p className="pb-5 text-[15.5px] text-ink-muted">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

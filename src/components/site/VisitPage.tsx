"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowsDownUp, Baby, Bank, Bus, Car, ForkKnife, Info, MapTrifold, MoonStars, Package, LetterCircleP, SquaresFour, Stairs, Taxi, Toilet, Wheelchair, type Icon } from "@phosphor-icons/react";
import { CATEGORIES, FLOORS, MALL } from "@/lib/catalog";
import { amenities, type AmenityKind } from "@/lib/floorplan";
import { DAYS, HOLIDAY_LABEL, HOURS_LABEL, dhakaDay } from "@/lib/hours";
import { cn } from "@/lib/utils";
import { AisleLine, RevealBlock, RevealGroup, RevealItem } from "../motion";
import { LevelTag, MapEmbed, PageHero, Placeholder, SectionHead } from "./kit";

const foodFloor = FLOORS.find((f) => f.cats.includes("food"))!;

const REASONS: { icon: Icon; title: string; text: string }[] = [
  { icon: SquaresFour, title: "Every category", text: `${CATEGORIES.length} categories across ${FLOORS.length} levels, under one roof.` },
  { icon: ForkKnife, title: "Food court", text: `Eat, then catch a film, on ${foodFloor.name.replace(" ", "\u00a0")}.` },
  { icon: Package, title: "Order and pick up", text: "Buy online and collect from the shop counter." },
  { icon: MapTrifold, title: "Step-by-step directions", text: "Follow a walking route to any shop's door." },
];

/** Levels that have an amenity, taken from the floor plans. */
const levelsWith = (kind: AmenityKind) => FLOORS.filter((f) => amenities(f.id).some((a) => a.kind === kind)).map((f) => f.id);

const FACILITIES: { icon: Icon; title: string; kind: AmenityKind }[] = [
  { icon: MoonStars, title: "Prayer rooms", kind: "prayer" },
  { icon: Toilet, title: "Restrooms", kind: "wc" },
  { icon: ArrowsDownUp, title: "Lifts", kind: "lift" },
  { icon: Info, title: "Information desk", kind: "info" },
  { icon: Bank, title: "ATMs", kind: "atm" },
  { icon: Baby, title: "Baby care room", kind: "baby" },
];
// TODO: confirm each of these with mall operations, then replace the placeholder
const UNCONFIRMED: { icon: Icon; title: string; need: string }[] = [
  { icon: Stairs, title: "Escalators", need: "levels served" },
  { icon: Wheelchair, title: "Wheelchair access", need: "confirm access and loan service" },
  { icon: LetterCircleP, title: "Parking", need: "confirm levels and charges" },
];

export function VisitPage() {
  const [today, setToday] = useState(-1);
  useEffect(() => setToday(dhakaDay()), []);

  return (
    <>
      <PageHero eyebrow="Visitor guide" title="Plan your visit" sub="Opening hours, directions and facilities in one place." />

      <section className="section-y">
        <div className="container-site">
          <SectionHead eyebrow="Why visit" title="Four good reasons" sub="Shop, eat and collect online orders in one trip, with clear directions to every door." />
          <RevealGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REASONS.map((r) => (
              <RevealItem key={r.title} className="site-card p-6">
                <r.icon size={28} className="text-accent" aria-hidden />
                <h3 className="mt-5 text-[17px] font-semibold text-ink">{r.title}</h3>
                <p className="mt-1 text-ink-body">{r.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section-y bg-bg-soft">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <SectionHead eyebrow="Opening hours" title={`Closed on ${HOLIDAY_LABEL}s`} sub="The mall keeps the same hours on the other six days. Check this table before you set out." className="!mb-0 self-start" />
          <RevealBlock>
            <table className="w-full border-collapse overflow-hidden rounded-[4px] bg-surface text-[16px]">
              <caption className="sr-only">Mall opening hours by day</caption>
              <tbody>
                {DAYS.map((d, i) => {
                  const now = i === today;
                  const off = i === MALL.weeklyHoliday;
                  return (
                    <tr key={d} aria-current={now ? "date" : undefined} className={cn("border border-line", now && "bg-bg-tint")}>
                      <th scope="row" className={cn("px-5 py-3.5 text-start font-medium", now ? "text-accent-text" : "text-ink")}>
                        {d}
                        {now && <span className="ms-3 text-[13px] font-semibold">Today</span>}
                      </th>
                      <td className={cn("tabular px-5 py-3.5 text-end", off ? "font-semibold text-ink" : "text-ink-body")}>{off ? "Closed" : HOURS_LABEL}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {/* TODO: supply Eid, Ramadan and public holiday hours */}
            <p className="mt-3 text-[14px] text-ink-muted">
              Eid and public holidays: <Placeholder>holiday hours</Placeholder>
            </p>
          </RevealBlock>
        </div>
      </section>

      <section className="section-y">
        <div className="container-site">
          <SectionHead eyebrow="Getting here" title="On Panthapath, Dhaka" sub="Pick how you are travelling, then open the map for turn-by-turn directions." />
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            {/* TODO: supply parking, drop-off and bus details */}
            <RevealGroup>
              <Stop icon={Car} title="Car and parking">
                <Placeholder>parking entrance, levels and charges</Placeholder>
              </Stop>
              <Stop icon={Taxi} title="Rickshaw and CNG">
                The main entrance opens onto Panthapath. <Placeholder>drop-off point</Placeholder>
              </Stop>
              <Stop icon={Bus} title="Bus" last>
                <Placeholder>nearest stops and routes</Placeholder>
              </Stop>
            </RevealGroup>
            <MapEmbed />
          </div>
        </div>
      </section>

      <section className="section-y bg-bg-soft">
        <div className="container-site">
          <SectionHead eyebrow="Facilities" title="What's on each level" sub="The tags show which levels have each facility. All of them are marked on the floor map." />
          <RevealGroup gap={0.06} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FACILITIES.map((f) => (
              <RevealItem key={f.title} className="site-card flex gap-4 p-5">
                <f.icon size={26} className="shrink-0 text-accent" aria-hidden />
                <div>
                  <h3 className="text-[16px] font-semibold text-ink">{f.title}</h3>
                  <p className="mt-2 flex flex-wrap gap-1.5">
                    {levelsWith(f.kind).map((l) => (
                      <LevelTag key={l} floor={l} />
                    ))}
                  </p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {UNCONFIRMED.map((f) => (
              <div key={f.title} className="site-card flex gap-4 p-5">
                <f.icon size={26} className="shrink-0 text-ink-muted" aria-hidden />
                <div>
                  <h3 className="text-[16px] font-semibold text-ink">{f.title}</h3>
                  <p className="mt-2 text-[14px]">
                    <Placeholder>{f.need}</Placeholder>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-bg-tint py-12 md:py-14">
        <RevealBlock className="container-site flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <h2 className="text-display text-[clamp(1.7rem,3vw,2.5rem)]">Know your way around</h2>
          <Link href="/directory" className="cta cta-primary self-start md:self-auto">
            Open the floor map <ArrowRight size={16} weight="bold" aria-hidden />
          </Link>
        </RevealBlock>
      </section>
    </>
  );
}

/** One stop on the vertical aisle line. */
function Stop({ icon: I, title, children, last }: { icon: Icon; title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <RevealItem className="flex gap-5">
      <div className="flex flex-col items-center">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[4px] bg-bg-tint text-accent-text">
          <I size={24} aria-hidden />
        </span>
        {!last && <AisleLine vertical className="my-2 min-h-12 flex-1" />}
      </div>
      <div className={cn("pt-2", !last && "pb-8")}>
        <h3 className="text-[17px] font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-ink-body">{children}</p>
      </div>
    </RevealItem>
  );
}

import Link from "next/link";
import { ArrowUpRight, Clock, EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react/dist/ssr";
import { MALL, MARKET_CATEGORIES } from "@/lib/catalog";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-bg-deep text-white/70">
      <div className="pointer-events-none absolute -bottom-10 left-0 right-0 select-none text-center font-display text-[18vw] font-bold uppercase leading-none text-white/[0.03]">
        Bashundhara
      </div>
      <div className="container-site relative grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <Logo light />
          <p className="mt-6 max-w-sm text-[14.5px] leading-relaxed">
            Dhaka&apos;s landmark shopping destination on Panthapath — fashion, jewellery, tech, food and entertainment across five levels, now online.
          </p>
          <div className="mt-6 flex gap-2">
            {["Facebook", "Instagram", "YouTube"].map((s) => (
              <span key={s} className="rounded-full border border-white/15 px-3 py-1.5 text-[12px] transition hover:border-accent hover:text-white">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-5 text-[12px] font-bold uppercase tracking-[0.2em] text-white">Explore</p>
          <ul className="space-y-3 text-[14.5px]">
            {[
              ["/directory", "Floor map & directory"],
              ["/marketplace", "Online marketplace"],
              ["/offers", "Offers & deals"],
              ["/rent", "Rent a space"],
              ["/visit", "Plan your visit"],
              ["/sign-in", "Shop owner login"],
            ].map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="underline-grow hover:text-white">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-5 text-[12px] font-bold uppercase tracking-[0.2em] text-white">Shop by category</p>
          <ul className="space-y-3 text-[14.5px]">
            {MARKET_CATEGORIES.slice(0, 7).map((c) => (
              <li key={c.key}>
                <Link href={`/marketplace?cat=${c.key}`} className="underline-grow hover:text-white">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-5 text-[12px] font-bold uppercase tracking-[0.2em] text-white">Visit us</p>
          <ul className="space-y-4 text-[14.5px]">
            <li className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-accent" /> {MALL.address}
            </li>
            <li className="flex gap-3">
              <Clock size={18} className="mt-0.5 shrink-0 text-accent" /> 10 AM – 9 PM daily · Closed Tuesday
            </li>
            <li className="flex gap-3">
              <Phone size={18} className="mt-0.5 shrink-0 text-accent" /> {MALL.phone}
            </li>
            <li className="flex gap-3">
              <EnvelopeSimple size={18} className="mt-0.5 shrink-0 text-accent" /> {MALL.email}
            </li>
          </ul>
          <a href={MALL.mapsUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-white hover:text-accent">
            Get directions <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-site flex flex-col items-center justify-between gap-2 py-6 text-[12.5px] sm:flex-row">
          <span>© 2026 Bashundhara City Development Ltd. Prototype — demo data only.</span>
          <span>Built by Solvantric</span>
        </div>
      </div>
    </footer>
  );
}

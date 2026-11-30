import Link from "next/link";
import { FacebookLogo, InstagramLogo, YoutubeLogo } from "@phosphor-icons/react/dist/ssr";
import { MALL } from "@/lib/catalog";
import { HOLIDAY_LABEL, HOURS_LABEL } from "@/lib/hours";
import { AisleLine } from "../motion";
import { Logo } from "./Logo";
import { Placeholder } from "./kit";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      ["/directory", "Directory"],
      ["/marketplace", "Marketplace"],
      ["/offers", "Offers"],
    ],
  },
  {
    title: "Visit",
    links: [
      ["/visit", "Plan your visit"],
      ["/about", "About"],
      ["/contact", "Contact"],
    ],
  },
  {
    title: "For business",
    links: [
      ["/rent", "Rent a space"],
      ["/sign-in", "Shop owner sign in"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-bg-soft text-ink-body">
      <AisleLine className="-translate-y-1/2" />
      <div className="container-site grid gap-10 py-14 sm:grid-cols-3 lg:grid-cols-[1.8fr_1fr_1fr_1fr] lg:py-16">
        <div className="sm:col-span-3 lg:col-span-1">
          <Logo />
          <address className="mt-6 max-w-xs text-[15px] not-italic">{MALL.address}</address>
          <p className="mt-2 text-[15px]">
            {HOURS_LABEL}, closed {HOLIDAY_LABEL}
          </p>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="font-display text-[15px] font-semibold uppercase text-ink">{c.title}</p>
            <ul className="mt-2">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="aisle-host relative inline-flex min-h-11 items-center text-[15px] transition-colors hover:text-ink">
                    {label}
                    <span className="aisle-rule !bottom-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="container-site flex flex-col gap-4 py-5 text-[13px] text-ink-muted md:flex-row md:items-center md:justify-between">
          <p>© 2026 Bashundhara City Development Ltd. Prototype with demo data. Built by Solvantric.</p>
          {/* TODO: turn these into links once the official social profile URLs are supplied */}
          <p className="flex items-center gap-3">
            <FacebookLogo size={20} aria-hidden />
            <InstagramLogo size={20} aria-hidden />
            <YoutubeLogo size={20} aria-hidden />
            <Placeholder>social links</Placeholder>
          </p>
        </div>
      </div>
    </footer>
  );
}

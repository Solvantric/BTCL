"use client";
/** Building blocks for the redesigned public pages. */
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Pause, Play } from "@phosphor-icons/react";
import { MALL } from "@/lib/catalog";
import { HOLIDAY_LABEL, HOURS_LABEL, dhakaDay, openStatus } from "@/lib/hours";
import type { FloorId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AisleLine, Counter, RevealBlock, TextReveal, useMedia } from "../motion";

/* ─── Headings ───────────────────────────────────────────────────────────── */
function Title({ text }: { text: string }) {
  const lines = text.split("\n");
  return lines.map((l, i) => (
    <span key={l} className={cn("block", lines.length > 1 && i === lines.length - 1 && "text-accent")}>
      {l}
    </span>
  ));
}

export function SectionHead({ eyebrow, title, sub, action, className }: { eyebrow: string; title: string; sub?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <RevealBlock className={cn("mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between", className)}>
      <div>
        <p className="text-[13px] font-semibold text-accent-text">{eyebrow}</p>
        <h2 className="text-display mt-2 text-[clamp(1.9rem,3.6vw,3rem)]">
          <Title text={title} />
        </h2>
        <AisleLine className="mt-4 w-24" />
        {sub && <p className="mt-4 max-w-xl text-ink-body">{sub}</p>}
      </div>
      {action}
    </RevealBlock>
  );
}

/** Heading that is static on phones and reveals word by word from `md` up. */
export function HeroTitle({ text, className }: { text: string; className?: string }) {
  return <TextReveal as="h1" immediate text={text} className={cn("max-md:[&_span_span]:!transform-none", className)} />;
}

export function PageHero({ eyebrow, title, sub, children }: { eyebrow: string; title: string; sub: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line bg-bg-soft pb-12 pt-[124px] md:pb-16 md:pt-[176px]">
      <div className="container-site">
        <p className="text-[13px] font-semibold text-accent-text">{eyebrow}</p>
        <HeroTitle text={title} className="text-display mt-3 text-[clamp(2.4rem,5.4vw,4.5rem)]" />
        <AisleLine className="mt-5 w-28" />
        <p className="mt-5 max-w-xl text-[17px] text-ink-body">{sub}</p>
        {children}
      </div>
    </section>
  );
}

export function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="aisle-host relative inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-semibold text-ink md:self-auto">
      {children} <ArrowRight size={16} aria-hidden />
      <span className="aisle-rule" />
    </Link>
  );
}

/* ─── Small pieces ───────────────────────────────────────────────────────── */
export const LevelTag = ({ floor }: { floor: FloorId }) => (
  <span className="level-tag">
    <span aria-hidden>L{floor}</span>
    <span className="sr-only">Level {floor}</span>
  </span>
);

/** Visible marker for a fact nobody has supplied yet. Pair every use with a TODO comment. */
export const Placeholder = ({ children }: { children: string }) => <span className="placeholder-tag">[PLACEHOLDER: {children}]</span>;

export function CountStat({ value, label }: { value: number; label: string }) {
  const still = useMedia("(prefers-reduced-motion: reduce)");
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-3">
      <span className="font-display text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-none text-accent">
        <Counter value={value} duration={still ? 0 : 0.9} />
      </span>
      <span className="text-[15px] text-ink-body">{label}</span>
    </div>
  );
}

export function MapEmbed({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[18px] border border-line bg-surface", className)}>
      <iframe
        title={`Map showing ${MALL.full}`}
        className="block h-[340px] w-full"
        loading="lazy"
        src="https://www.openstreetmap.org/export/embed.html?bbox=90.3855%2C23.7475%2C90.3960%2C23.7545&layer=mapnik&marker=23.7509%2C90.3907"
      />
      <div className="flex flex-col gap-4 border-t border-line p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] text-ink-body">{MALL.address}</p>
        <a href={MALL.mapsUrl} target="_blank" rel="noreferrer" className="cta cta-secondary shrink-0">
          Get directions <ArrowUpRight size={16} aria-hidden />
        </a>
      </div>
    </div>
  );
}

/* ─── Live opening status ────────────────────────────────────────────────── */
export function useMallStatus() {
  const [status, setStatus] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    const tick = () => {
      const s = openStatus();
      setStatus({ open: s.open, text: dhakaDay() === MALL.weeklyHoliday ? `Closed today · ${HOLIDAY_LABEL}` : `Open today · ${HOURS_LABEL}` });
    };
    tick();
    const t = setInterval(tick, 60000);
    return () => clearInterval(t);
  }, []);
  return status;
}

/* ─── Autoplay ───────────────────────────────────────────────────────────── */
/**
 * Calls `tick` every `ms` while the element is on screen. Starts paused for visitors
 * who prefer reduced motion. Spread `hold` to wait while it is hovered or focused.
 */
export function useAutoplay(ms: number, inView: boolean, tick: () => void) {
  const still = useMedia("(prefers-reduced-motion: reduce)");
  const [choice, setChoice] = useState<boolean | null>(null);
  const [held, setHeld] = useState(false);
  const playing = choice ?? !still;
  const fn = useRef(tick);
  useEffect(() => {
    fn.current = tick;
  });
  useEffect(() => {
    if (!playing || !inView || held) return;
    const t = setInterval(() => !document.hidden && fn.current(), ms);
    return () => clearInterval(t);
  }, [playing, inView, held, ms]);
  return {
    playing,
    toggle: () => setChoice(!playing),
    pause: () => setChoice(false),
    hold: {
      onPointerEnter: () => setHeld(true),
      onPointerLeave: () => setHeld(false),
      onFocus: () => setHeld(true),
      onBlur: () => setHeld(false),
    },
  };
}

export function PauseButton({ playing, onClick, what, bordered }: { playing: boolean; onClick: () => void; what: string; bordered?: boolean }) {
  return (
    <button onClick={onClick} aria-label={`${playing ? "Pause" : "Play"} ${what}`} className={bordered ? "cta cta-secondary !px-4" : "grid h-11 w-11 place-items-center text-ink transition-colors hover:text-accent-text"}>
      {playing ? <Pause size={18} weight="fill" aria-hidden /> : <Play size={18} weight="fill" aria-hidden />}
    </button>
  );
}

/* ─── Focus trap ─────────────────────────────────────────────────────────── */
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside `ref` while open, and gives focus back to the opener afterwards. */
export function useFocusTrap<T extends HTMLElement>(open: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const items = () => [...(ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((e) => e.offsetParent !== null);
    items()[0]?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const list = items();
      if (!list.length) return;
      const first = list[0],
        last = list[list.length - 1],
        at = document.activeElement;
      if (!ref.current?.contains(at)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && at === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);
  return ref;
}

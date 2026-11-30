"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { EASE } from "../motion";

export function PageHeader({ title, sub, actions }: { title: string; sub?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="font-display text-[28px] font-semibold uppercase leading-tight text-ink">
          {title}
        </motion.h1>
        <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.7, delay: 0.1, ease: EASE }} className="mt-1.5 block h-[3px] w-10 origin-left bg-accent" />
        {sub && <p className="mt-2 text-[14px] text-ink-muted">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

type Tone = "ok" | "warn" | "bad" | "info" | "brand" | "neutral";
const TONE: Record<Tone, { chip: string; value: string }> = {
  ok: { chip: "bg-ok-bg text-ok-ink", value: "text-ink" },
  warn: { chip: "bg-warn-bg text-warn-ink", value: "text-ink" },
  bad: { chip: "bg-bad-bg text-bad-ink", value: "text-bad-ink" },
  info: { chip: "bg-info-bg text-info-ink", value: "text-ink" },
  brand: { chip: "bg-bg-tint text-accent-text", value: "text-ink" },
  neutral: { chip: "bg-bg-soft text-ink-body", value: "text-ink" },
};

export function Stat({ label, value, sub, icon, tone = "neutral", onClick, href, delay = 0 }: { label: string; value: React.ReactNode; sub?: React.ReactNode; icon?: React.ReactNode; tone?: Tone; onClick?: () => void; href?: string; delay?: number }) {
  const Comp = onClick ? motion.button : motion.div;
  const body = (
    <Comp
      onClick={onClick}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: EASE }}
      className={cn("dash-card h-full w-full p-5 text-start", (onClick || href) && "transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]")}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] text-ink-muted">{label}</p>
        {icon && <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-[10px]", TONE[tone].chip)}>{icon}</span>}
      </div>
      <p className={cn("mt-2 font-display text-[30px] font-semibold leading-none tabular", TONE[tone].value)}>{value}</p>
      {sub && <p className="mt-2 text-[12.5px] text-ink-muted">{sub}</p>}
    </Comp>
  );
  return href ? <Link href={href} className="block">{body}</Link> : body;
}

export function Card({ title, action, children, className, pad = true }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; pad?: boolean }) {
  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className={cn("dash-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          {action}
        </div>
      )}
      <div className={cn(pad && "p-5")}>{children}</div>
    </motion.section>
  );
}

export function Btn({ children, variant = "secondary", size = "md", className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" | "ok"; size?: "sm" | "md" }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-8 px-3 text-[12.5px]" : "h-10 px-4 text-[13.5px]",
        variant === "primary" && "bg-accent text-white shadow-[0_6px_16px_-8px_var(--accent-glow)] hover:bg-accent-hover",
        variant === "secondary" && "border border-line bg-surface text-ink hover:border-ink-muted",
        variant === "ghost" && "text-ink-body hover:bg-bg-soft hover:text-ink",
        variant === "danger" && "border border-line bg-surface text-bad-ink hover:border-[var(--bad)] hover:bg-bad-bg",
        variant === "ok" && "bg-[#12B76A] text-white hover:bg-[#0E9F5B]",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search…", className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <label className={cn("relative block", className)}>
      <MagnifyingGlass size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="field !h-10 !ps-9 !text-[13.5px]" />
    </label>
  );
}

export function Select({ value, onChange, children, className }: { value: string; onChange: (v: string) => void; children: React.ReactNode; className?: string }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={cn("field !h-10 !w-auto !text-[13.5px]", className)}>
      {children}
    </select>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { key: T; label: string; count?: number; tone?: "warn" | "bad" | "ok" | "info" }[] }) {
  return (
    <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line">
      {items.map((it) => (
        <button key={it.key} onClick={() => onChange(it.key)} className={cn("relative flex h-11 shrink-0 items-center gap-2 px-3.5 text-[13.5px] font-medium transition", value === it.key ? "text-ink" : "text-ink-muted hover:text-ink")}>
          {it.label}
          {it.count != null && (
            <span className={cn("grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-semibold", it.tone === "warn" ? "bg-warn-bg text-warn-ink" : it.tone === "bad" ? "bg-bad-bg text-bad-ink" : it.tone === "ok" ? "bg-ok-bg text-ok-ink" : "bg-bg-soft text-ink-muted")}>{it.count}</span>
          )}
          {value === it.key && <motion.span layoutId={`tab-${items.map((i) => i.key).join("")}`} className="absolute inset-x-2 -bottom-px h-[2px] bg-accent" />}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={(e) => { e.stopPropagation(); onChange(!on); }} className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-[#12B76A]" : "bg-line")}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow", on ? "end-0.5" : "start-0.5")} />
    </button>
  );
}

export const Th = ({ children, className }: { children?: React.ReactNode; className?: string }) => <th className={cn("whitespace-nowrap px-4 py-3 text-start text-[12px] font-medium text-ink-muted", className)}>{children}</th>;
export const Td = ({ children, className }: { children?: React.ReactNode; className?: string }) => <td className={cn("px-4 py-3 align-middle", className)}>{children}</td>;

export function Table({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full min-w-[720px] border-collapse text-[13.5px]">{children}</table>
    </div>
  );
}

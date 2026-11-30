import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/** ৳ 12,500 — Bangladeshi digit grouping (12,50,000) */
export function money(n: number, opts: { sign?: boolean } = {}) {
  const v = Math.round(n);
  const s = Math.abs(v).toLocaleString("en-IN");
  return `${v < 0 ? "-" : ""}${opts.sign === false ? "" : "৳"}${s}`;
}

/** Short money: ৳1.2L, ৳3.4Cr, ৳12K */
export function moneyShort(n: number) {
  const a = Math.abs(n);
  if (a >= 1e7) return `৳${(n / 1e7).toFixed(a >= 1e8 ? 0 : 1)}Cr`;
  if (a >= 1e5) return `৳${(n / 1e5).toFixed(a >= 1e6 ? 0 : 1)}L`;
  if (a >= 1e3) return `৳${(n / 1e3).toFixed(a >= 1e4 ? 0 : 1)}K`;
  return `৳${Math.round(n)}`;
}

export const num = (n: number) => Math.round(n).toLocaleString("en-IN");

/** Unsplash helper: request a sized, compressed version. Data URLs pass through. */
export function img(src: string | undefined, w = 800, h?: number) {
  if (!src) return "";
  if (!src.startsWith("https://images.unsplash.com")) return src;
  const base = src.split("?")[0];
  return `${base}?auto=format&fit=crop&q=80&w=${w}${h ? `&h=${h}` : ""}`;
}
export const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

/* ─── Dates ──────────────────────────────────────────────────────────────── */
export const pad = (n: number) => String(n).padStart(2, "0");
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayYmd = () => ymd(new Date());
export const thisPeriod = () => todayYmd().slice(0, 7);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function fmtDate(s?: string) {
  if (!s) return "—";
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
export function fmtPeriod(p: string, long = true) {
  const [y, m] = p.split("-").map(Number);
  return `${(long ? MONTHS_LONG : MONTHS)[m - 1]} ${y}`;
}
export function addMonths(period: string, n: number) {
  const [y, m] = period.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
export function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d ago`;
  return fmtDate(iso);
}
export function fmtDateTime(iso: string) {
  const d = new Date(iso);
  return `${fmtDate(ymd(d))}, ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

/* ─── Deterministic random (seed data must match on server & client) ───── */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const initials = (name: string) =>
  name
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

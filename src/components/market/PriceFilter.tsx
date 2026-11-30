"use client";
import { useEffect, useMemo, useState } from "react";
import { cn, money } from "@/lib/utils";

/** Log-scale price range with a histogram — prices here span ৳600 to ৳1.8L. */
const LO = 500,
  HI = 200000,
  STEPS = 1000;
const toPrice = (pos: number) => {
  const v = Math.exp(Math.log(LO) + (pos / STEPS) * (Math.log(HI) - Math.log(LO)));
  return v < 2000 ? Math.round(v / 50) * 50 : v < 20000 ? Math.round(v / 500) * 500 : Math.round(v / 5000) * 5000;
};
const toPos = (price: number) => Math.round(((Math.log(Math.min(HI, Math.max(LO, price))) - Math.log(LO)) / (Math.log(HI) - Math.log(LO))) * STEPS);

export const QUICK_RANGES: [string, number | null, number | null][] = [
  ["Under ৳1,000", null, 1000],
  ["৳1k – 5k", 1000, 5000],
  ["৳5k – 20k", 5000, 20000],
  ["৳20k – 1L", 20000, 100000],
  ["Over ৳1L", 100000, null],
];

export function PriceFilter({ prices, min, max, onChange }: { prices: number[]; min: number | null; max: number | null; onChange: (min: number | null, max: number | null) => void }) {
  const [a, setA] = useState(min == null ? 0 : toPos(min));
  const [b, setB] = useState(max == null ? STEPS : toPos(max));
  useEffect(() => {
    setA(min == null ? 0 : toPos(min));
    setB(max == null ? STEPS : toPos(max));
  }, [min, max]);

  const bins = useMemo(() => {
    const n = 28;
    const arr = new Array(n).fill(0);
    for (const p of prices) arr[Math.min(n - 1, Math.floor((toPos(p) / STEPS) * n))]++;
    const peak = Math.max(1, ...arr);
    return arr.map((c) => c / peak);
  }, [prices]);

  const commit = (na: number, nb: number) => onChange(na <= 0 ? null : toPrice(na), nb >= STEPS ? null : toPrice(nb));

  return (
    <div>
      <div className="flex h-14 items-end gap-[2px]">
        {bins.map((h, i) => {
          const pos = ((i + 0.5) / bins.length) * STEPS;
          const on = pos >= a && pos <= b;
          return <div key={i} className={cn("flex-1 rounded-t-[2px] transition-colors", on ? "bg-accent/70" : "bg-line")} style={{ height: `${Math.max(4, h * 100)}%` }} />;
        })}
      </div>
      <div className="range-dual -mt-3.5">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded bg-line" />
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded bg-accent" style={{ left: `${(a / STEPS) * 100}%`, right: `${100 - (b / STEPS) * 100}%` }} />
        <input
          type="range"
          min={0}
          max={STEPS}
          value={a}
          aria-label="Minimum price"
          onChange={(e) => setA(Math.min(Number(e.target.value), b - 20))}
          onMouseUp={() => commit(a, b)}
          onTouchEnd={() => commit(a, b)}
          onKeyUp={() => commit(a, b)}
        />
        <input
          type="range"
          min={0}
          max={STEPS}
          value={b}
          aria-label="Maximum price"
          onChange={(e) => setB(Math.max(Number(e.target.value), a + 20))}
          onMouseUp={() => commit(a, b)}
          onTouchEnd={() => commit(a, b)}
          onKeyUp={() => commit(a, b)}
        />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="relative">
          <span className="absolute start-3 top-1.5 text-[10.5px] text-ink-muted">Min</span>
          <input
            className="field !h-12 !pt-4 tabular"
            inputMode="numeric"
            value={a <= 0 ? "" : toPrice(a)}
            placeholder="৳ any"
            onChange={(e) => {
              const v = Number(e.target.value.replace(/\D/g, ""));
              onChange(v ? v : null, max);
            }}
          />
        </label>
        <label className="relative">
          <span className="absolute start-3 top-1.5 text-[10.5px] text-ink-muted">Max</span>
          <input
            className="field !h-12 !pt-4 tabular"
            inputMode="numeric"
            value={b >= STEPS ? "" : toPrice(b)}
            placeholder="৳ any"
            onChange={(e) => {
              const v = Number(e.target.value.replace(/\D/g, ""));
              onChange(min, v ? v : null);
            }}
          />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {QUICK_RANGES.map(([l, lo, hi]) => (
          <button key={l} data-on={min === lo && max === hi} onClick={() => onChange(lo, hi)} className="chip !h-8 !px-3 !text-[12px]">
            {l}
          </button>
        ))}
      </div>
      {(min != null || max != null) && (
        <p className="mt-2 text-[12px] text-ink-muted">
          Showing {min != null ? money(min) : "any"} – {max != null ? money(max) : "any"}
        </p>
      )}
    </div>
  );
}

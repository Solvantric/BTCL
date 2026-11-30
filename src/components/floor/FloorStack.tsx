"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import type { FloorId } from "@/lib/types";
import { FLOORS } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { EASE } from "../motion";

/**
 * Exploded isometric view of the five shopping levels.
 * Click a slab to jump to that floor; the active one lifts out in brand red.
 */
export function FloorStack({
  active,
  onChange,
  counts,
  className,
  labels = true,
  dark = false,
}: {
  active: FloorId | null;
  onChange: (f: FloorId) => void;
  counts?: Partial<Record<FloorId, number>>;
  className?: string;
  labels?: boolean;
  dark?: boolean;
}) {
  const [hover, setHover] = useState<FloorId | null>(null);
  const cx = 170,
    hw = 140,
    hh = 52,
    gap = 74,
    base = 380,
    t = 12;
  const W = labels ? 520 : 340;
  return (
    <svg viewBox={`0 0 ${W} 460`} className={cn("w-full", className)} role="group" aria-label="Choose a floor">
      {FLOORS.map((f, i) => {
        const y = base - i * gap;
        const on = active === f.id;
        const hv = hover === f.id;
        const lift = on ? -6 : hv ? -3 : 0;
        const pull = on ? -34 : hv ? -14 : 0;
        const top = on ? "var(--accent)" : dark ? (hv ? "#2A2D33" : "#1E2126") : hv ? "var(--bg-tint)" : "var(--surface)";
        const left = on ? "var(--accent-deep)" : dark ? "#121417" : "color-mix(in srgb, var(--ink-muted) 28%, var(--surface))";
        const right = on ? "#8C0C0F" : dark ? "#17191C" : "color-mix(in srgb, var(--ink-muted) 16%, var(--surface))";
        const stroke = on ? "var(--accent-deep)" : dark ? "#33373E" : "var(--line)";
        const ink = on ? "#fff" : dark ? "rgba(255,255,255,.55)" : "var(--ink-muted)";
        return (
          <motion.g
            key={f.id}
            animate={{ y: lift, x: pull }}
            transition={{ duration: 0.5, ease: EASE }}
            onMouseEnter={() => setHover(f.id)}
            onMouseLeave={() => setHover(null)}
            onClick={() => onChange(f.id)}
            style={{ cursor: "pointer" }}
            role="button"
            aria-label={`${f.name} — ${f.theme}`}
            aria-pressed={on}
          >
            {/* sides */}
            <polygon points={`${cx - hw},${y} ${cx},${y + hh} ${cx},${y + hh + t} ${cx - hw},${y + t}`} fill={left} />
            <polygon points={`${cx},${y + hh} ${cx + hw},${y} ${cx + hw},${y + t} ${cx},${y + hh + t}`} fill={right} />
            {/* top */}
            <polygon points={`${cx - hw},${y} ${cx},${y - hh} ${cx + hw},${y} ${cx},${y + hh}`} fill={top} stroke={stroke} strokeWidth="1.2" style={{ transition: "fill .35s" }} />
            {/* shop grid hint */}
            <polygon points={`${cx - hw * 0.62},${y} ${cx},${y - hh * 0.62} ${cx + hw * 0.62},${y} ${cx},${y + hh * 0.62}`} fill="none" stroke={ink} strokeOpacity="0.35" strokeWidth="1" />
            <ellipse cx={cx} cy={y} rx={hw * 0.22} ry={hh * 0.22} fill="none" stroke={ink} strokeOpacity="0.5" />
            {[0.25, 0.5, 0.75].map((k) => (
              <g key={k} stroke={ink} strokeOpacity="0.16">
                <line x1={cx - hw + hw * k} y1={y - hh * k} x2={cx - hw * 0.62 + hw * 0.62 * k} y2={y - hh * 0.62 * k} />
                <line x1={cx + hw * k} y1={y + hh - hh * k} x2={cx + hw * 0.62 * k} y2={y + hh * 0.62 - hh * 0.62 * k} />
              </g>
            ))}
            <text x={cx} y={y + 4} textAnchor="middle" fontSize="15" fontWeight="700" fontFamily="var(--font-display)" fill={on ? "#fff" : dark ? "#fff" : "var(--ink)"} style={{ pointerEvents: "none" }}>
              L{f.id}
            </text>
            {labels && (
              <g style={{ pointerEvents: "none" }}>
                <line x1={cx + hw + 6} y1={y} x2={cx + hw + 40} y2={y} stroke={on ? "var(--accent)" : stroke} strokeWidth={on ? 2 : 1} />
                <text x={cx + hw + 48} y={y - 3} fontSize="15" fontWeight="600" fontFamily="var(--font-display)" letterSpacing="0.5" fill={on ? "var(--accent-text)" : dark ? "#fff" : "var(--ink)"} style={{ textTransform: "uppercase" }}>
                  {f.theme}
                </text>
                <text x={cx + hw + 48} y={y + 15} fontSize="11.5" fill={dark ? "rgba(255,255,255,.6)" : "var(--ink-muted)"}>
                  {f.name}
                  {counts?.[f.id] != null ? ` · ${counts[f.id]} stores` : ""}
                </text>
              </g>
            )}
          </motion.g>
        );
      })}
    </svg>
  );
}

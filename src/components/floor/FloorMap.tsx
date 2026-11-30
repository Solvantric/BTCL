"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowsDownUp, Baby, Bank, Info, MoonStars, Toilet, type Icon } from "@phosphor-icons/react";
import type { FloorId, Shop, Unit } from "@/lib/types";
import { ATRIUM, PLAN, RING, YOU_ARE_HERE, amenities, routeTo, type AmenityKind } from "@/lib/floorplan";
import { CAT } from "@/lib/catalog";
import { cn, money } from "@/lib/utils";
import { EASE } from "../motion";

export type MapMode = "directory" | "rent" | "admin";

const AMENITY_ICON: Record<AmenityKind, Icon> = {
  lift: ArrowsDownUp,
  wc: Toilet,
  atm: Bank,
  info: Info,
  prayer: MoonStars,
  baby: Baby,
  escalator: ArrowsDownUp,
};

interface Props {
  floor: FloorId;
  units: Unit[];
  shops: Map<string, Shop>;
  mode?: MapMode;
  selectedId?: string | null;
  onSelect?: (unitId: string | null) => void;
  /** units to emphasise (search/category matches); others are dimmed */
  highlight?: Set<string> | null;
  /** tenants with overdue bills (admin) */
  alerts?: Set<string>;
  showRoute?: boolean;
  className?: string;
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export function FloorMap({ floor, units, shops, mode = "directory", selectedId, onSelect, highlight, alerts, showRoute, className }: Props) {
  const [hover, setHover] = useState<string | null>(null);
  const floorUnits = useMemo(() => units.filter((u) => u.floor === floor), [units, floor]);
  const selected = floorUnits.find((u) => u.id === selectedId) ?? null;
  const hovered = floorUnits.find((u) => u.id === hover) ?? null;
  const route = selected && showRoute ? routeTo(selected.door, selected) : null;
  const scroller = useRef<HTMLDivElement>(null);
  // on narrow screens the plan scrolls sideways — bring the chosen shop into view
  useEffect(() => {
    const el = scroller.current;
    if (!el || !selected || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: ((selected.x + selected.w / 2) / PLAN.w) * el.scrollWidth - el.clientWidth / 2, behavior: "smooth" });
  }, [selected]);

  const style = (u: Unit) => {
    const shop = u.shopId ? shops.get(u.shopId) : undefined;
    const dim = highlight && !highlight.has(u.id);
    const isSel = u.id === selectedId;
    const isHover = u.id === hover;
    let fill = "var(--surface)",
      stroke = "var(--line)",
      text = "var(--ink)",
      sub = "var(--ink-muted)";
    if (mode === "directory") {
      if (shop) {
        const c = CAT[shop.category].color;
        fill = `color-mix(in srgb, ${c} ${isHover ? 34 : 18}%, var(--surface))`;
        stroke = `color-mix(in srgb, ${c} 70%, var(--ink))`;
      } else {
        fill = "url(#hatch)";
        stroke = "var(--line)";
        text = "var(--ink-muted)";
      }
    } else if (mode === "rent") {
      if (u.status === "vacant") {
        fill = `color-mix(in srgb, #12B76A ${isHover ? 30 : 16}%, var(--surface))`;
        stroke = "#12B76A";
        text = "var(--ok-ink)";
      } else if (u.status === "reserved") {
        fill = `color-mix(in srgb, #F59E0B 14%, var(--surface))`;
        stroke = "#F59E0B";
        text = "var(--warn-ink)";
      } else {
        fill = "var(--bg-soft)";
        stroke = "var(--line)";
        text = "var(--ink-muted)";
      }
    } else {
      if (u.status === "vacant") {
        fill = `color-mix(in srgb, #12B76A 16%, var(--surface))`;
        stroke = "#12B76A";
      } else if (u.status === "reserved") {
        fill = `color-mix(in srgb, #F59E0B 16%, var(--surface))`;
        stroke = "#F59E0B";
      } else if (u.shopId && alerts?.has(u.shopId)) {
        fill = `color-mix(in srgb, #D92D20 14%, var(--surface))`;
        stroke = "#D92D20";
      } else {
        fill = `color-mix(in srgb, #2E90FA ${isHover ? 18 : 8}%, var(--surface))`;
        stroke = "color-mix(in srgb, #2E90FA 45%, var(--line))";
      }
    }
    if (isSel) {
      fill = "var(--accent)";
      stroke = "var(--accent-deep)";
      text = "#fff";
      sub = "rgba(255,255,255,.8)";
    }
    return { fill, stroke, text, sub, opacity: dim && !isSel ? 0.28 : 1, shop };
  };

  const label = (u: Unit, shop?: Shop) => {
    if (mode === "rent") return u.status === "vacant" ? "AVAILABLE" : u.status === "reserved" ? "RESERVED" : shop?.name ?? "";
    if (!shop) return u.status === "reserved" ? "Coming soon" : "To let";
    return shop.name;
  };

  return (
    <div ref={scroller} className={cn("relative w-full overflow-x-auto overflow-y-hidden no-scrollbar", className)} data-lenis-prevent>
      <div className="relative min-w-[760px]" style={{ aspectRatio: `${PLAN.w} / ${PLAN.h}` }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={floor}
            className="absolute inset-0"
            initial={{ opacity: 0, y: 60, rotateX: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            exit={{ opacity: 0, y: -60, rotateX: -20, scale: 0.94 }}
            transition={{ duration: 0.7, ease: EASE }}
            style={{ transformPerspective: 1400, transformOrigin: "50% 60%" }}
          >
            <svg viewBox={`0 0 ${PLAN.w} ${PLAN.h}`} className="h-full w-full select-none" role="img" aria-label={`Level ${floor} floor plan`}>
              <defs>
                <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="10" height="10" fill="var(--bg-soft)" />
                  <line x1="0" y1="0" x2="0" y2="10" stroke="var(--line)" strokeWidth="4" />
                </pattern>
                <radialGradient id="atrium" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="color-mix(in srgb, var(--accent) 10%, var(--surface))" />
                  <stop offset="100%" stopColor="var(--bg-soft)" />
                </radialGradient>
                <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
                  <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#000" floodOpacity="0.12" />
                </filter>
              </defs>

              {/* building slab */}
              <rect x="20" y="20" width={PLAN.w - 40} height={PLAN.h - 40} rx="22" fill="var(--surface)" stroke="var(--line)" strokeWidth="2" filter="url(#shadow)" />
              {/* corridor loop */}
              <rect x={RING.x0 - 40} y={RING.y0 - 40} width={RING.x1 - RING.x0 + 80} height={RING.y1 - RING.y0 + 80} rx="18" fill="none" stroke="var(--bg-soft)" strokeWidth="2" />
              <rect x={RING.x0} y={RING.y0} width={RING.x1 - RING.x0} height={RING.y1 - RING.y0} rx="4" fill="none" stroke="var(--line)" strokeWidth="1.5" strokeDasharray="2 8" strokeLinecap="round" />

              {/* atrium */}
              <ellipse cx={ATRIUM.cx} cy={ATRIUM.cy} rx={ATRIUM.rx} ry={ATRIUM.ry} fill="url(#atrium)" stroke="var(--line)" strokeWidth="2" />
              <ellipse cx={ATRIUM.cx} cy={ATRIUM.cy} rx={ATRIUM.rx - 18} ry={ATRIUM.ry - 14} fill="none" stroke="var(--line)" strokeDasharray="4 6" />
              {/* escalators */}
              <g opacity="0.9">
                <rect x={ATRIUM.cx - 70} y={ATRIUM.cy - 12} width="60" height="24" rx="3" fill="var(--surface)" stroke="var(--ink-muted)" strokeWidth="1.2" transform={`rotate(-18 ${ATRIUM.cx - 40} ${ATRIUM.cy})`} />
                <rect x={ATRIUM.cx + 10} y={ATRIUM.cy - 12} width="60" height="24" rx="3" fill="var(--surface)" stroke="var(--ink-muted)" strokeWidth="1.2" transform={`rotate(18 ${ATRIUM.cx + 40} ${ATRIUM.cy})`} />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <g key={i}>
                    <line x1={ATRIUM.cx - 66 + i * 10} y1={ATRIUM.cy - 10} x2={ATRIUM.cx - 66 + i * 10} y2={ATRIUM.cy + 10} stroke="var(--line)" transform={`rotate(-18 ${ATRIUM.cx - 40} ${ATRIUM.cy})`} />
                    <line x1={ATRIUM.cx + 14 + i * 10} y1={ATRIUM.cy - 10} x2={ATRIUM.cx + 14 + i * 10} y2={ATRIUM.cy + 10} stroke="var(--line)" transform={`rotate(18 ${ATRIUM.cx + 40} ${ATRIUM.cy})`} />
                  </g>
                ))}
              </g>
              <text x={ATRIUM.cx} y={ATRIUM.cy - 46} textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="3" fill="var(--ink-muted)">
                ATRIUM
              </text>
              <text x={ATRIUM.cx} y={ATRIUM.cy + 54} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
                {floor > 1 ? `▼ L${floor - 1}` : ""}
                {floor > 1 && floor < 5 ? "   ·   " : ""}
                {floor < 5 ? `▲ L${floor + 1}` : ""}
              </text>

              {/* units */}
              {floorUnits.map((u) => {
                const s = style(u);
                const name = label(u, s.shop);
                const maxChars = Math.floor((u.w - 14) / 6.6);
                const words = name.split(" ");
                // two-line wrap
                let l1 = "",
                  l2 = "";
                for (const w of words) {
                  if ((l1 + " " + w).trim().length <= maxChars && !l2) l1 = (l1 + " " + w).trim();
                  else l2 = (l2 + " " + w).trim();
                }
                if (l2.length > maxChars) l2 = l2.slice(0, maxChars - 1) + "…";
                if (l1.length > maxChars) l1 = l1.slice(0, maxChars - 1) + "…";
                const clickable = !!onSelect;
                return (
                  <motion.g
                    key={u.id}
                    style={{ opacity: s.opacity, cursor: clickable ? "pointer" : "default" }}
                    animate={{ opacity: s.opacity }}
                    transition={{ duration: 0.35 }}
                    onMouseEnter={() => setHover(u.id)}
                    onMouseLeave={() => setHover((h) => (h === u.id ? null : h))}
                    onClick={() => onSelect?.(u.id === selectedId ? null : u.id)}
                    role={clickable ? "button" : undefined}
                    aria-label={`${u.code} ${name}`}
                  >
                    <rect x={u.x + 3} y={u.y + 3} width={u.w - 6} height={u.h - 6} rx="6" fill={s.fill} stroke={s.stroke} strokeWidth={u.id === selectedId ? 2.5 : 1.3} style={{ transition: "fill .3s, stroke .3s" }} />
                    {/* shop-front (door) marker */}
                    <circle cx={Math.min(u.x + u.w - 8, Math.max(u.x + 8, u.door[0]))} cy={Math.min(u.y + u.h - 6, Math.max(u.y + 6, u.door[1]))} r="2.6" fill={s.stroke} />
                    <text x={u.x + u.w / 2} y={u.y + u.h / 2 - (l2 ? 8 : 2)} textAnchor="middle" fontSize="11" fontWeight="600" fill={s.text} style={{ pointerEvents: "none" }}>
                      {l1}
                    </text>
                    {l2 && (
                      <text x={u.x + u.w / 2} y={u.y + u.h / 2 + 6} textAnchor="middle" fontSize="11" fontWeight="600" fill={s.text} style={{ pointerEvents: "none" }}>
                        {l2}
                      </text>
                    )}
                    <text x={u.x + u.w / 2} y={u.y + u.h / 2 + (l2 ? 22 : 14)} textAnchor="middle" fontSize="9.5" fill={s.sub} style={{ pointerEvents: "none" }}>
                      {mode === "rent" && u.status === "vacant" ? `${u.area} sq ft` : u.code.slice(3)}
                    </text>
                  </motion.g>
                );
              })}

              {/* route */}
              {route && (
                <g key={selected!.id}>
                  <motion.path d={route.d} fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.25" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: EASE }} />
                  <motion.path d={route.d} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="8 8" className="route-flow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} />
                </g>
              )}

              {/* you are here */}
              {mode === "directory" && (
                <g>
                  <motion.circle cx={YOU_ARE_HERE[0]} cy={YOU_ARE_HERE[1]} r="9" fill="var(--accent)" initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 2.8, opacity: 0 }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }} style={{ transformOrigin: `${YOU_ARE_HERE[0]}px ${YOU_ARE_HERE[1]}px` }} />
                  <circle cx={YOU_ARE_HERE[0]} cy={YOU_ARE_HERE[1]} r="8" fill="var(--accent)" stroke="#fff" strokeWidth="3" />
                  <text x={YOU_ARE_HERE[0]} y={YOU_ARE_HERE[1] + 26} textAnchor="middle" fontSize="10.5" fontWeight="700" letterSpacing="1.5" fill="var(--accent-text)">
                    YOU ARE HERE
                  </text>
                </g>
              )}

              {floor === 1 && (
                <g>
                  <rect x={PLAN.w / 2 - 70} y={PLAN.h - 24} width="140" height="8" rx="2" fill="var(--accent)" />
                  <text x={PLAN.w / 2} y={PLAN.h - 30} textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="2" fill="var(--accent-text)">
                    MAIN ENTRANCE · PANTHAPATH
                  </text>
                </g>
              )}
            </svg>

            {/* amenity icons (HTML overlay so they stay crisp) */}
            {amenities(floor).map((a, i) => {
              const I = AMENITY_ICON[a.kind];
              return (
                <div key={i} className="group/am absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pct(a.x, PLAN.w), top: pct(a.y, PLAN.h) }}>
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-line bg-surface text-ink-body shadow-sm">
                    <I size={14} weight="bold" />
                  </span>
                  <span className="pointer-events-none absolute left-1/2 top-full z-10 mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 text-[11px] text-bg opacity-0 transition group-hover/am:opacity-100">
                    {a.label}
                  </span>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* hover tooltip */}
        <AnimatePresence>
          {hovered && hovered.id !== selectedId && (
            <motion.div
              key={hovered.id}
              className="pointer-events-none absolute z-20 w-max max-w-[240px] -translate-x-1/2 rounded-[8px] bg-ink px-3 py-2 text-bg shadow-xl"
              style={{ left: pct(hovered.x + hovered.w / 2, PLAN.w), top: `calc(${pct(hovered.y, PLAN.h)} - 8px)`, translateY: "-100%" }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <Tip u={hovered} shop={hovered.shopId ? shops.get(hovered.shopId) : undefined} mode={mode} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {route && (
        <div className="pointer-events-none absolute bottom-3 start-3 rounded-full bg-ink/90 px-3 py-1.5 text-[12px] font-medium text-bg backdrop-blur">
          ≈ {route.meters} m walk · {route.minutes} min from the information desk
        </div>
      )}
    </div>
  );
}

function Tip({ u, shop, mode }: { u: Unit; shop?: Shop; mode: MapMode }) {
  if (mode === "rent" || !shop) {
    return (
      <div className="text-[12px]">
        <p className="font-semibold">
          {u.code} · {u.status === "vacant" ? "Available" : u.status === "reserved" ? "Reserved" : shop?.name}
        </p>
        <p className="opacity-75">
          {u.area} sq ft · {money(u.rent)}/month
        </p>
      </div>
    );
  }
  return (
    <div className="text-[12px]">
      <p className="font-semibold">{shop.name}</p>
      <p className="opacity-75">
        {CAT[shop.category].label} · {u.code}
      </p>
    </div>
  );
}

/** Tiny locator thumbnail: the floor outline with one unit lit up. */
export function MiniLocator({ unit, all, className }: { unit: Unit; all: Unit[]; className?: string }) {
  const floorUnits = all.filter((u) => u.floor === unit.floor);
  return (
    <svg viewBox={`0 0 ${PLAN.w} ${PLAN.h}`} className={cn("h-full w-full", className)} aria-hidden>
      <rect x="20" y="20" width={PLAN.w - 40} height={PLAN.h - 40} rx="22" fill="var(--bg-soft)" />
      <ellipse cx={ATRIUM.cx} cy={ATRIUM.cy} rx={ATRIUM.rx} ry={ATRIUM.ry} fill="var(--surface)" />
      {floorUnits.map((u) => (
        <rect key={u.id} x={u.x + 5} y={u.y + 5} width={u.w - 10} height={u.h - 10} rx="6" fill={u.id === unit.id ? "var(--accent)" : "var(--surface)"} stroke={u.id === unit.id ? "var(--accent)" : "var(--line)"} strokeWidth="3" />
      ))}
      <circle cx={unit.x + unit.w / 2} cy={unit.y + unit.h / 2} r="40" fill="none" stroke="var(--accent)" strokeWidth="5" opacity="0.5" />
    </svg>
  );
}

import { CAT } from "@/lib/catalog";
import { ATRIUM, PLAN, YOU_ARE_HERE, floorSlots, routeTo } from "@/lib/floorplan";
import { cn } from "@/lib/utils";

const LEVEL = 2;
const SLOTS = floorSlots(LEVEL);
const TINTS = [CAT.jewellery.color, CAT.watches.color, CAT.eyewear.color, CAT.beauty.color];
const GOAL = SLOTS.find((s) => s.block === "B" && s.n === 1)!;
const ROUTE = routeTo(GOAL.door, GOAL);

/** Still picture of a floor with one walking route. Decorative: the live map is at /directory. */
export function FloorPreview({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${PLAN.w} ${PLAN.h}`} role="img" aria-label="Preview of a floor map with a walking route to a shop" className={cn("block w-full", className)}>
      <rect x="20" y="20" width={PLAN.w - 40} height={PLAN.h - 40} rx="8" fill="var(--surface)" stroke="var(--line)" strokeWidth="2" />
      <ellipse cx={ATRIUM.cx} cy={ATRIUM.cy} rx={ATRIUM.rx - 30} ry={ATRIUM.ry - 20} fill="var(--bg-soft)" stroke="var(--line)" strokeWidth="2" />
      {SLOTS.map((s, i) => {
        const goal = s === GOAL;
        const c = TINTS[i % TINTS.length];
        return <rect key={`${s.block}${s.n}`} x={s.x + 4} y={s.y + 4} width={s.w - 8} height={s.h - 8} rx="4" fill={goal ? "var(--accent)" : `color-mix(in srgb, ${c} 14%, var(--surface))`} stroke={goal ? "var(--accent-deep)" : `color-mix(in srgb, ${c} 45%, var(--line))`} strokeWidth="2" />;
      })}
      <path d={ROUTE.d} fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinejoin="round" />
      <rect x={YOU_ARE_HERE[0] - 12} y={YOU_ARE_HERE[1] - 12} width="24" height="24" fill="var(--accent)" stroke="var(--surface)" strokeWidth="5" />
    </svg>
  );
}

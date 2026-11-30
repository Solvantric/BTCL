import type { Block, FloorId } from "./types";

/**
 * Floor plan geometry (SVG units, 1200 × 720).
 * Every level shares the same footprint: a ring of shops on the outside,
 * two shop islands, a central atrium with escalators, and a corridor loop
 * (the walking route) between them.
 */
export const PLAN = { w: 1200, h: 720 };

/** Corridor loop that customers walk — used for routing. */
export const RING = { x0: 200, y0: 195, x1: 1000, y1: 525 };
export const ATRIUM = { cx: 600, cy: 360, rx: 140, ry: 100 };
export const YOU_ARE_HERE: [number, number] = [600, 525];

export interface Slot {
  block: Block;
  n: number;
  x: number;
  y: number;
  w: number;
  h: number;
  door: [number, number];
  frontage: "atrium" | "corridor" | "corner";
}

const X0 = 40,
  X1 = 1160,
  Y0 = 40,
  Y1 = 680,
  D = 110;

function baseSlots(): Slot[] {
  const s: Slot[] = [];
  const uw = (X1 - X0) / 10;
  // A — top row, left → right
  for (let i = 0; i < 10; i++) {
    const x = X0 + i * uw;
    s.push({ block: "A", n: i + 1, x, y: Y0, w: uw, h: D, door: [x + uw / 2, RING.y0], frontage: i === 0 || i === 9 ? "corner" : "corridor" });
  }
  // B — right column, top → bottom
  for (let i = 0; i < 3; i++) {
    const y = Y0 + D + i * 140;
    s.push({ block: "B", n: i + 1, x: X1 - D, y, w: D, h: 140, door: [RING.x1, y + 70], frontage: "corridor" });
  }
  // C — bottom row, right → left
  for (let i = 0; i < 10; i++) {
    const x = X1 - (i + 1) * uw;
    s.push({ block: "C", n: i + 1, x, y: Y1 - D, w: uw, h: D, door: [x + uw / 2, RING.y1], frontage: i === 0 || i === 9 ? "corner" : "corridor" });
  }
  // D — left column, bottom → top
  for (let i = 0; i < 3; i++) {
    const y = Y1 - D - (i + 1) * 140;
    s.push({ block: "D", n: i + 1, x: X0, y, w: D, h: 140, door: [RING.x0, y + 70], frontage: "corridor" });
  }
  // E — left island (2 × 2), F — right island (2 × 2): they face the atrium
  const islands: [Block, number][] = [
    ["E", 250],
    ["F", 770],
  ];
  for (const [block, ix] of islands) {
    let n = 1;
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) {
        const x = ix + c * 90,
          y = 240 + r * 120;
        s.push({ block, n: n++, x, y, w: 90, h: 120, door: [x + 45, r === 0 ? RING.y0 : RING.y1], frontage: "atrium" });
      }
  }
  return s;
}

/** Large tenants on level 5 take several slots (cineplex, fun zone, food court stalls stay small). */
const MERGES: Partial<Record<FloorId, { block: Block; from: number; to: number }[]>> = {
  5: [
    { block: "A", from: 6, to: 9 },
    { block: "B", from: 1, to: 3 },
  ],
};

export function floorSlots(floor: FloorId): Slot[] {
  let slots = baseSlots();
  for (const m of MERGES[floor] ?? []) {
    const group = slots.filter((s) => s.block === m.block && s.n >= m.from && s.n <= m.to);
    if (!group.length) continue;
    const x = Math.min(...group.map((g) => g.x)),
      y = Math.min(...group.map((g) => g.y));
    const x2 = Math.max(...group.map((g) => g.x + g.w)),
      y2 = Math.max(...group.map((g) => g.y + g.h));
    const merged: Slot = {
      block: m.block,
      n: m.from,
      x,
      y,
      w: x2 - x,
      h: y2 - y,
      door: m.block === "A" ? [(x + x2) / 2, RING.y0] : m.block === "B" ? [RING.x1, (y + y2) / 2] : group[0].door,
      frontage: "corner",
    };
    slots = slots.filter((s) => !group.includes(s));
    slots.push(merged);
  }
  return slots;
}

export const unitCode = (floor: FloorId, block: Block, n: number) => `L${floor}-${block}${String(n).padStart(2, "0")}`;

/* ─── Amenities drawn on every floor ─────────────────────────────────────── */
export type AmenityKind = "lift" | "wc" | "atm" | "info" | "prayer" | "baby" | "escalator";
export interface Amenity {
  kind: AmenityKind;
  x: number;
  y: number;
  label: string;
}
export function amenities(floor: FloorId): Amenity[] {
  const list: Amenity[] = [
    { kind: "lift", x: 520, y: RING.y0, label: "Lifts" },
    { kind: "lift", x: 680, y: RING.y0, label: "Lifts" },
    { kind: "wc", x: RING.x0, y: RING.y0, label: "Washrooms" },
    { kind: "wc", x: RING.x1, y: RING.y1, label: "Washrooms" },
    { kind: "prayer", x: RING.x0, y: RING.y1, label: floor % 2 ? "Prayer room (men)" : "Prayer room (women)" },
    { kind: "info", x: YOU_ARE_HERE[0] - 70, y: RING.y1, label: "Information desk" },
  ];
  if (floor === 1 || floor === 4) list.push({ kind: "atm", x: RING.x1, y: RING.y0, label: "ATM booths" });
  if (floor === 3 || floor === 5) list.push({ kind: "baby", x: RING.x1, y: RING.y0, label: "Baby care room" });
  return list;
}

/* ─── Routing along the corridor loop ────────────────────────────────────── */
const W = RING.x1 - RING.x0,
  H = RING.y1 - RING.y0,
  PERIM = 2 * (W + H);

/** Position on the loop (0 … PERIM), clockwise from the top-left corner. */
function loopPos([x, y]: [number, number]) {
  const cx = Math.min(RING.x1, Math.max(RING.x0, x)),
    cy = Math.min(RING.y1, Math.max(RING.y0, y));
  if (cy === RING.y0) return cx - RING.x0;
  if (cx === RING.x1) return W + (cy - RING.y0);
  if (cy === RING.y1) return W + H + (RING.x1 - cx);
  return 2 * W + H + (RING.y1 - cy);
}
function loopPoint(p: number): [number, number] {
  p = ((p % PERIM) + PERIM) % PERIM;
  if (p <= W) return [RING.x0 + p, RING.y0];
  if (p <= W + H) return [RING.x1, RING.y0 + (p - W)];
  if (p <= 2 * W + H) return [RING.x1 - (p - W - H), RING.y1];
  return [RING.x0, RING.y1 - (p - 2 * W - H)];
}
const CORNERS = [0, W, W + H, 2 * W + H];

/** Walking route from "You are here" to a shop door, hugging the corridor loop. */
export function routeTo(door: [number, number], unit: { x: number; y: number; w: number; h: number }) {
  const a = loopPos(YOU_ARE_HERE),
    b = loopPos(door);
  let cw = b - a;
  if (cw < 0) cw += PERIM;
  const ccw = PERIM - cw;
  const dir = cw <= ccw ? 1 : -1;
  const len = Math.min(cw, ccw);
  const pts: [number, number][] = [YOU_ARE_HERE];
  // corners passed on the way
  const passed = CORNERS.map((c) => {
    let d = dir === 1 ? c - a : a - c;
    if (d < 0) d += PERIM;
    return { c, d };
  })
    .filter((x) => x.d > 0 && x.d < len)
    .sort((p, q) => p.d - q.d);
  for (const { c } of passed) pts.push(loopPoint(c));
  pts.push(door);
  // step into the shop front
  const inside: [number, number] = [
    Math.min(unit.x + unit.w - 12, Math.max(unit.x + 12, door[0])),
    Math.min(unit.y + unit.h - 12, Math.max(unit.y + 12, door[1])),
  ];
  pts.push(inside);
  const meters = Math.round((len + Math.hypot(inside[0] - door[0], inside[1] - door[1])) / 6);
  return { d: "M " + pts.map((p) => p.join(" ")).join(" L "), meters, minutes: Math.max(1, Math.round(meters / 60)) };
}

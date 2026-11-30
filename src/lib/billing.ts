import type { Bill, BillType, Order, OrderStatus, Shop, Unit } from "./types";
import { DEFAULT_RATES } from "./catalog";
import { addMonths, fmtDate, todayYmd } from "./utils";

/* ─── Bill state (colour meaning: red = problem, green = good, amber = pending, blue = info) */
export type BillState = "draft" | "due" | "overdue" | "submitted" | "paid";
export function billState(b: Bill, today = todayYmd()): BillState {
  if (b.status === "paid") return "paid";
  if (b.status === "submitted") return "submitted";
  if (b.status === "draft") return "draft";
  return b.dueDate < today ? "overdue" : "due";
}
export const BILL_STATE_META: Record<BillState, { label: string; pill: string; dot: string }> = {
  draft: { label: "Draft", pill: "pill-mute", dot: "#98A2B3" },
  due: { label: "Due", pill: "pill-info", dot: "#2E90FA" },
  overdue: { label: "Overdue", pill: "pill-bad", dot: "#D92D20" },
  submitted: { label: "Payment to verify", pill: "pill-warn", dot: "#F59E0B" },
  paid: { label: "Paid", pill: "pill-ok", dot: "#12B76A" },
};
export const billLabel = (b: Bill, today?: string) => {
  const s = billState(b, today);
  if (s === "due") return `Due ${fmtDate(b.dueDate).replace(/ \d{4}$/, "")}`;
  return BILL_STATE_META[s].label;
};

export function shopBalance(bills: Bill[], shopId: string, today = todayYmd()) {
  let due = 0,
    overdue = 0,
    submitted = 0,
    paid = 0;
  for (const b of bills) {
    if (b.shopId !== shopId) continue;
    const s = billState(b, today);
    if (s === "due") due += b.amount;
    else if (s === "overdue") overdue += b.amount;
    else if (s === "submitted") submitted += b.amount;
    else if (s === "paid") paid += b.amount;
  }
  return { due, overdue, submitted, paid, outstanding: due + overdue };
}

/* ─── Monthly bill generation ────────────────────────────────────────────── */
export interface GenerateOptions {
  period: string;
  dueDate: string;
  types: BillType[];
  serviceRate: number;
  electricityRate: number;
  water: number;
  generator: number;
  marketing: number;
  send: boolean;
  floors: number[];
}
export const defaultGenerate = (period: string): GenerateOptions => ({
  period,
  dueDate: `${addMonths(period, 1)}-10`,
  types: ["rent", "service", "electricity", "water", "generator"],
  serviceRate: DEFAULT_RATES.serviceRate,
  electricityRate: DEFAULT_RATES.electricityPerUnit,
  water: DEFAULT_RATES.water,
  generator: DEFAULT_RATES.generator,
  marketing: DEFAULT_RATES.marketing,
  send: true,
  floors: [1, 2, 3, 4, 5],
});

/** Plan the bills for a period, skipping charges that already exist. */
export function planBills(o: GenerateOptions, shops: Shop[], units: Unit[], existing: Bill[]) {
  const have = new Set(existing.filter((b) => b.period === o.period).map((b) => `${b.shopId}|${b.type}`));
  const unitMap = new Map(units.map((u) => [u.id, u]));
  const out: Omit<Bill, "id" | "createdAt">[] = [];
  let seq = existing.length + 2000;
  for (const s of shops) {
    if (!o.floors.includes(s.floor)) continue;
    const u = unitMap.get(s.unitId);
    if (!u) continue;
    for (const t of o.types) {
      if (have.has(`${s.id}|${t}`)) continue;
      if (t === "generator" && s.floor < 4) continue; // only tech floor & food court share generators
      let amount = 0;
      let meter: Bill["meter"];
      if (t === "rent") amount = u.rent;
      else if (t === "service") amount = Math.round(u.area * o.serviceRate);
      else if (t === "electricity") {
        // simulated meter reading
        const units = Math.round(u.area * (s.floor === 4 ? 2.4 : s.floor === 5 ? 3.2 : 1.6) * (0.9 + ((seq * 7919) % 100) / 500));
        meter = { units, rate: o.electricityRate };
        amount = units * o.electricityRate;
      } else if (t === "water") amount = s.category === "food" ? o.water * 2.3 : o.water;
      else if (t === "generator") amount = o.generator;
      else if (t === "marketing") amount = o.marketing;
      else continue;
      out.push({
        code: `INV-${o.period.replace("-", "")}-${seq++}`,
        shopId: s.id,
        type: t,
        period: o.period,
        amount: Math.round(amount),
        meter,
        dueDate: o.dueDate,
        status: o.send ? "sent" : "draft",
        sentAt: o.send ? new Date().toISOString() : undefined,
      });
    }
  }
  return out;
}

/* ─── Orders ─────────────────────────────────────────────────────────────── */
export const ORDER_META: Record<OrderStatus, { label: string; pill: string; next?: OrderStatus; action?: string }> = {
  new: { label: "New", pill: "pill-warn", next: "confirmed", action: "Confirm order" },
  confirmed: { label: "Confirmed", pill: "pill-info", next: "ready", action: "Mark ready" },
  ready: { label: "Ready", pill: "pill-info", next: "completed", action: "Mark completed" },
  completed: { label: "Completed", pill: "pill-ok" },
  cancelled: { label: "Cancelled", pill: "pill-mute" },
};

export function salesByDay(orders: Order[], days = 14) {
  const out: { day: string; label: string; sales: number; orders: number }[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, label: `${d.getDate()}/${d.getMonth() + 1}`, sales: 0, orders: 0 });
  }
  const idx = new Map(out.map((o, i) => [o.day, i]));
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    const i = idx.get(new Date(o.createdAt).toISOString().slice(0, 10));
    if (i == null) continue;
    out[i].sales += o.total;
    out[i].orders++;
  }
  return out;
}

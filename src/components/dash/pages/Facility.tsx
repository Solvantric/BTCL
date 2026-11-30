"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, Lightning, PaperPlaneTilt, Plus, Receipt, Trash, Warning, HourglassMedium, FileText, Eye } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Bill, BillType, FloorId } from "@/lib/types";
import { db, useShopMap } from "@/lib/db";
import { BILL_STATE_META, billState, defaultGenerate, planBills, type BillState, type GenerateOptions } from "@/lib/billing";
import { BILL_LABEL, BILL_TYPES, FLOORS } from "@/lib/catalog";
import { addMonths, cn, fmtDate, fmtPeriod, money, moneyShort } from "@/lib/utils";
import { Btn, Card, PageHeader, SearchInput, Select, Stat, Table, Tabs, Td, Th } from "../kit";
import { RoleGate } from "../Shell";
import { BillPill, BillTimeline, Invoice, billTitle } from "../billing-ui";
import { Drawer, Modal, ShopLogo } from "../../ui";

export function FacilityPage() {
  return (
    <RoleGate role="admin">
      <Facility />
    </RoleGate>
  );
}

function Facility() {
  const sp = useSearchParams();
  const bills = db.bills.use();
  const shops = db.shops.use();
  const shopMap = useShopMap();
  const periods = useMemo(() => [...new Set(bills.map((b) => b.period))].sort().reverse(), [bills]);
  const [period, setPeriod] = useState<string>("all");
  const [status, setStatus] = useState<BillState | "all">((sp.get("status") as BillState) ?? "all");
  const [type, setType] = useState<BillType | "all">("all");
  const [floor, setFloor] = useState<string>("all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [gen, setGen] = useState(sp.get("generate") === "1");
  const [newCharge, setNewCharge] = useState(false);
  const [open, setOpen] = useState<Bill | null>(null);
  const [limit, setLimit] = useState(60);

  useEffect(() => setLimit(60), [period, status, type, floor, q]);

  const base = useMemo(
    () =>
      bills.filter((b) => {
        const s = shopMap.get(b.shopId);
        if (period !== "all" && b.period !== period) return false;
        if (type !== "all" && b.type !== type) return false;
        if (floor !== "all" && String(s?.floor) !== floor) return false;
        if (q && !(`${s?.name} ${b.code} ${s?.unitId}`.toLowerCase().includes(q.toLowerCase()))) return false;
        return true;
      }),
    [bills, shopMap, period, type, floor, q]
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: base.length };
    for (const b of base) c[billState(b)] = (c[billState(b)] ?? 0) + 1;
    return c;
  }, [base]);
  const list = useMemo(() => base.filter((b) => status === "all" || billState(b) === status).sort((a, b) => b.period.localeCompare(a.period) || (shopMap.get(a.shopId)?.name ?? "").localeCompare(shopMap.get(b.shopId)?.name ?? "") || a.type.localeCompare(b.type)), [base, status, shopMap]);

  const sum = (st: BillState[]) => base.filter((b) => st.includes(billState(b))).reduce((s, b) => s + b.amount, 0);
  const selected = list.filter((b) => sel.has(b.id));
  const allOn = list.length > 0 && list.slice(0, limit).every((b) => sel.has(b.id));

  const act = {
    send: (ids: string[]) => {
      db.bills.updateMany(ids, (b) => (b.status === "draft" ? { status: "sent", sentAt: new Date().toISOString() } : {}));
      toast.success(`${ids.length} bill${ids.length > 1 ? "s" : ""} sent to shops`, { description: "Shops see them in their dashboard right away." });
    },
    confirm: (ids: string[]) => {
      db.bills.updateMany(ids, (b) => (b.status !== "paid" ? { status: "paid", paidAt: new Date().toISOString(), submittedAt: b.submittedAt ?? new Date().toISOString(), payment: b.payment ?? { method: "Cash at office", ref: "—" } } : {}));
      toast.success(`${ids.length} payment${ids.length > 1 ? "s" : ""} marked as paid`);
    },
    remove: (ids: string[]) => {
      ids.forEach((id) => db.bills.remove(id));
      toast(`${ids.length} bill${ids.length > 1 ? "s" : ""} deleted`);
    },
  };

  return (
    <>
      <PageHeader
        title="Facility & billing"
        sub="Rent, service charge, electricity, water and other fees for every tenant. Bills you send appear instantly in each shop's dashboard."
        actions={
          <>
            <Btn onClick={() => setNewCharge(true)}>
              <Plus size={16} /> One-off charge
            </Btn>
            <Btn variant="primary" onClick={() => setGen(true)}>
              <Lightning size={16} weight="fill" /> Generate monthly bills
            </Btn>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Collected" value={moneyShort(sum(["paid"]))} sub={`${counts.paid ?? 0} bills paid`} icon={<CheckCircle size={18} />} tone="ok" onClick={() => setStatus("paid")} />
        <Stat label="Payments to verify" value={moneyShort(sum(["submitted"]))} sub={`${counts.submitted ?? 0} submitted by shops`} icon={<HourglassMedium size={18} />} tone="warn" delay={0.05} onClick={() => setStatus("submitted")} />
        <Stat label="Due (not late yet)" value={moneyShort(sum(["due"]))} sub={`${counts.due ?? 0} bills sent`} icon={<Receipt size={18} />} tone="info" delay={0.1} onClick={() => setStatus("due")} />
        <Stat label="Overdue" value={moneyShort(sum(["overdue"]))} sub={`${counts.overdue ?? 0} bills past due date`} icon={<Warning size={18} />} tone="bad" delay={0.15} onClick={() => setStatus("overdue")} />
      </div>

      <Card className="mt-6" pad={false}>
        <div className="px-4 pt-2">
          <Tabs
            value={status}
            onChange={(v) => {
              setStatus(v);
              setSel(new Set());
            }}
            items={[
              { key: "all", label: "All bills", count: counts.all },
              { key: "submitted", label: "To verify", count: counts.submitted ?? 0, tone: "warn" },
              { key: "overdue", label: "Overdue", count: counts.overdue ?? 0, tone: "bad" },
              { key: "due", label: "Due", count: counts.due ?? 0, tone: "info" },
              { key: "paid", label: "Paid", count: counts.paid ?? 0, tone: "ok" },
              { key: "draft", label: "Drafts", count: counts.draft ?? 0 },
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Search shop, unit or invoice" className="w-full sm:w-64" />
          <Select value={period} onChange={setPeriod}>
            <option value="all">All months</option>
            {periods.map((p) => (
              <option key={p} value={p}>
                {fmtPeriod(p)}
              </option>
            ))}
          </Select>
          <Select value={type} onChange={(v) => setType(v as BillType | "all")}>
            <option value="all">All charges</option>
            {BILL_TYPES.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </Select>
          <Select value={floor} onChange={setFloor}>
            <option value="all">All levels</option>
            {FLOORS.map((f) => (
              <option key={f.id} value={String(f.id)}>
                Level {f.id}
              </option>
            ))}
          </Select>
          <span className="ms-auto text-[13px] text-ink-muted">
            {list.length} bills · <b className="tabular text-ink">{money(list.reduce((s, b) => s + b.amount, 0))}</b>
          </span>
        </div>

        <AnimatePresence>
          {sel.size > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-b border-line bg-bg-tint">
              <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
                <span className="me-2 text-[13px] font-semibold text-ink">
                  {sel.size} selected · {money(selected.reduce((s, b) => s + b.amount, 0))}
                </span>
                {selected.some((b) => b.status === "draft") && (
                  <Btn size="sm" variant="primary" onClick={() => { act.send(selected.filter((b) => b.status === "draft").map((b) => b.id)); setSel(new Set()); }}>
                    <PaperPlaneTilt size={14} /> Send to shops
                  </Btn>
                )}
                {selected.some((b) => b.status !== "paid" && b.status !== "draft") && (
                  <Btn size="sm" variant="ok" onClick={() => { act.confirm(selected.filter((b) => b.status !== "paid" && b.status !== "draft").map((b) => b.id)); setSel(new Set()); }}>
                    <CheckCircle size={14} /> Mark paid
                  </Btn>
                )}
                <Btn size="sm" variant="danger" onClick={() => { if (confirm(`Delete ${sel.size} bills?`)) { act.remove([...sel]); setSel(new Set()); } }}>
                  <Trash size={14} /> Delete
                </Btn>
                <button onClick={() => setSel(new Set())} className="ms-auto text-[12.5px] text-ink-muted hover:text-ink">
                  Clear selection
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Table>
          <thead className="border-b border-line bg-surface-2">
            <tr>
              <Th className="w-10">
                <input type="checkbox" checked={allOn} onChange={() => setSel(allOn ? new Set() : new Set(list.slice(0, limit).map((b) => b.id)))} className="h-4 w-4 accent-[var(--accent)]" aria-label="Select all" />
              </Th>
              <Th>Shop</Th>
              <Th>Charge</Th>
              <Th>Month</Th>
              <Th className="text-end">Amount</Th>
              <Th>Due date</Th>
              <Th>Status</Th>
              <Th className="text-end">Action</Th>
            </tr>
          </thead>
          <tbody>
            {list.slice(0, limit).map((b) => {
              const s = shopMap.get(b.shopId);
              const st = billState(b);
              return (
                <tr key={b.id} className={cn("cursor-pointer border-b border-line transition hover:bg-bg-soft", sel.has(b.id) && "bg-bg-tint/60")} onClick={() => setOpen(b)}>
                  <Td>
                    <input
                      type="checkbox"
                      checked={sel.has(b.id)}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => {
                        const n = new Set(sel);
                        if (n.has(b.id)) n.delete(b.id);
                        else n.add(b.id);
                        setSel(n);
                      }}
                      className="h-4 w-4 accent-[var(--accent)]"
                      aria-label="Select"
                    />
                  </Td>
                  <Td>
                    <span className="flex items-center gap-2.5">
                      {s && <ShopLogo shop={s} size={30} />}
                      <span className="min-w-0">
                        <span className="block max-w-[200px] truncate font-medium text-ink">{s?.name ?? "—"}</span>
                        <span className="text-[12px] text-ink-muted">{s?.unitId}</span>
                      </span>
                    </span>
                  </Td>
                  <Td>
                    <span className="text-ink">{billTitle(b)}</span>
                    {b.meter && <span className="block text-[11.5px] text-ink-muted">{b.meter.units} units</span>}
                  </Td>
                  <Td className="whitespace-nowrap text-ink-body">{fmtPeriod(b.period, false)}</Td>
                  <Td className="text-end font-semibold tabular text-ink">{money(b.amount)}</Td>
                  <Td className={cn("whitespace-nowrap", st === "overdue" ? "font-medium text-bad-ink" : "text-ink-body")}>{fmtDate(b.dueDate)}</Td>
                  <Td>
                    <BillPill b={b} />
                  </Td>
                  <Td className="text-end">
                    <span onClick={(e) => e.stopPropagation()}>
                      {b.status === "draft" && (
                        <Btn size="sm" variant="primary" onClick={() => act.send([b.id])}>
                          Send
                        </Btn>
                      )}
                      {b.status === "submitted" && (
                        <Btn size="sm" variant="ok" onClick={() => act.confirm([b.id])}>
                          Confirm
                        </Btn>
                      )}
                      {st === "overdue" && (
                        <Btn size="sm" variant="ghost" onClick={() => toast.success(`Reminder sent to ${s?.name}`)}>
                          Remind
                        </Btn>
                      )}
                      {(st === "due" || st === "paid") && (
                        <Btn size="sm" variant="ghost" onClick={() => setOpen(b)}>
                          <Eye size={14} /> View
                        </Btn>
                      )}
                    </span>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        {list.length === 0 && <p className="py-14 text-center text-[13.5px] text-ink-muted">No bills match these filters.</p>}
        {limit < list.length && (
          <div className="flex justify-center border-t border-line p-4">
            <Btn onClick={() => setLimit((l) => l + 100)}>Show more ({list.length - limit} left)</Btn>
          </div>
        )}
      </Card>

      <GenerateModal open={gen} onClose={() => setGen(false)} latest={periods[0]} />
      <ChargeModal open={newCharge} onClose={() => setNewCharge(false)} shops={shops} />
      <BillDrawer bill={open} onClose={() => setOpen(null)} onAct={act} />
    </>
  );
}

/* ─── Generate monthly bills ─────────────────────────────────────────────── */
function GenerateModal({ open, onClose, latest }: { open: boolean; onClose: () => void; latest?: string }) {
  const shops = db.shops.use();
  const units = db.units.use();
  const bills = db.bills.use();
  const [o, setO] = useState<GenerateOptions>(() => defaultGenerate(latest ? addMonths(latest, 1) : "2026-12"));
  useEffect(() => {
    if (open) setO(defaultGenerate(latest ? addMonths(latest, 1) : "2026-12"));
  }, [open, latest]);
  const plan = useMemo(() => planBills(o, shops, units, bills), [o, shops, units, bills]);
  const total = plan.reduce((s, b) => s + b.amount, 0);
  const byType = BILL_TYPES.map((t) => ({ ...t, n: plan.filter((b) => b.type === t.key).length, amt: plan.filter((b) => b.type === t.key).reduce((s, b) => s + b.amount, 0) })).filter((t) => t.n);
  const shopsN = new Set(plan.map((b) => b.shopId)).size;
  const toggleType = (t: BillType) => setO({ ...o, types: o.types.includes(t) ? o.types.filter((x) => x !== t) : [...o.types, t] });
  const periodOpts = [0, 1, 2].map((i) => addMonths(latest ?? "2026-11", i));

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Generate monthly bills"
      sub="Creates one bill per charge for every tenant. Charges that already exist for the month are skipped."
      footer={
        <>
          <span className="me-auto text-[13px] text-ink-muted">
            {plan.length} bills for {shopsN} shops · <b className="tabular text-ink">{money(total)}</b>
          </span>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn
            variant="primary"
            disabled={!plan.length}
            onClick={() => {
              db.bills.createMany(plan);
              toast.success(`${plan.length} bills ${o.send ? "sent to" : "drafted for"} ${shopsN} shops`, { description: `${fmtPeriod(o.period)} · ${money(total)}` });
              onClose();
            }}
          >
            {o.send ? <PaperPlaneTilt size={15} /> : <FileText size={15} />} {o.send ? "Create & send" : "Save as drafts"}
          </Btn>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Billing month</label>
              <select className="field" value={o.period} onChange={(e) => setO({ ...o, period: e.target.value, dueDate: `${addMonths(e.target.value, 1)}-10` })}>
                {periodOpts.map((p) => (
                  <option key={p} value={p}>
                    {fmtPeriod(p)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Due date</label>
              <input type="date" className="field" value={o.dueDate} onChange={(e) => setO({ ...o, dueDate: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Levels</label>
            <div className="flex flex-wrap gap-1.5">
              {FLOORS.map((f) => (
                <button key={f.id} type="button" data-on={o.floors.includes(f.id)} onClick={() => setO({ ...o, floors: o.floors.includes(f.id) ? o.floors.filter((x) => x !== f.id) : [...o.floors, f.id] })} className="chip !h-8 !text-[12.5px]">
                  L{f.id}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Charges</label>
            <div className="space-y-2">
              {BILL_TYPES.filter((t) => t.key !== "other").map((t) => (
                <div key={t.key} className={cn("flex items-center gap-3 rounded-[8px] border p-2.5 transition", o.types.includes(t.key) ? "border-accent/40 bg-bg-tint/50" : "border-line")}>
                  <input type="checkbox" checked={o.types.includes(t.key)} onChange={() => toggleType(t.key)} className="h-4 w-4 accent-[var(--accent)]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-medium text-ink">{t.label}</span>
                    <span className="block truncate text-[11.5px] text-ink-muted">{t.hint}</span>
                  </span>
                  {t.key === "service" && <RateInput v={o.serviceRate} onChange={(v) => setO({ ...o, serviceRate: v })} suffix="/ft²" />}
                  {t.key === "electricity" && <RateInput v={o.electricityRate} onChange={(v) => setO({ ...o, electricityRate: v })} suffix="/unit" />}
                  {t.key === "water" && <RateInput v={o.water} onChange={(v) => setO({ ...o, water: v })} />}
                  {t.key === "generator" && <RateInput v={o.generator} onChange={(v) => setO({ ...o, generator: v })} />}
                  {t.key === "marketing" && <RateInput v={o.marketing} onChange={(v) => setO({ ...o, marketing: v })} />}
                  {t.key === "rent" && <span className="text-[11.5px] text-ink-muted">per lease</span>}
                </div>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2.5 text-[13.5px] text-ink">
            <input type="checkbox" checked={o.send} onChange={(e) => setO({ ...o, send: e.target.checked })} className="h-4 w-4 accent-[var(--accent)]" />
            Send to shops immediately (otherwise saved as drafts)
          </label>
        </div>
        <div>
          <p className="label">Preview</p>
          <div className="rounded-[10px] border border-line">
            {byType.map((t) => (
              <div key={t.key} className="flex items-center justify-between border-b border-line px-4 py-2.5 text-[13.5px] last:border-0">
                <span className="text-ink">
                  {t.label} <span className="text-ink-muted">× {t.n}</span>
                </span>
                <span className="tabular text-ink">{money(t.amt)}</span>
              </div>
            ))}
            {byType.length === 0 && <p className="px-4 py-8 text-center text-[13px] text-ink-muted">Nothing new to bill — these charges already exist for {fmtPeriod(o.period)}.</p>}
          </div>
          <div className="mt-3 flex items-center justify-between rounded-[10px] bg-ink px-4 py-3 text-bg">
            <span className="text-[13px]">Total for {fmtPeriod(o.period)}</span>
            <span className="font-display text-[22px] font-semibold tabular">{money(total)}</span>
          </div>
          <p className="mt-3 text-[12px] text-ink-muted">Electricity uses this month&apos;s simulated meter readings. Generator backup applies to Levels 4–5 only.</p>
        </div>
      </div>
    </Modal>
  );
}
function RateInput({ v, onChange, suffix }: { v: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className="text-[12px] text-ink-muted">৳</span>
      <input type="number" value={v} onChange={(e) => onChange(Number(e.target.value))} className="field !h-8 !w-20 !px-2 !text-[13px] tabular" />
      {suffix && <span className="text-[11px] text-ink-muted">{suffix}</span>}
    </span>
  );
}

/* ─── One-off charge ─────────────────────────────────────────────────────── */
function ChargeModal({ open, onClose, shops }: { open: boolean; onClose: () => void; shops: { id: string; name: string; floor: FloorId; unitId: string }[] }) {
  const [target, setTarget] = useState<"one" | "floor" | "all">("one");
  const [shopId, setShopId] = useState("");
  const [floor, setFloor] = useState<FloorId>(1);
  const [type, setType] = useState<BillType>("other");
  const [title, setTitle] = useState("Signage fee");
  const [amount, setAmount] = useState(2000);
  const [due, setDue] = useState("2026-12-15");
  const [note, setNote] = useState("");
  const [shopQ, setShopQ] = useState("");
  const targets = target === "all" ? shops : target === "floor" ? shops.filter((s) => s.floor === floor) : shops.filter((s) => s.id === shopId);
  const save = () => {
    if (!targets.length) return toast.error("Choose a shop.");
    if (!amount) return toast.error("Enter an amount.");
    const now = new Date().toISOString();
    const period = due.slice(0, 7);
    db.bills.createMany(
      targets.map((s, i) => ({ code: `INV-${period.replace("-", "")}-X${Date.now().toString().slice(-4)}${i}`, shopId: s.id, type, title: type === "other" ? title : undefined, period: addMonths(period, -1), amount, dueDate: due, status: "sent", note: note || undefined, sentAt: now }))
    );
    toast.success(`Charge sent to ${targets.length} shop${targets.length > 1 ? "s" : ""}`, { description: `${type === "other" ? title : BILL_LABEL[type]} · ${money(amount)} each` });
    onClose();
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a one-off charge"
      sub="e.g. signage fee, repair, late fine, extra cleaning, event participation"
      footer={
        <>
          <span className="me-auto text-[13px] text-ink-muted">
            {targets.length} shop{targets.length === 1 ? "" : "s"} · {money(amount * targets.length)}
          </span>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" onClick={save}>
            <PaperPlaneTilt size={15} /> Send charge
          </Btn>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-1.5">
          {(
            [
              ["one", "One shop"],
              ["floor", "Whole level"],
              ["all", "All tenants"],
            ] as const
          ).map(([k, l]) => (
            <button key={k} data-on={target === k} onClick={() => setTarget(k)} className="chip !h-9">
              {l}
            </button>
          ))}
        </div>
        {target === "one" && (
          <div>
            <input className="field mb-2" placeholder="Search shop…" value={shopQ} onChange={(e) => setShopQ(e.target.value)} />
            <div className="max-h-40 overflow-y-auto rounded-[8px] border border-line">
              {shops
                .filter((s) => s.name.toLowerCase().includes(shopQ.toLowerCase()))
                .slice(0, 50)
                .map((s) => (
                  <button key={s.id} onClick={() => setShopId(s.id)} className={cn("flex w-full items-center justify-between px-3 py-2 text-start text-[13.5px] hover:bg-bg-soft", shopId === s.id && "bg-bg-tint font-semibold text-accent-text")}>
                    {s.name} <span className="text-[12px] text-ink-muted">{s.unitId}</span>
                  </button>
                ))}
            </div>
          </div>
        )}
        {target === "floor" && (
          <select className="field" value={floor} onChange={(e) => setFloor(Number(e.target.value) as FloorId)}>
            {FLOORS.map((f) => (
              <option key={f.id} value={f.id}>
                Level {f.id} · {f.theme} ({shops.filter((s) => s.floor === f.id).length} shops)
              </option>
            ))}
          </select>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Charge type</label>
            <select className="field" value={type} onChange={(e) => setType(e.target.value as BillType)}>
              {BILL_TYPES.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          {type === "other" && (
            <div>
              <label className="label">Title</label>
              <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
          )}
          <div>
            <label className="label">Amount (৳) per shop</label>
            <input type="number" className="field tabular" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
          </div>
          <div>
            <label className="label">Due date</label>
            <input type="date" className="field" value={due} onChange={(e) => setDue(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Note for the shop</label>
          <input className="field" placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}

/* ─── Bill drawer ────────────────────────────────────────────────────────── */
function BillDrawer({ bill, onClose, onAct }: { bill: Bill | null; onClose: () => void; onAct: { send: (ids: string[]) => void; confirm: (ids: string[]) => void; remove: (ids: string[]) => void } }) {
  const shopMap = useShopMap();
  const live = db.bills.use().find((b) => b.id === bill?.id) ?? bill;
  const shop = live ? shopMap.get(live.shopId) : undefined;
  const [edit, setEdit] = useState<number | null>(null);
  useEffect(() => setEdit(null), [bill]);
  return (
    <Drawer open={!!bill} onClose={onClose} width="max-w-xl" label="Bill details">
      {live && shop && (
        <>
          <div className="flex items-start justify-between border-b border-line px-6 py-5">
            <div>
              <p className="text-[12.5px] text-ink-muted">{live.code}</p>
              <p className="text-[18px] font-semibold text-ink">
                {billTitle(live)} · {fmtPeriod(live.period)}
              </p>
              <div className="mt-1.5">
                <BillPill b={live} />
              </div>
            </div>
            <button onClick={onClose} className="text-[13px] text-ink-muted hover:text-ink">
              Close
            </button>
          </div>
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            <div className="flex items-center gap-3 rounded-[10px] border border-line p-3">
              <ShopLogo shop={shop} size={40} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{shop.name}</p>
                <p className="text-[12.5px] text-ink-muted">
                  {shop.owner} · {shop.phone}
                </p>
              </div>
            </div>
            <div>
              <p className="label">Amount</p>
              {edit == null ? (
                <div className="flex items-center gap-3">
                  <p className="font-display text-[34px] font-semibold tabular text-ink">{money(live.amount)}</p>
                  {live.status !== "paid" && (
                    <button onClick={() => setEdit(live.amount)} className="text-[13px] font-semibold text-accent-text">
                      Edit
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex gap-2">
                  <input type="number" className="field tabular" value={edit} onChange={(e) => setEdit(Number(e.target.value))} />
                  <Btn
                    variant="primary"
                    onClick={() => {
                      db.bills.update(live.id, { amount: edit });
                      setEdit(null);
                      toast.success("Amount updated");
                    }}
                  >
                    Save
                  </Btn>
                </div>
              )}
              {live.meter && (
                <p className="text-[13px] text-ink-muted">
                  {live.meter.units} kWh × ৳{live.meter.rate}
                </p>
              )}
              <p className="mt-1 text-[13px] text-ink-muted">Due {fmtDate(live.dueDate)}</p>
              {live.note && <p className="mt-2 rounded-[8px] bg-bg-soft px-3 py-2 text-[13px]">{live.note}</p>}
            </div>
            <div>
              <p className="label mb-3">History</p>
              <BillTimeline b={live} />
            </div>
            <div>
              <p className="label">Invoice</p>
              <Invoice shop={shop} bills={[live]} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-line px-6 py-4">
            {live.status === "draft" && (
              <Btn variant="primary" onClick={() => onAct.send([live.id])}>
                <PaperPlaneTilt size={15} /> Send to shop
              </Btn>
            )}
            {live.status === "submitted" && (
              <Btn variant="ok" onClick={() => onAct.confirm([live.id])}>
                <CheckCircle size={15} /> Confirm payment
              </Btn>
            )}
            {live.status === "sent" && (
              <Btn variant="ok" onClick={() => onAct.confirm([live.id])}>
                <CheckCircle size={15} /> Mark paid (cash at office)
              </Btn>
            )}
            {live.status === "submitted" && (
              <Btn
                variant="danger"
                onClick={() => {
                  db.bills.update(live.id, { status: "sent", submittedAt: undefined, payment: undefined });
                  toast("Payment rejected — the shop will be asked to pay again");
                }}
              >
                Reject payment
              </Btn>
            )}
            <Btn
              variant="danger"
              className="ms-auto"
              onClick={() => {
                if (confirm("Delete this bill?")) {
                  onAct.remove([live.id]);
                  onClose();
                }
              }}
            >
              <Trash size={15} />
            </Btn>
          </div>
        </>
      )}
    </Drawer>
  );
}

void BILL_STATE_META;

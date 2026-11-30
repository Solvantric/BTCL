"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bank, CaretDown, CheckCircle, CreditCard, DeviceMobile, FileText, HourglassMedium, Receipt, Warning } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Bill } from "@/lib/types";
import { db, useSession } from "@/lib/db";
import { billState, shopBalance } from "@/lib/billing";
import { cn, fmtDate, fmtPeriod, money } from "@/lib/utils";
import { Btn, PageHeader, Stat } from "../kit";
import { RoleGate } from "../Shell";
import { BillPill, BillTimeline, Invoice, billTitle } from "../billing-ui";
import { Modal } from "../../ui";
import { EASE } from "../../motion";

export function BillingPage() {
  return (
    <RoleGate role="shop">
      <Billing />
    </RoleGate>
  );
}

function Billing() {
  const sp = useSearchParams();
  const shopId = useSession((s) => s.shopId)!;
  const shop = db.shops.use().find((s) => s.id === shopId)!;
  const all = db.bills.use();
  const bills = useMemo(() => all.filter((b) => b.shopId === shopId && b.status !== "draft"), [all, shopId]);
  const bal = shopBalance(bills, shopId);
  const periods = useMemo(() => [...new Set(bills.map((b) => b.period))].sort().reverse(), [bills]);
  const [openP, setOpenP] = useState<string | null>(null);
  const [pay, setPay] = useState<Bill[] | null>(null);
  const [inv, setInv] = useState<Bill[] | null>(null);
  const [detail, setDetail] = useState<Bill | null>(null);
  const unpaid = bills.filter((b) => ["due", "overdue"].includes(billState(b)));
  const paidYear = bills.filter((b) => b.status === "paid" && (b.paidAt ?? "").startsWith("2026")).reduce((s, b) => s + b.amount, 0);

  useEffect(() => {
    if (periods.length && openP == null) setOpenP(periods[0]);
  }, [periods, openP]);
  useEffect(() => {
    if (sp.get("pay") === "1" && unpaid.length) setPay(unpaid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!shop) return null;
  return (
    <>
      <PageHeader
        title="Bills & payments"
        sub="Rent, service charge and utility bills sent by Bashundhara City management. Pay and submit the reference — the mall confirms it."
        actions={
          unpaid.length > 0 && (
            <Btn variant="primary" onClick={() => setPay(unpaid)}>
              Pay all due · {money(unpaid.reduce((s, b) => s + b.amount, 0))}
            </Btn>
          )
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Overdue" value={money(bal.overdue)} sub={bal.overdue ? "Past the due date — please pay now" : "Nothing overdue"} icon={<Warning size={18} />} tone={bal.overdue ? "bad" : "ok"} />
        <Stat label="Due soon" value={money(bal.due)} sub={unpaid.filter((b) => billState(b) === "due").length ? `By ${fmtDate(unpaid.filter((b) => billState(b) === "due").map((b) => b.dueDate).sort()[0])}` : "No upcoming bills"} icon={<Receipt size={18} />} tone="info" delay={0.05} />
        <Stat label="Waiting for mall to confirm" value={money(bal.submitted)} sub="Payments you have submitted" icon={<HourglassMedium size={18} />} tone="warn" delay={0.1} />
        <Stat label="Paid in 2026" value={money(paidYear)} sub={`${bills.filter((b) => b.status === "paid").length} bills settled`} icon={<CheckCircle size={18} />} tone="ok" delay={0.15} />
      </div>

      <div className="mt-6 space-y-3">
        {periods.map((p, i) => {
          const pb = bills.filter((b) => b.period === p).sort((a, b) => a.type.localeCompare(b.type));
          const total = pb.reduce((s, b) => s + b.amount, 0);
          const open = openP === p;
          const states = pb.map((b) => billState(b));
          const head = states.includes("overdue") ? "overdue" : states.some((s) => s === "due") ? "due" : states.includes("submitted") ? "submitted" : "paid";
          const pUnpaid = pb.filter((b) => ["due", "overdue"].includes(billState(b)));
          return (
            <motion.div key={p} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.45, ease: EASE }} className={cn("dash-card overflow-hidden", head === "overdue" && "border-[var(--bad)]/40")}>
              <button onClick={() => setOpenP(open ? null : p)} className="flex w-full items-center gap-4 px-5 py-4 text-start">
                <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-[10px]", head === "overdue" ? "bg-bad-bg text-bad-ink" : head === "due" ? "bg-info-bg text-info-ink" : head === "submitted" ? "bg-warn-bg text-warn-ink" : "bg-ok-bg text-ok-ink")}>
                  {head === "paid" ? <CheckCircle size={20} weight="fill" /> : head === "overdue" ? <Warning size={20} weight="fill" /> : head === "submitted" ? <HourglassMedium size={20} weight="fill" /> : <Receipt size={20} weight="fill" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-semibold text-ink">{fmtPeriod(p)}</span>
                  <span className="text-[12.5px] text-ink-muted">
                    {pb.length} charges · due {fmtDate(pb[0]?.dueDate)}
                  </span>
                </span>
                <span className="text-end">
                  <span className="block font-display text-[20px] font-semibold tabular text-ink">{money(total)}</span>
                  <span className={cn("text-[12px] font-medium", head === "overdue" ? "text-bad-ink" : head === "due" ? "text-info-ink" : head === "submitted" ? "text-warn-ink" : "text-ok-ink")}>
                    {head === "overdue" ? "Overdue" : head === "due" ? `${money(pUnpaid.reduce((s, b) => s + b.amount, 0))} to pay` : head === "submitted" ? "Waiting for confirmation" : "All paid"}
                  </span>
                </span>
                <CaretDown size={16} className={cn("shrink-0 text-ink-muted transition", open && "rotate-180")} />
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                    <div className="border-t border-line">
                      {pb.map((b) => (
                        <button key={b.id} onClick={() => setDetail(b)} className="flex w-full items-center gap-4 border-b border-line px-5 py-3 text-start transition last:border-0 hover:bg-bg-soft">
                          <span className="min-w-0 flex-1">
                            <span className="block text-[14px] font-medium text-ink">{billTitle(b)}</span>
                            <span className="text-[12px] text-ink-muted">
                              {b.code}
                              {b.meter ? ` · ${b.meter.units} units × ৳${b.meter.rate}` : ""}
                              {b.note ? ` · ${b.note}` : ""}
                            </span>
                          </span>
                          <BillPill b={b} />
                          <span className="w-28 text-end text-[14px] font-semibold tabular text-ink">{money(b.amount)}</span>
                        </button>
                      ))}
                      <div className="flex flex-wrap items-center justify-end gap-2 bg-surface-2 px-5 py-3">
                        <Btn size="sm" onClick={() => setInv(pb)}>
                          <FileText size={14} /> Invoice
                        </Btn>
                        {pUnpaid.length > 0 && (
                          <Btn size="sm" variant="primary" onClick={() => setPay(pUnpaid)}>
                            Pay {money(pUnpaid.reduce((s, b) => s + b.amount, 0))}
                          </Btn>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
        {periods.length === 0 && <div className="dash-card p-10 text-center text-[14px] text-ink-muted">No bills yet.</div>}
      </div>

      <PayModal bills={pay} onClose={() => setPay(null)} />
      <Modal open={!!inv} onClose={() => setInv(null)} size="lg" title="Invoice">
        {inv && <Invoice shop={shop} bills={inv} />}
      </Modal>
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `${billTitle(detail)} · ${fmtPeriod(detail.period)}` : ""} sub={detail?.code} footer={detail && ["due", "overdue"].includes(billState(detail)) ? <Btn variant="primary" onClick={() => { setPay([detail]); setDetail(null); }}>Pay {money(detail.amount)}</Btn> : undefined}>
        {detail && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="font-display text-[34px] font-semibold tabular text-ink">{money(detail.amount)}</span>
              <BillPill b={detail} />
            </div>
            <BillTimeline b={detail} />
          </div>
        )}
      </Modal>
    </>
  );
}

function PayModal({ bills, onClose }: { bills: Bill[] | null; onClose: () => void }) {
  const [method, setMethod] = useState("bKash");
  const [ref, setRef] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (bills) {
      setSel(new Set(bills.map((b) => b.id)));
      setRef("");
    }
  }, [bills]);
  const chosen = (bills ?? []).filter((b) => sel.has(b.id));
  const total = chosen.reduce((s, b) => s + b.amount, 0);
  return (
    <Modal
      open={!!bills}
      onClose={onClose}
      title="Pay bills"
      sub="Pay using any method below, then enter the transaction reference so the mall can confirm it."
      footer={
        <>
          <span className="me-auto text-[13px] text-ink-muted">
            {chosen.length} bill{chosen.length === 1 ? "" : "s"} · <b className="tabular text-ink">{money(total)}</b>
          </span>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn
            variant="primary"
            disabled={!chosen.length}
            onClick={() => {
              if (!ref.trim()) return toast.error("Enter the transaction / reference number.");
              const now = new Date().toISOString();
              db.bills.updateMany(chosen.map((b) => b.id), { status: "submitted", submittedAt: now, payment: { method, ref: ref.trim() } });
              toast.success("Payment submitted", { description: "Mall accounts will confirm it shortly — it now shows as ‘Waiting for confirmation’." });
              onClose();
            }}
          >
            Submit payment
          </Btn>
        </>
      }
    >
      <div className="space-y-5">
        <div className="max-h-56 overflow-y-auto rounded-[10px] border border-line">
          {(bills ?? []).map((b) => (
            <label key={b.id} className="flex cursor-pointer items-center gap-3 border-b border-line px-4 py-2.5 last:border-0 hover:bg-bg-soft">
              <input
                type="checkbox"
                checked={sel.has(b.id)}
                onChange={() => {
                  const n = new Set(sel);
                  if (n.has(b.id)) n.delete(b.id);
                  else n.add(b.id);
                  setSel(n);
                }}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span className="min-w-0 flex-1 text-[13.5px]">
                <span className="text-ink">{billTitle(b)}</span> <span className="text-ink-muted">· {fmtPeriod(b.period, false)}</span>
              </span>
              <BillPill b={b} />
              <span className="w-24 text-end text-[13.5px] font-semibold tabular text-ink">{money(b.amount)}</span>
            </label>
          ))}
        </div>
        <div>
          <p className="label">Payment method</p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["bKash", DeviceMobile],
                ["Bank transfer", Bank],
                ["Card", CreditCard],
              ] as const
            ).map(([m, I]) => (
              <button key={m} onClick={() => setMethod(m)} className={cn("flex flex-col items-center gap-1.5 rounded-[10px] border p-3 text-[13px] font-medium transition", method === m ? "border-accent bg-bg-tint text-accent-text" : "border-line text-ink hover:border-ink-muted")}>
                <I size={22} /> {m}
              </button>
            ))}
          </div>
          <p className="mt-2 rounded-[8px] bg-bg-soft px-3 py-2 text-[12.5px] text-ink-muted">
            {method === "bKash" ? "bKash merchant: 01XXX-BTCL (Payment → reference: your shop number)" : method === "Bank transfer" ? "A/C: Bashundhara City Development Ltd. · Bank: City Bank, Panthapath · A/C no: 1234 5678 9012" : "Card payments are taken at the Level 1 management office."}
          </p>
        </div>
        <div>
          <label className="label">Transaction / reference number *</label>
          <input className="field" placeholder={method === "bKash" ? "e.g. 9KX7D2M1QA" : "e.g. TT-2026-11-4471"} value={ref} onChange={(e) => setRef(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}

"use client";
import { Printer } from "@phosphor-icons/react";
import type { Bill, Shop } from "@/lib/types";
import { BILL_STATE_META, billLabel, billState } from "@/lib/billing";
import { BILL_LABEL, FLOOR, MALL } from "@/lib/catalog";
import { cn, fmtDate, fmtDateTime, fmtPeriod, money } from "@/lib/utils";
import { Logo } from "../site/Logo";
import { Btn } from "./kit";

export function BillPill({ b }: { b: Bill }) {
  const s = billState(b);
  return <span className={cn("pill", BILL_STATE_META[s].pill)}>{billLabel(b)}</span>;
}

export function billTitle(b: Bill) {
  return b.type === "other" && b.title ? b.title : BILL_LABEL[b.type];
}

/** Printable invoice for one shop and one or more bills. */
export function Invoice({ shop, bills }: { shop: Shop; bills: Bill[] }) {
  const total = bills.reduce((s, b) => s + b.amount, 0);
  const period = [...new Set(bills.map((b) => b.period))];
  return (
    <div className="print-area">
      <div className="rounded-[10px] border border-line bg-surface p-6 text-[13.5px]">
        <div className="flex items-start justify-between gap-6 border-b border-line pb-5">
          <div>
            <Logo />
            <p className="mt-3 text-[12px] text-ink-muted">
              {MALL.full}
              <br />
              {MALL.address}
            </p>
          </div>
          <div className="text-end">
            <p className="font-display text-[24px] font-semibold uppercase text-ink">Invoice</p>
            <p className="text-[12px] text-ink-muted">{bills.length === 1 ? bills[0].code : `${bills.length} charges`}</p>
            <p className="text-[12px] text-ink-muted">Period: {period.map((p) => fmtPeriod(p)).join(", ")}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 border-b border-line py-5">
          <div>
            <p className="meta-label mb-1">Billed to</p>
            <p className="font-semibold text-ink">{shop.name}</p>
            <p className="text-ink-muted">{shop.owner}</p>
            <p className="text-ink-muted">
              Shop {shop.unitId}, {FLOOR[shop.floor].name}
            </p>
          </div>
          <div className="text-end">
            <p className="meta-label mb-1">Due date</p>
            <p className="font-semibold text-ink">{fmtDate(bills.map((b) => b.dueDate).sort()[0])}</p>
          </div>
        </div>
        <table className="mt-4 w-full">
          <thead>
            <tr className="text-[12px] text-ink-muted">
              <th className="py-2 text-start font-medium">Charge</th>
              <th className="py-2 text-start font-medium">Details</th>
              <th className="py-2 text-start font-medium">Status</th>
              <th className="py-2 text-end font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((b) => (
              <tr key={b.id} className="border-t border-line">
                <td className="py-2.5 font-medium text-ink">{billTitle(b)}</td>
                <td className="py-2.5 text-ink-muted">{b.meter ? `${b.meter.units} units × ৳${b.meter.rate}` : (b.note ?? fmtPeriod(b.period, false))}</td>
                <td className="py-2.5">
                  <BillPill b={b} />
                </td>
                <td className="py-2.5 text-end tabular text-ink">{money(b.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-ink">
              <td colSpan={3} className="pt-3 font-semibold text-ink">
                Total
              </td>
              <td className="pt-3 text-end font-display text-[22px] font-semibold tabular text-ink">{money(total)}</td>
            </tr>
          </tfoot>
        </table>
        <p className="mt-6 text-[11.5px] text-ink-muted">Pay by bank transfer to Bashundhara City Development Ltd. or bKash merchant 01XXX-BTCL, then submit the reference in your dashboard.</p>
      </div>
      <div className="no-print mt-3 flex justify-end">
        <Btn onClick={() => window.print()}>
          <Printer size={16} /> Print / save PDF
        </Btn>
      </div>
    </div>
  );
}

/** Timeline of a bill's life. */
export function BillTimeline({ b }: { b: Bill }) {
  const steps = [
    { on: true, t: "Created", at: b.createdAt },
    { on: !!b.sentAt, t: "Sent to shop", at: b.sentAt },
    { on: !!b.submittedAt, t: `Shop paid${b.payment ? ` · ${b.payment.method} ${b.payment.ref}` : ""}`, at: b.submittedAt },
    { on: !!b.paidAt, t: "Confirmed by mall", at: b.paidAt },
  ];
  return (
    <ol className="relative space-y-4 ps-5">
      <span className="absolute inset-y-1 start-[5px] w-px bg-line" />
      {steps.map((s) => (
        <li key={s.t} className="relative">
          <span className={cn("absolute -start-5 top-1 h-[11px] w-[11px] rounded-full border-2", s.on ? "border-[#12B76A] bg-[#12B76A]" : "border-line bg-surface")} />
          <p className={cn("text-[13.5px]", s.on ? "font-medium text-ink" : "text-ink-muted")}>{s.t}</p>
          {s.on && s.at && <p className="text-[12px] text-ink-muted">{fmtDateTime(s.at)}</p>}
        </li>
      ))}
    </ol>
  );
}

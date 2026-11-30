"use client";
import { useMemo } from "react";
import Link from "next/link";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, Buildings, CheckCircle, ClipboardText, CurrencyCircleDollar, HourglassMedium, Package, Plus, Receipt, Storefront, Warning } from "@phosphor-icons/react";
import { toast } from "sonner";
import { db, useSession, useShopMap } from "@/lib/db";
import { BILL_STATE_META, ORDER_META, billState, salesByDay, shopBalance } from "@/lib/billing";
import { BILL_LABEL, FLOORS } from "@/lib/catalog";
import { cn, fmtPeriod, img, money, moneyShort, thisPeriod, timeAgo, addMonths } from "@/lib/utils";
import { Btn, Card, PageHeader, Stat } from "../kit";
import { ShopLogo } from "../../ui";

export function OverviewPage() {
  const role = useSession((s) => s.role);
  return role === "admin" ? <AdminOverview /> : <ShopOverview />;
}

const tooltipStyle = { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 10, fontSize: 12.5, color: "var(--ink)" };

/* ═══ Admin ════════════════════════════════════════════════════════════════ */
function AdminOverview() {
  const units = db.units.use();
  const bills = db.bills.use();
  const orders = db.orders.use();
  const enquiries = db.enquiries.use();
  const shopMap = useShopMap();
  const period = thisPeriod();
  const lastPeriod = useMemo(() => [...new Set(bills.map((b) => b.period))].sort().pop() ?? period, [bills, period]);

  const k = useMemo(() => {
    const occupied = units.filter((u) => u.status === "occupied").length;
    const cur = bills.filter((b) => b.period === lastPeriod && b.status !== "draft");
    const billed = cur.reduce((s, b) => s + b.amount, 0);
    const collected = cur.filter((b) => b.status === "paid").reduce((s, b) => s + b.amount, 0);
    const overdue = bills.filter((b) => billState(b) === "overdue");
    const verify = bills.filter((b) => b.status === "submitted");
    const sales30 = orders.filter((o) => o.status !== "cancelled" && Date.now() - new Date(o.createdAt).getTime() < 30 * 864e5).reduce((s, o) => s + o.total, 0);
    return { occupied, total: units.length, billed, collected, overdue, verify, sales30 };
  }, [units, bills, orders, lastPeriod]);

  const trend = useMemo(() => {
    const periods = [...new Set(bills.map((b) => b.period))].sort().slice(-4);
    return periods.map((p) => {
      const ps = bills.filter((b) => b.period === p && b.status !== "draft");
      return { period: fmtPeriod(p, false), Billed: ps.reduce((s, b) => s + b.amount, 0), Collected: ps.filter((b) => b.status === "paid").reduce((s, b) => s + b.amount, 0) };
    });
  }, [bills]);

  const byFloor = FLOORS.map((f) => {
    const fu = units.filter((u) => u.floor === f.id);
    return { f, occ: fu.filter((u) => u.status === "occupied").length, res: fu.filter((u) => u.status === "reserved").length, vac: fu.filter((u) => u.status === "vacant").length, total: fu.length };
  });

  const overdueShops = useMemo(() => {
    const m = new Map<string, number>();
    for (const b of k.overdue) m.set(b.shopId, (m.get(b.shopId) ?? 0) + b.amount);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [k.overdue]);

  return (
    <>
      <PageHeader
        title="Mall overview"
        sub={`Bills for ${fmtPeriod(lastPeriod)} · ${k.occupied} of ${k.total} units occupied`}
        actions={
          <>
            <Link href="/dashboard/facility?generate=1">
              <Btn variant="primary">
                <Plus size={16} weight="bold" /> Generate {fmtPeriod(addMonths(lastPeriod, 1), false)} bills
              </Btn>
            </Link>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Occupancy" value={`${Math.round((k.occupied / k.total) * 100)}%`} sub={`${k.total - k.occupied} units vacant or reserved`} icon={<Buildings size={18} />} tone="info" />
        <Stat label={`Collected · ${fmtPeriod(lastPeriod, false)}`} value={moneyShort(k.collected)} sub={`of ${moneyShort(k.billed)} billed (${k.billed ? Math.round((k.collected / k.billed) * 100) : 0}%)`} icon={<CheckCircle size={18} />} tone="ok" delay={0.05} />
        <Stat label="Overdue" value={moneyShort(k.overdue.reduce((s, b) => s + b.amount, 0))} sub={`${new Set(k.overdue.map((b) => b.shopId)).size} tenants past due date`} icon={<Warning size={18} />} tone="bad" delay={0.1} />
        <Stat href="/dashboard/facility?status=submitted" label="Payments to verify" value={k.verify.length} sub={`${moneyShort(k.verify.reduce((s, b) => s + b.amount, 0))} submitted by shops`} icon={<HourglassMedium size={18} />} tone="warn" delay={0.15}  />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Billing vs collection" action={<span className="text-[12px] text-ink-muted">All facility charges</span>}>
          <div className="h-[280px]">
            <ResponsiveContainer>
              <BarChart data={trend} barGap={6}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="period" tickLine={false} axisLine={false} tick={{ fill: "var(--ink-muted)", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--ink-muted)", fontSize: 12 }} tickFormatter={(v) => moneyShort(v)} width={60} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => money(Number(v))} cursor={{ fill: "var(--bg-soft)" }} />
                <Bar dataKey="Billed" fill="#98A2B3" radius={[6, 6, 0, 0]} maxBarSize={38} />
                <Bar dataKey="Collected" fill="#12B76A" radius={[6, 6, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Occupancy by level" action={<Link href="/dashboard/spaces" className="text-[12.5px] font-semibold text-accent-text">Spaces →</Link>}>
          <div className="space-y-4">
            {byFloor.map(({ f, occ, res, vac, total }) => (
              <div key={f.id}>
                <div className="mb-1.5 flex items-center justify-between text-[13px]">
                  <span className="font-medium text-ink">
                    L{f.id} · {f.theme}
                  </span>
                  <span className="tabular text-ink-muted">
                    {occ}/{total}
                  </span>
                </div>
                <div className="flex h-2.5 overflow-hidden rounded-full bg-bg-soft">
                  <div className="bg-[#2E90FA]" style={{ width: `${(occ / total) * 100}%` }} />
                  <div className="bg-[#F59E0B]" style={{ width: `${(res / total) * 100}%` }} />
                  <div className="bg-[#12B76A]/50" style={{ width: `${(vac / total) * 100}%` }} />
                </div>
              </div>
            ))}
            <div className="flex gap-4 pt-1 text-[11.5px] text-ink-muted">
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#2E90FA]" /> Occupied</span>
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#F59E0B]" /> Reserved</span>
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#12B76A]/50" /> Vacant</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Payments waiting for you" action={<Link href="/dashboard/facility?status=submitted" className="text-[12.5px] font-semibold text-accent-text">All →</Link>} pad={false}>
          <ul className="divide-y divide-line">
            {k.verify.slice(0, 6).map((b) => {
              const s = shopMap.get(b.shopId);
              return (
                <li key={b.id} className="flex items-center gap-3 px-5 py-3">
                  {s && <ShopLogo shop={s} size={32} />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-ink">{s?.name}</span>
                    <span className="block truncate text-[12px] text-ink-muted">
                      {BILL_LABEL[b.type]} · {money(b.amount)} · {b.payment?.method}
                    </span>
                  </span>
                  <Btn
                    size="sm"
                    variant="ok"
                    onClick={() => {
                      db.bills.update(b.id, { status: "paid", paidAt: new Date().toISOString() });
                      toast.success(`Payment confirmed — ${s?.name}`);
                    }}
                  >
                    Confirm
                  </Btn>
                </li>
              );
            })}
            {k.verify.length === 0 && <li className="px-5 py-8 text-center text-[13px] text-ink-muted">Nothing to verify.</li>}
          </ul>
        </Card>
        <Card title="Overdue tenants" pad={false}>
          <ul className="divide-y divide-line">
            {overdueShops.map(([id, amt]) => {
              const s = shopMap.get(id);
              return (
                <li key={id} className="flex items-center gap-3 px-5 py-3">
                  {s && <ShopLogo shop={s} size={32} />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-ink">{s?.name}</span>
                    <span className="text-[12px] text-ink-muted">{s?.unitId}</span>
                  </span>
                  <span className="text-[13.5px] font-semibold tabular text-bad-ink">{money(amt)}</span>
                  <Btn size="sm" variant="ghost" onClick={() => toast.success(`Reminder sent to ${s?.name}`, { description: "SMS + dashboard notification" })}>
                    Remind
                  </Btn>
                </li>
              );
            })}
            {overdueShops.length === 0 && <li className="px-5 py-8 text-center text-[13px] text-ink-muted">No overdue bills 🎉</li>}
          </ul>
        </Card>
        <Card title="Leasing & marketplace" pad={false}>
          <div className="grid grid-cols-2 border-b border-line">
            <div className="border-e border-line p-5">
              <p className="text-[12.5px] text-ink-muted">Marketplace sales (30d)</p>
              <p className="mt-1 font-display text-[24px] font-semibold text-ink">{moneyShort(k.sales30)}</p>
            </div>
            <div className="p-5">
              <p className="text-[12.5px] text-ink-muted">New enquiries</p>
              <p className="mt-1 font-display text-[24px] font-semibold text-ink">{enquiries.filter((e) => e.status === "new").length}</p>
            </div>
          </div>
          <ul className="divide-y divide-line">
            {enquiries.slice(0, 4).map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-5 py-3">
                <span className={cn("h-2 w-2 shrink-0 rounded-full", e.status === "new" ? "bg-[#F59E0B]" : e.status === "contacted" ? "bg-[#2E90FA]" : "bg-line")} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium text-ink">{e.business}</span>
                  <span className="text-[12px] text-ink-muted">
                    Unit {e.unitId} · {timeAgo(e.createdAt)}
                  </span>
                </span>
                <Link href="/dashboard/spaces" className="text-[12.5px] font-semibold text-accent-text">
                  Open
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

/* ═══ Shop ═════════════════════════════════════════════════════════════════ */
function ShopOverview() {
  const shopId = useSession((s) => s.shopId)!;
  const shop = db.shops.use().find((s) => s.id === shopId);
  const orders = db.orders.use().filter((o) => o.shopId === shopId);
  const products = db.products.use().filter((p) => p.shopId === shopId);
  const bills = db.bills.use();
  const bal = shopBalance(bills, shopId);
  const series = useMemo(() => salesByDay(orders, 14), [orders]);
  const sales30 = orders.filter((o) => o.status !== "cancelled" && Date.now() - new Date(o.createdAt).getTime() < 30 * 864e5).reduce((s, o) => s + o.total, 0);
  const newOrders = orders.filter((o) => o.status === "new");
  const unpaid = bills.filter((b) => b.shopId === shopId && ["due", "overdue"].includes(billState(b))).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  if (!shop) return null;
  const top = [...products].sort((a, b) => b.sold - a.sold).slice(0, 4);

  return (
    <>
      <PageHeader
        title={`Hello, ${shop.owner.replace(/^Md\.\s*/, "").split(" ")[0]}`}
        sub={`${shop.name} · shop ${shop.unitId}`}
        actions={
          <>
            <Link href={`/shops/${shop.id}`}>
              <Btn>
                <Storefront size={16} /> My store page
              </Btn>
            </Link>
            {shop.marketplace && (
              <Link href="/dashboard/products?new=1">
                <Btn variant="primary">
                  <Plus size={16} weight="bold" /> Add product
                </Btn>
              </Link>
            )}
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sales · last 30 days" value={moneyShort(sales30)} sub={`${orders.filter((o) => Date.now() - new Date(o.createdAt).getTime() < 30 * 864e5).length} orders`} icon={<CurrencyCircleDollar size={18} />} tone="ok" />
        <Stat href="/dashboard/orders" label="New orders" value={newOrders.length} sub={newOrders.length ? "Waiting for you to confirm" : "All orders handled"} icon={<ClipboardText size={18} />} tone="warn" delay={0.05}  />
        <Stat label="Products live" value={`${products.filter((p) => p.published).length}`} sub={`${products.filter((p) => !p.published).length} drafts · ${products.filter((p) => p.stock === 0).length} out of stock`} icon={<Package size={18} />} tone="info" delay={0.1} />
        <Stat href="/dashboard/billing"
            label={bal.overdue ? "Overdue bills" : "Bills to pay"}
            value={money(bal.outstanding)}
            sub={bal.overdue ? `${money(bal.overdue)} is past due` : bal.submitted ? `${money(bal.submitted)} awaiting mall confirmation` : unpaid[0] ? `Next due ${unpaid[0].dueDate}` : "Nothing due"}
            icon={<Receipt size={18} />}
            tone={bal.overdue ? "bad" : bal.outstanding ? "info" : "ok"}
            delay={0.15}
            
          />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Online sales · last 14 days">
          <div className="h-[260px]">
            <ResponsiveContainer>
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2E90FA" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#2E90FA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--ink-muted)", fontSize: 11.5 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--ink-muted)", fontSize: 11.5 }} tickFormatter={(v) => moneyShort(v)} width={56} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => money(Number(v))} />
                <Area dataKey="sales" name="Sales" type="monotone" stroke="#2E90FA" strokeWidth={2.5} fill="url(#gs)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Bills to pay" action={<Link href="/dashboard/billing" className="text-[12.5px] font-semibold text-accent-text">All bills →</Link>} pad={false}>
          <ul className="divide-y divide-line">
            {unpaid.slice(0, 6).map((b) => {
              const st = billState(b);
              return (
                <li key={b.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-medium text-ink">
                      {BILL_LABEL[b.type]} · {fmtPeriod(b.period, false)}
                    </span>
                    <span className="text-[12px] text-ink-muted">{b.code}</span>
                  </span>
                  <span className="text-end">
                    <span className="block text-[13.5px] font-semibold tabular text-ink">{money(b.amount)}</span>
                    <span className={cn("pill mt-0.5", BILL_STATE_META[st].pill)}>{st === "overdue" ? "Overdue" : `Due ${b.dueDate.slice(5)}`}</span>
                  </span>
                </li>
              );
            })}
            {unpaid.length === 0 && <li className="px-5 py-8 text-center text-[13px] text-ink-muted">All bills are paid.</li>}
          </ul>
          {unpaid.length > 0 && (
            <div className="border-t border-line p-4">
              <Link href="/dashboard/billing?pay=1">
                <Btn variant="primary" className="w-full">
                  Pay {money(unpaid.reduce((s, b) => s + b.amount, 0))} <ArrowRight size={15} />
                </Btn>
              </Link>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="Recent orders" action={<Link href="/dashboard/orders" className="text-[12.5px] font-semibold text-accent-text">All orders →</Link>} pad={false}>
          <ul className="divide-y divide-line">
            {orders.slice(0, 6).map((o) => (
              <li key={o.id} className="flex items-center gap-3 px-5 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(o.items[0].image, 80, 80)} alt="" className="h-10 w-10 rounded-[6px] object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium text-ink">
                    {o.customer.name} · {o.items.length} item{o.items.length > 1 ? "s" : ""}
                  </span>
                  <span className="text-[12px] text-ink-muted">
                    {o.code} · {timeAgo(o.createdAt)} · {o.fulfilment === "pickup" ? "Pickup" : "Delivery"}
                  </span>
                </span>
                <span className="text-end">
                  <span className="block text-[13.5px] font-semibold tabular text-ink">{money(o.total)}</span>
                  <span className={cn("pill mt-0.5", ORDER_META[o.status].pill)}>{ORDER_META[o.status].label}</span>
                </span>
              </li>
            ))}
            {orders.length === 0 && <li className="px-5 py-8 text-center text-[13px] text-ink-muted">No orders yet. Publish products to start selling online.</li>}
          </ul>
        </Card>
        <Card title="Best sellers" pad={false}>
          <ul className="divide-y divide-line">
            {top.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                <span className="w-5 font-display text-[16px] text-ink-muted">{i + 1}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(p.images[0], 80, 80)} alt="" className="h-10 w-10 rounded-[6px] object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium text-ink">{p.name}</span>
                  <span className="text-[12px] text-ink-muted">
                    {money(p.price)} · {p.stock} in stock
                  </span>
                </span>
                <span className="text-[13px] font-semibold tabular text-ink">{p.sold} sold</span>
              </li>
            ))}
            {top.length === 0 && <li className="px-5 py-8 text-center text-[13px] text-ink-muted">This shop sells in person only.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}

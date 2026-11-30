"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Receipt, Storefront, UserPlus, Warning } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Shop, ShopCategory } from "@/lib/types";
import { db } from "@/lib/db";
import { billState, shopBalance } from "@/lib/billing";
import { CAT, CATEGORIES, FLOOR, FLOORS } from "@/lib/catalog";
import { cn, fmtPeriod, money } from "@/lib/utils";
import { Btn, Card, PageHeader, SearchInput, Select, Stat, Table, Td, Th } from "../kit";
import { RoleGate } from "../Shell";
import { BillPill, billTitle } from "../billing-ui";
import { Drawer, Modal, ShopLogo } from "../../ui";

export function TenantsPage() {
  return (
    <RoleGate role="admin">
      <Tenants />
    </RoleGate>
  );
}

function Tenants() {
  const shops = db.shops.use();
  const units = db.units.use();
  const bills = db.bills.use();
  const products = db.products.use();
  const [q, setQ] = useState("");
  const [floor, setFloor] = useState("all");
  const [cat, setCat] = useState("all");
  const [pay, setPay] = useState<"all" | "overdue" | "clear">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const rows = useMemo(() => {
    const unitMap = new Map(units.map((u) => [u.id, u]));
    const pc = new Map<string, number>();
    for (const p of products) if (p.published) pc.set(p.shopId, (pc.get(p.shopId) ?? 0) + 1);
    return shops.map((s) => ({ s, u: unitMap.get(s.unitId), bal: shopBalance(bills, s.id), products: pc.get(s.id) ?? 0 }));
  }, [shops, units, bills, products]);
  const list = rows
    .filter(({ s }) => floor === "all" || String(s.floor) === floor)
    .filter(({ s }) => cat === "all" || s.category === cat)
    .filter(({ bal }) => pay === "all" || (pay === "overdue" ? bal.overdue > 0 : bal.outstanding === 0))
    .filter(({ s }) => !q || `${s.name} ${s.unitId} ${s.owner}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.bal.overdue - a.bal.overdue || a.s.floor - b.s.floor || a.s.unitId.localeCompare(b.s.unitId));

  const monthlyRent = rows.reduce((s, r) => s + (r.u?.rent ?? 0), 0);
  const overdueN = rows.filter((r) => r.bal.overdue > 0).length;

  return (
    <>
      <PageHeader
        title="Tenants"
        sub="Every shop in the mall with its unit, rent and what it owes."
        actions={
          <Btn variant="primary" onClick={() => setAdding(true)}>
            <UserPlus size={16} /> New tenant
          </Btn>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Active tenants" value={shops.length} sub={`${shops.filter((s) => s.marketplace).length} selling online`} icon={<Storefront size={18} />} tone="info" />
        <Stat label="Monthly rent roll" value={money(monthlyRent)} sub="Base rent, all occupied units" icon={<Receipt size={18} />} tone="neutral" delay={0.05} />
        <Stat label="Tenants overdue" value={overdueN} sub={money(rows.reduce((s, r) => s + r.bal.overdue, 0))} icon={<Warning size={18} />} tone="bad" delay={0.1} onClick={() => setPay("overdue")} />
        <Stat label="Fully paid" value={rows.filter((r) => r.bal.outstanding === 0).length} sub="No outstanding bills" icon={<Receipt size={18} />} tone="ok" delay={0.15} onClick={() => setPay("clear")} />
      </div>

      <Card className="mt-6" pad={false}>
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Shop, unit or owner" className="w-full sm:w-64" />
          <Select value={floor} onChange={setFloor}>
            <option value="all">All levels</option>
            {FLOORS.map((f) => (
              <option key={f.id} value={String(f.id)}>
                Level {f.id}
              </option>
            ))}
          </Select>
          <Select value={cat} onChange={setCat}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </Select>
          <Select value={pay} onChange={(v) => setPay(v as typeof pay)}>
            <option value="all">Any payment status</option>
            <option value="overdue">Overdue</option>
            <option value="clear">Fully paid</option>
          </Select>
          <span className="ms-auto text-[13px] text-ink-muted">{list.length} tenants</span>
        </div>
        <Table>
          <thead className="border-b border-line bg-surface-2">
            <tr>
              <Th>Shop</Th>
              <Th>Unit</Th>
              <Th>Owner</Th>
              <Th className="text-end">Rent / month</Th>
              <Th className="text-end">Outstanding</Th>
              <Th>Payment</Th>
              <Th className="text-end">Online</Th>
            </tr>
          </thead>
          <tbody>
            {list.map(({ s, u, bal, products }) => (
              <tr key={s.id} onClick={() => setOpen(s.id)} className="cursor-pointer border-b border-line transition hover:bg-bg-soft">
                <Td>
                  <span className="flex items-center gap-3">
                    <ShopLogo shop={s} size={34} />
                    <span className="min-w-0">
                      <span className="block max-w-[220px] truncate font-medium text-ink">{s.name}</span>
                      <span className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                        <i className="h-1.5 w-1.5 rounded-full" style={{ background: CAT[s.category].color }} /> {CAT[s.category].label}
                      </span>
                    </span>
                  </span>
                </Td>
                <Td>
                  <span className="font-medium text-ink">{s.unitId}</span>
                  <span className="block text-[12px] text-ink-muted">{u?.area} ft²</span>
                </Td>
                <Td>
                  <span className="text-ink">{s.owner}</span>
                  <span className="block text-[12px] text-ink-muted">{s.phone}</span>
                </Td>
                <Td className="text-end tabular">{money(u?.rent ?? 0)}</Td>
                <Td className={cn("text-end font-semibold tabular", bal.overdue ? "text-bad-ink" : bal.outstanding ? "text-ink" : "text-ink-muted")}>{bal.outstanding ? money(bal.outstanding) : "—"}</Td>
                <Td>
                  {bal.overdue ? <span className="pill pill-bad">Overdue</span> : bal.submitted ? <span className="pill pill-warn">To verify</span> : bal.due ? <span className="pill pill-info">Due</span> : <span className="pill pill-ok">Paid up</span>}
                </Td>
                <Td className="text-end text-ink-muted">{s.marketplace ? `${products} items` : "In-store"}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <TenantDrawer shop={shops.find((s) => s.id === open) ?? null} onClose={() => setOpen(null)} />
      <NewTenantModal open={adding} onClose={() => setAdding(false)} />
    </>
  );
}

function TenantDrawer({ shop, onClose }: { shop: Shop | null; onClose: () => void }) {
  const units = db.units.use();
  const bills = db.bills.use();
  const u = units.find((x) => x.id === shop?.unitId);
  const sb = useMemo(() => bills.filter((b) => b.shopId === shop?.id).sort((a, b) => b.period.localeCompare(a.period) || a.type.localeCompare(b.type)), [bills, shop]);
  const [rent, setRent] = useState<number | null>(null);
  if (!shop) return <Drawer open={false} onClose={onClose}>{null}</Drawer>;
  const bal = shopBalance(bills, shop.id);
  return (
    <Drawer open={!!shop} onClose={onClose} width="max-w-xl" label="Tenant">
      <div className="flex items-center gap-4 border-b border-line px-6 py-5">
        <ShopLogo shop={shop} size={52} />
        <div className="min-w-0 flex-1">
          <p className="text-[18px] font-semibold text-ink">{shop.name}</p>
          <p className="text-[13px] text-ink-muted">
            {CAT[shop.category].label} · {FLOOR[shop.floor].name} · {shop.unitId} · since {shop.since}
          </p>
        </div>
        <button onClick={onClose} className="text-[13px] text-ink-muted">
          Close
        </button>
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-[10px] bg-bad-bg p-3">
            <p className="text-[12px] text-bad-ink">Overdue</p>
            <p className="font-display text-[20px] font-semibold tabular text-bad-ink">{money(bal.overdue)}</p>
          </div>
          <div className="rounded-[10px] bg-info-bg p-3">
            <p className="text-[12px] text-info-ink">Due</p>
            <p className="font-display text-[20px] font-semibold tabular text-ink">{money(bal.due)}</p>
          </div>
          <div className="rounded-[10px] bg-warn-bg p-3">
            <p className="text-[12px] text-warn-ink">To verify</p>
            <p className="font-display text-[20px] font-semibold tabular text-ink">{money(bal.submitted)}</p>
          </div>
        </div>
        <section className="grid grid-cols-2 gap-4 text-[13.5px]">
          <Info l="Owner" v={shop.owner} />
          <Info l="Phone" v={shop.phone} />
          <Info l="Email" v={shop.email} />
          <Info l="Hours" v={shop.hours} />
          <Info l="Area" v={`${u?.area} ft²`} />
          <div>
            <p className="text-[12px] text-ink-muted">Monthly rent</p>
            {rent == null ? (
              <p className="font-medium text-ink">
                {money(u?.rent ?? 0)}{" "}
                <button onClick={() => setRent(u?.rent ?? 0)} className="ms-1 text-[12px] font-semibold text-accent-text">
                  Change
                </button>
              </p>
            ) : (
              <span className="flex gap-1.5">
                <input type="number" className="field !h-8 !text-[13px]" value={rent} onChange={(e) => setRent(Number(e.target.value))} />
                <Btn
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    if (u) db.units.update(u.id, { rent });
                    setRent(null);
                    toast.success("Rent updated — applies from the next bills");
                  }}
                >
                  Save
                </Btn>
              </span>
            )}
          </div>
        </section>
        <section>
          <div className="mb-2 flex items-center justify-between">
            <p className="label !mb-0">Bills</p>
            <Link href={`/dashboard/facility`} className="text-[12.5px] font-semibold text-accent-text">
              Facility & billing →
            </Link>
          </div>
          <ul className="divide-y divide-line rounded-[10px] border border-line">
            {sb.slice(0, 20).map((b) => (
              <li key={b.id} className="flex items-center gap-3 px-3 py-2.5 text-[13px]">
                <span className="min-w-0 flex-1">
                  <span className="text-ink">{billTitle(b)}</span> <span className="text-ink-muted">· {fmtPeriod(b.period, false)}</span>
                </span>
                <BillPill b={b} />
                <span className="w-24 text-end font-semibold tabular text-ink">{money(b.amount)}</span>
                {b.status === "submitted" && (
                  <Btn size="sm" variant="ok" onClick={() => { db.bills.update(b.id, { status: "paid", paidAt: new Date().toISOString() }); toast.success("Payment confirmed"); }}>
                    Confirm
                  </Btn>
                )}
              </li>
            ))}
          </ul>
          {sb.length === 0 && <p className="text-[13px] text-ink-muted">No bills yet.</p>}
        </section>
      </div>
      <div className="flex gap-2 border-t border-line px-6 py-4">
        <Btn onClick={() => toast.success(`Reminder sent to ${shop.name}`)} disabled={!bal.outstanding}>
          Send payment reminder
        </Btn>
        <Btn
          variant="danger"
          className="ms-auto"
          onClick={() => {
            if (!confirm(`End the lease for ${shop.name}? The unit becomes vacant and the shop is removed.`)) return;
            if (u) db.units.update(u.id, { status: "vacant", shopId: undefined, availableFrom: new Date().toISOString().slice(0, 10) });
            db.shops.remove(shop.id);
            toast(`${shop.name} moved out · ${shop.unitId} is now vacant`);
            onClose();
          }}
        >
          End lease
        </Btn>
      </div>
    </Drawer>
  );
}
const Info = ({ l, v }: { l: string; v: string }) => (
  <div>
    <p className="text-[12px] text-ink-muted">{l}</p>
    <p className="truncate font-medium text-ink">{v}</p>
  </div>
);

function NewTenantModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const units = db.units.use();
  const vacant = units.filter((u) => u.status !== "occupied").sort((a, b) => a.code.localeCompare(b.code));
  const [f, setF] = useState({ unitId: "", name: "", category: "women" as ShopCategory, owner: "", phone: "", email: "" });
  const unit = units.find((u) => u.id === f.unitId);
  const save = () => {
    if (!unit || !f.name || !f.owner || !f.phone) return toast.error("Unit, shop name, owner and phone are required.");
    const id = "s-" + f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36).slice(-3);
    db.shops.create({
      id,
      name: f.name,
      unitId: unit.id,
      floor: unit.floor,
      category: f.category,
      tagline: "New at Bashundhara City",
      description: `${f.name} — now open at shop ${unit.code}.`,
      logoBg: "#EB2127",
      phone: f.phone,
      email: f.email || `${id.slice(2)}@shop.bashundhara-city.com`,
      owner: f.owner,
      hours: "10:00 – 21:00",
      rating: 0,
      reviews: 0,
      marketplace: CAT[f.category].marketplace,
      since: new Date().getFullYear().toString(),
    });
    db.units.update(unit.id, { status: "occupied", shopId: id });
    toast.success(`${f.name} added to ${unit.code}`, { description: "They can now sign in to the shop dashboard." });
    onClose();
    setF({ unitId: "", name: "", category: "women", owner: "", phone: "", email: "" });
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New tenant"
      sub="Assign a vacant or reserved unit to a new shop."
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" onClick={save}>
            <Plus size={15} /> Add tenant
          </Btn>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Unit *</label>
          <select className="field" value={f.unitId} onChange={(e) => setF({ ...f, unitId: e.target.value })}>
            <option value="">Choose a unit…</option>
            {vacant.map((u) => (
              <option key={u.id} value={u.id}>
                {u.code} · {u.area} ft² · {money(u.rent)}/mo · {u.status}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Shop name *</label>
          <input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="field" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as ShopCategory })}>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Owner name *</label>
          <input className="field" value={f.owner} onChange={(e) => setF({ ...f, owner: e.target.value })} />
        </div>
        <div>
          <label className="label">Phone *</label>
          <input className="field" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Email</label>
          <input className="field" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </div>
        {unit && (
          <p className="rounded-[8px] bg-bg-soft px-3 py-2 text-[13px] text-ink-muted sm:col-span-2">
            Rent {money(unit.rent)}/month + service charge {money(unit.area * unit.serviceRate)}. First bills are created with the next monthly run.
          </p>
        )}
      </div>
    </Modal>
  );
}

void billState;

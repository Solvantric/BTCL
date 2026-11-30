"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Buildings, ChatCircleText, CheckCircle, Phone, Warning } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Enquiry, FloorId, Unit, UnitStatus } from "@/lib/types";
import { db, useShopMap } from "@/lib/db";
import { billState } from "@/lib/billing";
import { CAT, FLOOR, FLOORS } from "@/lib/catalog";
import { cn, fmtDate, money, timeAgo } from "@/lib/utils";
import { Btn, Card, PageHeader, Stat, Tabs } from "../kit";
import { RoleGate } from "../Shell";
import { FloorMap } from "../../floor/FloorMap";
import { ShopLogo } from "../../ui";
import { EASE } from "../../motion";

export function SpacesPage() {
  return (
    <RoleGate role="admin">
      <Spaces />
    </RoleGate>
  );
}

function Spaces() {
  const units = db.units.use();
  const bills = db.bills.use();
  const enquiries = db.enquiries.use();
  const shopMap = useShopMap();
  const [floor, setFloor] = useState<FloorId>(1);
  const [sel, setSel] = useState<string | null>(null);
  const [tab, setTab] = useState<"map" | "enquiries">("map");
  const alerts = useMemo(() => new Set(bills.filter((b) => billState(b) === "overdue").map((b) => b.shopId)), [bills]);
  const unit = units.find((u) => u.id === sel) ?? null;
  const count = (s: UnitStatus) => units.filter((u) => u.status === s).length;

  return (
    <>
      <PageHeader title="Spaces & leasing" sub="Every unit on every level. Vacant units appear on the public Rent page with the rent you set here." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Occupied" value={count("occupied")} sub={`${Math.round((count("occupied") / units.length) * 100)}% of ${units.length} units`} icon={<Buildings size={18} />} tone="info" />
        <Stat label="Vacant (listed)" value={count("vacant")} sub="Shown on the Rent page" icon={<CheckCircle size={18} />} tone="ok" delay={0.05} />
        <Stat label="Reserved" value={count("reserved")} sub="Lease in progress" icon={<Buildings size={18} />} tone="warn" delay={0.1} />
        <Stat label="New enquiries" value={enquiries.filter((e) => e.status === "new").length} sub={`${enquiries.length} total`} icon={<ChatCircleText size={18} />} tone="warn" delay={0.15} onClick={() => setTab("enquiries")} />
      </div>

      <Card className="mt-6" pad={false}>
        <div className="px-4 pt-2">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { key: "map", label: "Floor plans" },
              { key: "enquiries", label: "Leasing enquiries", count: enquiries.filter((e) => e.status === "new").length, tone: "warn" },
            ]}
          />
        </div>
        {tab === "map" ? (
          <div className="grid gap-0 xl:grid-cols-[1fr_340px]">
            <div className="min-w-0 p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {FLOORS.map((f) => (
                  <button key={f.id} data-on={floor === f.id} onClick={() => { setFloor(f.id); setSel(null); }} className="chip !h-9">
                    L{f.id} · {f.theme}
                  </button>
                ))}
              </div>
              <div className="rounded-[12px] bg-bg-soft p-2">
                <FloorMap floor={floor} units={units} shops={shopMap} mode="admin" alerts={alerts} selectedId={sel} onSelect={setSel} />
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-[12px] text-ink-muted">
                <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-[3px] border border-[#2E90FA]/60 bg-[#2E90FA]/10" /> Occupied</span>
                <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-[3px] border border-[#D92D20] bg-[#D92D20]/15" /> Tenant has overdue bills</span>
                <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-[3px] border border-[#12B76A] bg-[#12B76A]/15" /> Vacant</span>
                <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-[3px] border border-[#F59E0B] bg-[#F59E0B]/15" /> Reserved</span>
              </div>
            </div>
            <div className="border-t border-line p-5 xl:border-s xl:border-t-0">
              <AnimatePresence mode="wait">
                {unit ? <UnitPanel key={unit.id} unit={unit} overdue={!!unit.shopId && alerts.has(unit.shopId)} /> : <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-16 text-center text-[13.5px] text-ink-muted">Click a unit on the plan to see or edit it.</motion.p>}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <EnquiryList list={enquiries} units={units} />
        )}
      </Card>
    </>
  );
}

function UnitPanel({ unit, overdue }: { unit: Unit; overdue: boolean }) {
  const shopMap = useShopMap();
  const shop = unit.shopId ? shopMap.get(unit.shopId) : undefined;
  const [f, setF] = useState({ rent: unit.rent, serviceRate: unit.serviceRate, status: unit.status, availableFrom: unit.availableFrom ?? "", note: unit.note ?? "" });
  return (
    <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ ease: EASE }}>
      <p className="font-display text-[26px] font-semibold uppercase leading-none text-ink">{unit.code}</p>
      <p className="mt-1 text-[13px] text-ink-muted">
        {FLOOR[unit.floor].theme} · {unit.area} ft² · {unit.frontage}
      </p>
      {shop ? (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-3 rounded-[10px] border border-line p-3">
            <ShopLogo shop={shop} size={40} />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{shop.name}</p>
              <p className="text-[12.5px] text-ink-muted">{CAT[shop.category].label}</p>
            </div>
          </div>
          {overdue && (
            <p className="flex items-center gap-2 rounded-[8px] bg-bad-bg px-3 py-2 text-[13px] text-bad-ink">
              <Warning size={15} weight="fill" /> This tenant has overdue bills
            </p>
          )}
          <div className="grid grid-cols-2 gap-3 text-[13px]">
            <div>
              <p className="text-ink-muted">Rent</p>
              <p className="font-semibold tabular text-ink">{money(unit.rent)}</p>
            </div>
            <div>
              <p className="text-ink-muted">Service charge</p>
              <p className="font-semibold tabular text-ink">{money(unit.area * unit.serviceRate)}</p>
            </div>
          </div>
          <a href={`tel:${shop.phone}`} className="flex items-center gap-2 text-[13px] font-medium text-accent-text">
            <Phone size={15} /> {shop.owner} · {shop.phone}
          </a>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Rent / month</label>
              <input type="number" className="field tabular" value={f.rent} onChange={(e) => setF({ ...f, rent: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Service ৳/ft²</label>
              <input type="number" className="field tabular" value={f.serviceRate} onChange={(e) => setF({ ...f, serviceRate: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="field" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as UnitStatus })}>
                <option value="vacant">Vacant (listed)</option>
                <option value="reserved">Reserved</option>
              </select>
            </div>
            <div>
              <label className="label">Available from</label>
              <input type="date" className="field" value={f.availableFrom} onChange={(e) => setF({ ...f, availableFrom: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Highlight for the listing</label>
            <input className="field" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
          </div>
          <Btn
            variant="primary"
            className="w-full"
            onClick={() => {
              db.units.update(unit.id, { ...f, availableFrom: f.availableFrom || undefined, note: f.note || undefined });
              toast.success(`${unit.code} updated`, { description: f.status === "vacant" ? "Live on the public Rent page." : "Hidden from the Rent page." });
            }}
          >
            Save listing
          </Btn>
          <p className="text-[12px] text-ink-muted">To move a tenant in, use Tenants → New tenant.</p>
        </div>
      )}
    </motion.div>
  );
}

function EnquiryList({ list, units }: { list: Enquiry[]; units: Unit[] }) {
  const sorted = [...list].sort((a, b) => (a.status === "new" ? -1 : 0) - (b.status === "new" ? -1 : 0) || b.createdAt.localeCompare(a.createdAt));
  return (
    <ul className="divide-y divide-line">
      {sorted.map((e) => {
        const u = units.find((x) => x.id === e.unitId);
        return (
          <li key={e.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14.5px] font-semibold text-ink">{e.business}</p>
                <span className={cn("pill", e.status === "new" ? "pill-warn" : e.status === "contacted" ? "pill-info" : "pill-mute")}>{e.status === "new" ? "New" : e.status === "contacted" ? "Contacted" : "Closed"}</span>
                <span className="text-[12px] text-ink-muted">{timeAgo(e.createdAt)}</span>
              </div>
              <p className="text-[13px] text-ink-muted">
                {e.name} · {e.phone} · {e.email} · wants <b className="text-ink">{e.unitId}</b> {u && `(${u.area} ft², ${money(u.rent)}/mo, from ${fmtDate(u.availableFrom)})`}
              </p>
              {e.message && <p className="mt-1.5 text-[13.5px] text-ink-body">“{e.message}”</p>}
            </div>
            <div className="flex gap-2">
              <a href={`tel:${e.phone}`}>
                <Btn size="sm">
                  <Phone size={14} /> Call
                </Btn>
              </a>
              {e.status === "new" && (
                <Btn size="sm" variant="primary" onClick={() => { db.enquiries.update(e.id, { status: "contacted" }); toast.success("Marked as contacted"); }}>
                  Mark contacted
                </Btn>
              )}
              {e.status === "contacted" && (
                <>
                  <Btn size="sm" variant="ok" onClick={() => { if (u) db.units.update(u.id, { status: "reserved", note: `Reserved for ${e.business}` }); db.enquiries.update(e.id, { status: "closed" }); toast.success(`${e.unitId} reserved for ${e.business}`); }}>
                    Reserve unit
                  </Btn>
                  <Btn size="sm" variant="ghost" onClick={() => db.enquiries.update(e.id, { status: "closed" })}>
                    Close
                  </Btn>
                </>
              )}
            </div>
          </li>
        );
      })}
      {list.length === 0 && <li className="py-14 text-center text-[13.5px] text-ink-muted">No enquiries yet.</li>}
    </ul>
  );
}

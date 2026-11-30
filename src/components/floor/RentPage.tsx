"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarBlank, CheckCircle, CornersOut, GridFour, MapTrifold, Ruler, Sparkle, Storefront } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { FloorId, ShopCategory, Unit } from "@/lib/types";
import { db, useHydrated, useShopMap } from "@/lib/db";
import { CAT, FLOOR, FLOORS } from "@/lib/catalog";
import { cn, fmtDate, money } from "@/lib/utils";
import { FloorMap, MiniLocator } from "./FloorMap";
import { Counter, EASE, FadeUp, TextReveal } from "../motion";
import { Empty, Modal } from "../ui";

type Sort = "rent" | "area" | "soon";
const FRONT: Record<Unit["frontage"], string> = { atrium: "Faces atrium", corridor: "Main corridor", corner: "Corner unit" };

export function RentPage() {
  const sp = useSearchParams();
  const hydrated = useHydrated();
  const units = db.units.use();
  const shopMap = useShopMap();
  const [view, setView] = useState<"grid" | "map">(sp.get("view") === "map" ? "map" : "grid");
  const [floors, setFloors] = useState<FloorId[]>([]);
  const [size, setSize] = useState<"all" | "s" | "m" | "l">("all");
  const [budget, setBudget] = useState(200000);
  const [front, setFront] = useState<Unit["frontage"] | "all">("all");
  const [showReserved, setShowReserved] = useState(false);
  const [sort, setSort] = useState<Sort>("rent");
  const [mapFloor, setMapFloor] = useState<FloorId>(1);
  const [open, setOpen] = useState<Unit | null>(null);

  const available = units.filter((u) => u.status === "vacant");
  const list = useMemo(() => {
    const l = units.filter(
      (u) =>
        (u.status === "vacant" || (showReserved && u.status === "reserved")) &&
        (!floors.length || floors.includes(u.floor)) &&
        (size === "all" || (size === "s" ? u.area < 300 : size === "m" ? u.area >= 300 && u.area < 400 : u.area >= 400)) &&
        u.rent <= budget &&
        (front === "all" || u.frontage === front)
    );
    return l.sort((a, b) => (sort === "rent" ? a.rent - b.rent : sort === "area" ? b.area - a.area : (a.availableFrom ?? "").localeCompare(b.availableFrom ?? "")));
  }, [units, floors, size, budget, front, showReserved, sort]);
  const listIds = useMemo(() => new Set(list.map((u) => u.id)), [list]);
  const maxRent = Math.max(...available.map((u) => u.rent), 100000);

  return (
    <div className="pb-24">
      <section className="relative overflow-hidden bg-bg-deep pb-16 pt-[140px] text-white md:pt-[170px]">
        <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:56px_56px]" />
        <div className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-accent/25 blur-[120px]" />
        <div className="container-site relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <span className="text-eyebrow">Leasing · live availability</span>
            <TextReveal immediate text={"Rent a space at\nBashundhara City"} className="text-display mt-4 text-[clamp(2.4rem,5.6vw,4.8rem)] !text-white" />
            <p className="mt-5 max-w-xl text-[16.5px] text-white/65">Every vacant shop with its exact size, monthly rent, service charge and position on the floor. Pick one and send an enquiry — the leasing team replies within one working day.</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { v: available.length, l: "Vacant now" },
              { v: units.filter((u) => u.status === "reserved").length, l: "Reserved" },
              { v: Math.round(((units.length - available.length) / units.length) * 100), l: "% occupied" },
            ].map((s) => (
              <div key={s.l} className="rounded-[8px] border border-white/10 bg-white/[0.04] p-4">
                <Counter value={s.v} className="num-accent block text-[38px]" />
                <span className="text-[12.5px] text-white/60">{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container-site mt-10 grid gap-10 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-7 lg:sticky lg:top-24 lg:self-start">
          <div>
            <p className="meta-label mb-3">Level</p>
            <div className="flex flex-wrap gap-1.5">
              {FLOORS.map((f) => (
                <button key={f.id} data-on={floors.includes(f.id)} onClick={() => setFloors(floors.includes(f.id) ? floors.filter((x) => x !== f.id) : [...floors, f.id])} className="chip !h-9">
                  L{f.id} <span className="opacity-60">· {available.filter((u) => u.floor === f.id).length}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="meta-label mb-3">Size</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ["all", "Any size"],
                  ["s", "Under 300 ft²"],
                  ["m", "300 – 400 ft²"],
                  ["l", "400 ft² +"],
                ] as const
              ).map(([k, l]) => (
                <button key={k} data-on={size === k} onClick={() => setSize(k)} className="chip !h-9 justify-center !px-2 !text-[12.5px]">
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="meta-label">Max rent / month</p>
              <span className="text-[13px] font-semibold tabular text-ink">{budget >= maxRent ? "Any" : money(budget)}</span>
            </div>
            <input type="range" min={60000} max={maxRent} step={5000} value={Math.min(budget, maxRent)} onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
          </div>
          <div>
            <p className="meta-label mb-3">Position</p>
            <div className="flex flex-wrap gap-1.5">
              {(["all", "atrium", "corridor", "corner"] as const).map((k) => (
                <button key={k} data-on={front === k} onClick={() => setFront(k)} className="chip !h-9 !text-[12.5px]">
                  {k === "all" ? "Any" : FRONT[k]}
                </button>
              ))}
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-ink">
            <input type="checkbox" checked={showReserved} onChange={(e) => setShowReserved(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
            Show reserved units too
          </label>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center gap-3 border-b border-line pb-4">
            <p className="me-auto text-[15px] text-ink-muted">
              <b className="text-ink">{hydrated ? list.length : "—"}</b> spaces match
            </p>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !h-[38px] !w-auto !rounded-full !text-[13px]">
              <option value="rent">Lowest rent first</option>
              <option value="area">Largest first</option>
              <option value="soon">Available soonest</option>
            </select>
            <div className="flex overflow-hidden rounded-full border border-line">
              {(
                [
                  ["grid", GridFour, "List"],
                  ["map", MapTrifold, "Map"],
                ] as const
              ).map(([k, I, l]) => (
                <button key={k} onClick={() => setView(k)} className={cn("flex h-[38px] items-center gap-1.5 px-4 text-[13px] font-medium transition", view === k ? "bg-ink text-bg" : "text-ink-muted hover:text-ink")}>
                  <I size={15} /> {l}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {view === "grid" ? (
              <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {list.length === 0 ? (
                  <Empty icon={<Storefront size={26} />} title="No spaces match" sub="Try a bigger budget or another level." className="rounded-[12px] border border-dashed border-line" />
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {list.map((u, i) => (
                      <FadeUp key={u.id} delay={(i % 3) * 0.06}>
                        <UnitCard u={u} all={units} onOpen={() => setOpen(u)} />
                      </FadeUp>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  {FLOORS.map((f) => (
                    <button key={f.id} data-on={mapFloor === f.id} onClick={() => setMapFloor(f.id)} className="chip">
                      L{f.id} · {f.theme}
                      <span className="rounded-full bg-[#12B76A] px-1.5 text-[10.5px] font-bold text-white">{available.filter((u) => u.floor === f.id).length}</span>
                    </button>
                  ))}
                </div>
                <div className="rounded-[14px] border border-line bg-bg-soft p-2 sm:p-4">
                  <FloorMap floor={mapFloor} units={units} shops={shopMap} mode="rent" highlight={listIds.size ? new Set([...listIds, ...units.filter((u) => u.status === "occupied").map((u) => u.id)]) : null} onSelect={(id) => { const u = units.find((x) => x.id === id); if (u && u.status !== "occupied") setOpen(u); }} />
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-[12.5px] text-ink-muted">
                  <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-[3px] border border-[#12B76A] bg-[#12B76A]/20" /> Available — click for details</span>
                  <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-[3px] border border-[#F59E0B] bg-[#F59E0B]/20" /> Reserved</span>
                  <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-[3px] border border-line bg-bg-soft" /> Occupied</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <UnitModal unit={open} all={units} onClose={() => setOpen(null)} />
    </div>
  );
}

function UnitCard({ u, all, onOpen }: { u: Unit; all: Unit[]; onOpen: () => void }) {
  const service = u.area * u.serviceRate;
  return (
    <button onClick={onOpen} className="card card-hover group block w-full overflow-hidden text-start">
      <div className="relative aspect-[5/3] bg-bg-soft p-3">
        <MiniLocator unit={u} all={all} />
        <span className={cn("absolute start-3 top-3 pill", u.status === "vacant" ? "pill-ok" : "pill-warn")}>{u.status === "vacant" ? "Available" : "Reserved"}</span>
        <span className="absolute end-3 top-3 rounded-[4px] bg-ink px-2 py-0.5 font-display text-[13px] font-semibold text-bg">L{u.floor}</span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-[24px] font-semibold uppercase leading-none text-ink">{u.code}</p>
            <p className="mt-1 text-[12.5px] text-ink-muted">
              {FLOOR[u.floor].name} · {FLOOR[u.floor].theme}
            </p>
          </div>
          <span className="text-end">
            <span className="block text-[20px] font-bold tabular text-ink">{money(u.rent)}</span>
            <span className="text-[11.5px] text-ink-muted">per month</span>
          </span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-[12px]">
          <Spec icon={<Ruler size={14} />} v={`${u.area} ft²`} />
          <Spec icon={<CornersOut size={14} />} v={{ atrium: "Atrium", corridor: "Corridor", corner: "Corner" }[u.frontage]} />
          <Spec icon={<CalendarBlank size={14} />} v={fmtDate(u.availableFrom).replace(/ \d{4}$/, "")} />
        </div>
        <p className="mt-3 text-[12.5px] text-ink-muted">+ service charge {money(service)}/mo · ≈ {money(u.rent / u.area)}/ft²</p>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          <span className="flex -space-x-1">
            {u.suitedFor.slice(0, 4).map((c) => (
              <span key={c} className="h-3 w-3 rounded-full ring-2 ring-surface" style={{ background: CAT[c].color }} title={CAT[c].label} />
            ))}
          </span>
          <span className="flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.08em] text-accent-text">
            Details & enquire <ArrowRight size={13} className="transition group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </button>
  );
}
const Spec = ({ icon, v }: { icon: React.ReactNode; v: string }) => (
  <span className="flex items-center gap-1 truncate rounded-[6px] bg-bg-soft px-2 py-1.5 text-ink">
    <span className="text-accent">{icon}</span>
    <span className="truncate">{v}</span>
  </span>
);

function UnitModal({ unit, all, onClose }: { unit: Unit | null; all: Unit[]; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", business: "", category: "" as ShopCategory | "", message: "" });
  const [sent, setSent] = useState(false);
  const u = unit;
  const close = () => {
    onClose();
    setTimeout(() => setSent(false), 300);
  };
  const service = u ? u.area * u.serviceRate : 0;
  const utilities = u ? Math.round(u.area * 1.8 * 14 + 1800) : 0;
  return (
    <Modal open={!!u} onClose={close} size="lg" title={u ? `Shop ${u.code} · ${FLOOR[u.floor].theme}` : ""} sub={u ? `${u.area} sq ft · ${FRONT[u.frontage]} · ${u.status === "vacant" ? `available from ${fmtDate(u.availableFrom)}` : "reserved"}` : ""}>
      {u && (
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <div className="aspect-[5/3] rounded-[10px] bg-bg-soft p-3">
              <MiniLocator unit={u} all={all} />
            </div>
            {u.note && (
              <p className="mt-3 flex items-center gap-2 rounded-[8px] bg-bg-tint px-3 py-2 text-[13px] text-accent-text">
                <Sparkle size={15} weight="fill" /> {u.note}
              </p>
            )}
            <p className="meta-label mb-2 mt-5">Monthly cost estimate</p>
            <div className="space-y-1.5 rounded-[10px] border border-line p-4 text-[14px]">
              <Line l="Base rent" v={money(u.rent)} />
              <Line l={`Service charge (${u.area} ft² × ৳${u.serviceRate})`} v={money(service)} />
              <Line l="Utilities (est.)" v={money(utilities)} muted />
              <div className="flex justify-between border-t border-line pt-2 font-semibold text-ink">
                <span>Total per month</span>
                <span className="tabular">{money(u.rent + service + utilities)}</span>
              </div>
              <Line l="Security deposit (3 months' rent)" v={money(u.rent * 3)} muted />
            </div>
            <p className="meta-label mb-2 mt-5">Best suited for</p>
            <div className="flex flex-wrap gap-1.5">
              {u.suitedFor.map((c) => (
                <span key={c} className="chip !h-8 !cursor-default !text-[12px]">
                  <span className="h-2 w-2 rounded-full" style={{ background: CAT[c].color }} /> {CAT[c].label}
                </span>
              ))}
            </div>
          </div>
          <div>
            {u.status !== "vacant" ? (
              <Empty icon={<CalendarBlank size={24} />} title="This unit is reserved" sub="Leave your details on any available unit and we'll tell you if it frees up." />
            ) : sent ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ ease: EASE }} className="flex h-full flex-col items-center justify-center rounded-[12px] bg-ok-bg p-8 text-center">
                <CheckCircle size={48} weight="fill" className="text-[#12B76A]" />
                <p className="mt-3 text-[18px] font-semibold text-ink">Enquiry sent!</p>
                <p className="mt-1 text-[14px] text-ink-muted">The leasing team will call {form.phone} within one working day to arrange a viewing of {u.code}.</p>
              </motion.div>
            ) : (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!form.name || !form.phone || !form.business) return toast.error("Name, phone and business name are required.");
                  db.enquiries.create({ unitId: u.id, name: form.name, phone: form.phone, email: form.email, business: form.business, category: (form.category || u.suitedFor[0]) as ShopCategory, message: form.message, status: "new" });
                  setSent(true);
                  toast.success("Enquiry sent to the leasing team");
                }}
              >
                <p className="text-[16px] font-semibold text-ink">Book a viewing</p>
                <div className="grid grid-cols-2 gap-3">
                  <input className="field" placeholder="Your name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <input className="field" placeholder="Mobile *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <input className="field" placeholder="Business / brand name *" value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <input className="field" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  <select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ShopCategory })}>
                    <option value="">Business type</option>
                    {u.suitedFor.map((c) => (
                      <option key={c} value={c}>
                        {CAT[c].label}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea className="field" rows={3} placeholder="Anything we should know? (lease length, fit-out plans…)" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                <button className="btn btn-primary w-full">
                  Send enquiry <ArrowRight size={16} weight="bold" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
const Line = ({ l, v, muted }: { l: string; v: string; muted?: boolean }) => (
  <div className={cn("flex justify-between gap-4", muted ? "text-ink-muted" : "text-ink-body")}>
    <span>{l}</span>
    <span className="tabular">{v}</span>
  </div>
);

"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
  Bell, Buildings, ChartPieSlice, ClipboardText, Globe, List, Moon, Package, Receipt, SidebarSimple, SignOut, Storefront, Sun, Users, UserCircle, ArrowCounterClockwise, X, type Icon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { db, resetDemo, useHydrated, useSession } from "@/lib/db";
import { billState } from "@/lib/billing";
import { cn, money, timeAgo } from "@/lib/utils";
import { Logo } from "../site/Logo";
import { EASE } from "../motion";
import { ShopLogo, useEsc } from "../ui";

interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  badge?: "orders" | "bills" | "verify" | "enquiries";
}
const ADMIN_NAV: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/dashboard", label: "Dashboard", icon: ChartPieSlice }] },
  {
    title: "Mall",
    items: [
      { href: "/dashboard/tenants", label: "Tenants", icon: Users },
      { href: "/dashboard/facility", label: "Facility & billing", icon: Receipt, badge: "verify" },
      { href: "/dashboard/spaces", label: "Spaces & leasing", icon: Buildings, badge: "enquiries" },
    ],
  },
  {
    title: "Marketplace",
    items: [
      { href: "/dashboard/products", label: "All products", icon: Package },
      { href: "/dashboard/orders", label: "All orders", icon: ClipboardText },
    ],
  },
];
const SHOP_NAV: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/dashboard", label: "Dashboard", icon: ChartPieSlice }] },
  {
    title: "Marketplace",
    items: [
      { href: "/dashboard/products", label: "My products", icon: Package },
      { href: "/dashboard/orders", label: "Orders", icon: ClipboardText, badge: "orders" },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/dashboard/billing", label: "Bills & payments", icon: Receipt, badge: "bills" },
      { href: "/dashboard/profile", label: "Shop profile", icon: Storefront },
    ],
  },
];

function useBadges() {
  const role = useSession((s) => s.role);
  const shopId = useSession((s) => s.shopId);
  const orders = db.orders.use();
  const bills = db.bills.use();
  const enquiries = db.enquiries.use();
  return useMemo(() => {
    if (role === "admin")
      return {
        verify: bills.filter((b) => b.status === "submitted").length,
        enquiries: enquiries.filter((e) => e.status === "new").length,
        orders: 0,
        bills: 0,
      };
    return {
      orders: orders.filter((o) => o.shopId === shopId && o.status === "new").length,
      bills: bills.filter((b) => b.shopId === shopId && ["due", "overdue"].includes(billState(b))).length,
      verify: 0,
      enquiries: 0,
    };
  }, [role, shopId, orders, bills, enquiries]);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useHydrated();
  const role = useSession((s) => s.role);
  const shopId = useSession((s) => s.shopId);
  const collapsed = useSession((s) => s.collapsed);
  const setCollapsed = useSession((s) => s.setCollapsed);
  const signOut = useSession((s) => s.signOut);
  const shops = db.shops.use();
  const shop = shops.find((s) => s.id === shopId);
  const [mobile, setMobile] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const badges = useBadges();
  useEsc(mobile, () => setMobile(false));

  useEffect(() => {
    if (hydrated && !role) router.replace("/sign-in");
  }, [hydrated, role, router]);
  useEffect(() => setMobile(false), [pathname]);

  if (!hydrated || !role)
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="h-8 w-8 rounded-full border-2 border-line border-t-accent" />
      </div>
    );

  const nav = role === "admin" ? ADMIN_NAV : SHOP_NAV;
  const isActive = (href: string) => (href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href));

  const sidebar = (isMobile: boolean) => {
    const c = collapsed && !isMobile;
    return (
      <div className="flex h-full flex-col">
        <div className={cn("flex h-16 shrink-0 items-center border-b border-line", c ? "justify-center px-2" : "px-5")}>
          <Link href="/" title="Website">
            <Logo compact={c} tagline={false} />
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {nav.map((g) => (
            <div key={g.title} className="mb-5">
              {c ? <div className="mx-auto mb-2 h-px w-6 bg-line" /> : <p className="mb-1.5 px-3 text-[11.5px] font-medium uppercase tracking-[0.1em] text-ink-muted">{g.title}</p>}
              <ul className="space-y-0.5">
                {g.items.map((it) => {
                  const on = isActive(it.href);
                  const n = it.badge ? badges[it.badge] : 0;
                  const tone = it.badge === "bills" ? "bad" : "warn";
                  return (
                    <li key={it.href}>
                      <Link href={it.href} title={c ? it.label : undefined} className={cn("relative flex h-10 items-center gap-3 rounded-[8px] text-[14px] font-medium transition-colors", c ? "justify-center" : "px-3", on ? "text-accent-text" : "text-ink-body hover:bg-bg-soft hover:text-ink")}>
                        {on && <motion.span layoutId={`nav-on-${isMobile}`} className="absolute inset-0 rounded-[8px] bg-bg-tint" transition={{ duration: 0.25, ease: EASE }} />}
                        {on && !c && <motion.span layoutId={`nav-bar-${isMobile}`} className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-accent" />}
                        <it.icon size={19} weight={on ? "fill" : "regular"} className="relative shrink-0" />
                        {!c && <span className="relative flex-1 truncate">{it.label}</span>}
                        {n > 0 &&
                          (c ? (
                            <span className={cn("absolute end-1.5 top-1.5 h-2 w-2 rounded-full", tone === "bad" ? "bg-[var(--bad)]" : "bg-[#F59E0B]")} />
                          ) : (
                            <span className={cn("relative grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-semibold", tone === "bad" ? "bg-bad-bg text-bad-ink" : "bg-warn-bg text-warn-ink")}>{n}</span>
                          ))}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-line p-3">
          <Link href={role === "shop" && shop ? `/shops/${shop.id}` : "/"} className={cn("flex h-10 items-center gap-2 rounded-[8px] bg-accent text-[13.5px] font-medium text-white shadow-[0_6px_16px_-8px_var(--accent-glow)] transition hover:bg-accent-hover", c ? "justify-center" : "px-3")}>
            <Globe size={18} />
            {!c && (role === "shop" ? "View my store page" : "View website")}
          </Link>
          {!isMobile && (
            <button onClick={() => setCollapsed(!collapsed)} className={cn("mt-2 flex h-9 w-full items-center gap-2 rounded-[8px] text-[13px] text-ink-muted transition hover:bg-bg-soft hover:text-ink", c ? "justify-center" : "px-3")}>
              <SidebarSimple size={18} /> {!c && "Collapse"}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="dash flex min-h-screen text-ink-body">
      <aside className={cn("sticky top-0 hidden h-screen shrink-0 border-e border-line bg-surface transition-[width] duration-300 lg:block", collapsed ? "w-[72px]" : "w-[248px]")}>{sidebar(false)}</aside>

      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobile(false)} />
            <motion.aside className="absolute inset-y-0 start-0 w-[272px] bg-surface" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.35, ease: EASE }}>
              {sidebar(true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur-xl md:px-6">
          <button onClick={() => setMobile(true)} className="grid h-9 w-9 place-items-center rounded-[8px] hover:bg-bg-soft lg:hidden" aria-label="Menu">
            <List size={20} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-ink">{role === "admin" ? "Bashundhara City · Mall administration" : shop?.name}</p>
            <p className="truncate text-[12px] text-ink-muted">{role === "admin" ? "Signed in as BTCL admin" : shop ? `Shop ${shop.unitId} · Level ${shop.floor}` : ""}</p>
          </div>
          <Notifications />
          <button onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} className="grid h-9 w-9 place-items-center rounded-[8px] text-ink-body hover:bg-bg-soft" aria-label="Theme">
            {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <UserMenu
            label={role === "admin" ? "Admin" : (shop?.owner ?? "Owner")}
            avatar={role === "shop" && shop ? <ShopLogo shop={shop} size={32} /> : <UserCircle size={32} weight="fill" className="text-ink-muted" />}
            onSignOut={() => {
              signOut();
              router.push("/sign-in");
            }}
          />
        </header>
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="mx-auto max-w-[1400px]">
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

function UserMenu({ label, avatar, onSignOut }: { label: string; avatar: React.ReactNode; onSignOut: () => void }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full p-0.5 pe-3 transition hover:bg-bg-soft">
        {avatar}
        <span className="hidden max-w-[140px] truncate text-[13px] font-medium text-ink sm:block">{label}</span>
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} className="absolute end-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-[10px] border border-line bg-surface p-1 shadow-[var(--shadow-pop)]">
              <button onClick={() => router.push("/sign-in")} className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-[13.5px] text-ink hover:bg-bg-soft">
                <Users size={16} /> Switch account
              </button>
              <button
                onClick={() => {
                  if (confirm("Reset all demo data to the original sample? Your changes will be lost.")) {
                    resetDemo();
                    toast.success("Demo data reset");
                  }
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-[13.5px] text-ink hover:bg-bg-soft"
              >
                <ArrowCounterClockwise size={16} /> Reset demo data
              </button>
              <div className="my-1 h-px bg-line" />
              <button onClick={onSignOut} className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-[13.5px] text-bad-ink hover:bg-bad-bg">
                <SignOut size={16} /> Sign out
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function Notifications() {
  const [open, setOpen] = useState(false);
  const role = useSession((s) => s.role);
  const shopId = useSession((s) => s.shopId);
  const orders = db.orders.use();
  const bills = db.bills.use();
  const enquiries = db.enquiries.use();
  const shops = db.shops.use();
  const items = useMemo(() => {
    const name = (id: string) => shops.find((s) => s.id === id)?.name ?? "";
    if (role === "admin") {
      const subm = bills.filter((b) => b.status === "submitted").sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));
      return [
        ...subm.slice(0, 6).map((b) => ({ id: b.id, href: "/dashboard/facility?status=submitted", tone: "warn", title: `${name(b.shopId)} paid ${money(b.amount)}`, sub: `${b.payment?.method ?? ""} · ${b.code} — confirm it`, at: b.submittedAt ?? b.createdAt })),
        ...enquiries.filter((e) => e.status === "new").map((e) => ({ id: e.id, href: "/dashboard/spaces", tone: "info", title: `Leasing enquiry for ${e.unitId}`, sub: `${e.business} · ${e.name}`, at: e.createdAt })),
      ];
    }
    return [
      ...orders.filter((o) => o.shopId === shopId && o.status === "new").map((o) => ({ id: o.id, href: "/dashboard/orders", tone: "warn", title: `New order ${o.code}`, sub: `${o.customer.name} · ${money(o.total)}`, at: o.createdAt })),
      ...bills.filter((b) => b.shopId === shopId && billState(b) === "overdue").map((b) => ({ id: b.id, href: "/dashboard/billing", tone: "bad", title: `Overdue: ${b.code}`, sub: `${money(b.amount)} was due ${b.dueDate}`, at: b.dueDate })),
    ];
  }, [role, shopId, orders, bills, enquiries, shops]);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative grid h-9 w-9 place-items-center rounded-[8px] text-ink-body hover:bg-bg-soft" aria-label="Notifications">
        <Bell size={19} />
        {items.length > 0 && <span className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-accent ring-2 ring-surface" />}
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute end-0 top-full z-50 mt-2 w-[340px] overflow-hidden rounded-[12px] border border-line bg-surface shadow-[var(--shadow-pop)]">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <p className="text-[14px] font-semibold text-ink">Notifications</p>
                <button onClick={() => setOpen(false)} className="text-ink-muted">
                  <X size={15} />
                </button>
              </div>
              <ul className="max-h-[60vh] overflow-y-auto">
                {items.length === 0 && <li className="px-4 py-8 text-center text-[13px] text-ink-muted">You&apos;re all caught up.</li>}
                {items.map((n) => (
                  <li key={n.id}>
                    <Link href={n.href} onClick={() => setOpen(false)} className="flex gap-3 border-b border-line px-4 py-3 last:border-0 hover:bg-bg-soft">
                      <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.tone === "bad" ? "bg-[var(--bad)]" : n.tone === "warn" ? "bg-[#F59E0B]" : "bg-[#2E90FA]")} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium text-ink">{n.title}</span>
                        <span className="block truncate text-[12px] text-ink-muted">{n.sub}</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-ink-muted">{n.at.length > 10 ? timeAgo(n.at) : ""}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Pages only one role may open. */
export function RoleGate({ role, children }: { role: "admin" | "shop"; children: React.ReactNode }) {
  const r = useSession((s) => s.role);
  if (r !== role)
    return (
      <div className="dash-card p-10 text-center">
        <p className="text-[16px] font-semibold text-ink">This page is for {role === "admin" ? "mall admins" : "shop owners"}.</p>
        <Link href="/dashboard" className="mt-3 inline-block text-[13.5px] font-semibold text-accent-text">
          Back to dashboard
        </Link>
      </div>
    );
  return <>{children}</>;
}

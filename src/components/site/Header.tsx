"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, EnvelopeSimple, List, MagnifyingGlass, Moon, Phone, ShoppingBag, Sun, X } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { MALL } from "@/lib/catalog";
import { useCart, useHydrated, useSession } from "@/lib/db";
import { HOLIDAY_LABEL, HOURS_LABEL, dhakaDay, openStatus } from "@/lib/hours";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { SearchOverlay } from "./SearchOverlay";
import { useFocusTrap } from "./kit";
import { EASE } from "../motion";
import { useEsc, useScrollLock } from "../ui";

const NAV = [
  { href: "/directory", label: "Directory" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/offers", label: "Offers" },
  { href: "/visit", label: "Plan your visit" },
  { href: "/about", label: "About" },
];
const MORE = [
  { href: "/rent", label: "Rent a space" },
  { href: "/contact", label: "Contact" },
];

function useMallStatus() {
  const [status, setStatus] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    const tick = () => {
      const s = openStatus();
      setStatus({ open: s.open, text: dhakaDay() === MALL.weeklyHoliday ? `Closed today · ${HOLIDAY_LABEL}` : `Open today · ${HOURS_LABEL}` });
    };
    tick();
    const t = setInterval(tick, 60000);
    return () => clearInterval(t);
  }, []);
  return status;
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [utilFocus, setUtilFocus] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const count = useCart((s) => s.lines.reduce((a, l) => a + l.qty, 0));
  const setCartOpen = useCart((s) => s.setOpen);
  const role = useSession((s) => s.role);
  const status = useMallStatus();
  const closeMenu = useCallback(() => setMenu(false), []);
  const closeSearch = useCallback(() => setSearch(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input,textarea,select,[contenteditable]");
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        setMenu(false);
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setMenu(false), [pathname]);

  const dark = hydrated && resolvedTheme === "dark";
  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`) || (href === "/marketplace" && pathname.startsWith("/shops/"));
  const account = role ? { href: "/dashboard", label: "Open dashboard" } : { href: "/sign-in", label: "Shop owner sign in" };

  return (
    <>
      <header
        className={cn(
          "site-header pointer-events-none fixed inset-x-0 top-0 z-50 transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled && !utilFocus && "md:-translate-y-9"
        )}
      >
        {/* utility bar */}
        <div
          className="pointer-events-auto relative hidden h-9 bg-bg-soft text-[12px] text-ink-muted md:block"
          onFocus={(e) => setUtilFocus(e.target.matches(":focus-visible"))}
          onBlur={() => setUtilFocus(false)}
        >
          <div className="container-site flex h-full items-center justify-between">
            <p className="flex items-center gap-2">
              {status && (
                <>
                  <span aria-hidden className={cn("h-2 w-2 rounded-full", status.open ? "bg-ok" : "bg-ink-muted")} />
                  <span>
                    {status.text}
                    <span className="sr-only">{status.open ? " (open now)" : " (closed now)"}</span>
                  </span>
                  <span aria-hidden>·</span>
                </>
              )}
              Panthapath, Dhaka
            </p>
            <div className="flex h-full items-center">
              {MORE.map((n) => (
                <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? "page" : undefined} className={cn("flex h-full items-center px-3 transition-colors hover:text-ink", isActive(n.href) && "text-accent-text")}>
                  {n.label}
                </Link>
              ))}
              <button onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="-me-3 grid h-full w-11 place-items-center transition-colors hover:text-ink">
                {dark ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </div>
          </div>
        </div>

        {/* main bar: 76px, and 64px once scrolled (transform only, never height) */}
        <div className="relative h-[76px]">
          <div aria-hidden className={cn("absolute inset-0 origin-top transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]", scrolled && "scale-y-[0.8422]")}>
            <div className="absolute inset-0 bg-surface/85 backdrop-blur-xl" />
            <div className={cn("absolute inset-0 bg-surface transition-opacity duration-[400ms]", scrolled && "opacity-0")} />
            <div className={cn("absolute inset-0 opacity-0 shadow-[var(--shadow-card)] transition-opacity duration-[400ms]", scrolled && "opacity-50")} />
          </div>
          <div aria-hidden className={cn("absolute inset-x-0 bottom-0 h-px bg-line transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]", scrolled && "-translate-y-3")} />

          <div className={cn("container-site pointer-events-auto relative flex h-full items-center justify-between gap-4 transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]", scrolled && "-translate-y-1.5")}>
            <Link href="/" aria-label="Bashundhara City home" className="shrink-0">
              <Logo className="max-sm:gap-2" tagline={false} />
            </Link>

            <nav className="hidden h-full items-center gap-5 lg:flex xl:gap-8" aria-label="Main">
              {NAV.map((n) => {
                const on = isActive(n.href);
                return (
                  <Link key={n.href} href={n.href} data-active={on} aria-current={on ? "page" : undefined} className={cn("aisle-host relative flex h-11 items-center whitespace-nowrap text-[14px] font-medium transition-colors duration-300 hover:text-ink", on ? "text-ink" : "text-ink-body")}>
                    {n.label}
                    <span className="aisle-rule" />
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center">
              <IconBtn onClick={() => setSearch(true)} label="Search shops and products">
                <MagnifyingGlass size={20} />
              </IconBtn>
              <IconBtn onClick={() => setCartOpen(true)} label={hydrated && count > 0 ? `Open bag, ${count} item${count === 1 ? "" : "s"}` : "Open bag"}>
                <ShoppingBag size={20} />
                <AnimatePresence>
                  {hydrated && count > 0 && (
                    <motion.span key={count} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="absolute end-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-on-accent">
                      {count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </IconBtn>
              <Link href={account.href} className="ms-2 hidden h-11 items-center whitespace-nowrap text-[14px] font-medium text-ink-body transition-colors hover:text-accent-text lg:flex">
                {account.label}
              </Link>
              <IconBtn onClick={() => setMenu(true)} label="Open menu" className="-me-2.5 lg:hidden" expanded={menu}>
                <List size={24} />
              </IconBtn>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={menu} onClose={closeMenu} isActive={isActive} account={account} dark={dark} toggleTheme={toggleTheme} status={status} />
      <SearchOverlay open={search} onClose={closeSearch} />
    </>
  );
}

function MobileMenu({
  open,
  onClose,
  isActive,
  account,
  dark,
  toggleTheme,
  status,
}: {
  open: boolean;
  onClose: () => void;
  isActive: (href: string) => boolean;
  account: { href: string; label: string };
  dark: boolean;
  toggleTheme: () => void;
  status: { open: boolean; text: string } | null;
}) {
  const ref = useFocusTrap<HTMLDivElement>(open);
  useScrollLock(open);
  useEsc(open, onClose);
  // the sheet only exists below lg, so don't leave the page locked after a resize
  useEffect(() => {
    if (!open) return;
    const m = window.matchMedia("(min-width: 1024px)");
    m.addEventListener("change", onClose);
    return () => m.removeEventListener("change", onClose);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain bg-surface lg:hidden"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <div className="container-site flex h-[76px] w-full shrink-0 items-center justify-between border-b border-line">
            <Logo className="max-sm:gap-2" tagline={false} />
            <IconBtn onClick={onClose} label="Close menu" className="-me-2.5">
              <X size={24} />
            </IconBtn>
          </div>
          <nav aria-label="Mobile" className="container-site w-full flex-1 py-5">
            {[...NAV, ...MORE].map((n, i) => (
              <motion.div key={n.href} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.1 + i * 0.05, ease: EASE }}>
                <Link href={n.href} onClick={onClose} aria-current={isActive(n.href) ? "page" : undefined} className={cn("flex min-h-[52px] items-center gap-4 font-display text-[28px] font-semibold uppercase leading-tight", isActive(n.href) ? "text-ink" : "text-ink-body")}>
                  {n.label}
                  {isActive(n.href) && (
                    <span aria-hidden className="flex w-10 items-center">
                      <span className="h-[2px] flex-1 bg-accent" />
                      <span className="h-1.5 w-1.5 bg-accent" />
                    </span>
                  )}
                </Link>
              </motion.div>
            ))}
          </nav>
          <div className="container-site w-full border-t border-line bg-bg-soft py-5 text-[15px] text-ink-body">
            <p className="flex min-h-11 items-center gap-3">
              <Clock size={18} className="text-accent" aria-hidden /> {status?.text ?? HOURS_LABEL}
            </p>
            <a href={`tel:${MALL.phone.replace(/[^+\d]/g, "")}`} className="flex min-h-11 items-center gap-3">
              <Phone size={18} className="text-accent" aria-hidden /> {MALL.phone}
            </a>
            <a href={`mailto:${MALL.email}`} className="flex min-h-11 items-center gap-3">
              <EnvelopeSimple size={18} className="text-accent" aria-hidden /> {MALL.email}
            </a>
            <div className="mt-4 flex gap-3">
              <Link href={account.href} className="cta cta-secondary flex-1">
                {account.label}
              </Link>
              <button onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="cta cta-secondary !px-4">
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function IconBtn({ children, onClick, label, className, expanded }: { children: React.ReactNode; onClick: () => void; label: string; className?: string; expanded?: boolean }) {
  return (
    <button onClick={onClick} aria-label={label} aria-expanded={expanded} className={cn("relative grid h-11 w-11 place-items-center rounded-[4px] text-ink transition-colors hover:bg-bg-soft hover:text-accent-text", className)}>
      {children}
    </button>
  );
}

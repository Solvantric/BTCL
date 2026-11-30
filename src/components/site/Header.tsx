"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, List, MagnifyingGlass, Moon, ShoppingBag, SignIn, SquaresFour, Sun, X } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { useCart, useHydrated, useSession } from "@/lib/db";
import { cn } from "@/lib/utils";
import { openStatus } from "@/lib/hours";
import { Logo } from "./Logo";
import { SearchOverlay } from "./SearchOverlay";
import { EASE } from "../motion";
import { useScrollLock } from "../ui";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/directory", label: "Floor Map" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/offers", label: "Offers" },
  { href: "/rent", label: "Rent a Space" },
  { href: "/visit", label: "Plan Your Visit" },
];

export function Header() {
  const pathname = usePathname();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const count = useCart((s) => s.lines.reduce((a, l) => a + l.qty, 0));
  const setCartOpen = useCart((s) => s.setOpen);
  const role = useSession((s) => s.role);
  const [status, setStatus] = useState<ReturnType<typeof openStatus> | null>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  useScrollLock(menu);

  useEffect(() => {
    setStatus(openStatus());
    const t = setInterval(() => setStatus(openStatus()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 400 && y > last + 4) setHidden(true);
      else if (y < last - 4 || y < 400) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === "/" && !(e.target as HTMLElement).closest("input,textarea")) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setMenu(false), [pathname]);

  const light = overHero && !scrolled && !menu;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <motion.div id="scroll-progress" style={{ scaleX: progress }} />
      <motion.header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background,border-color,box-shadow] duration-500",
          light ? "border-b border-white/10 bg-transparent" : "border-b border-line bg-bg/85 backdrop-blur-xl"
        )}
        animate={{ y: hidden && !menu ? -110 : 0 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {/* utility bar */}
        <div className={cn("hidden overflow-hidden transition-all duration-500 md:block", scrolled ? "max-h-0 opacity-0" : "max-h-10 opacity-100")}>
          <div className={cn("container-site flex h-9 items-center justify-between text-[12.5px]", light ? "text-white/80" : "text-ink-muted")}>
            <div className="flex items-center gap-5">
              {status && (
                <span className="flex items-center gap-2">
                  <span className={cn("relative flex h-2 w-2")}>
                    {status.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#12B76A] opacity-70" />}
                    <span className={cn("relative inline-flex h-2 w-2 rounded-full", status.open ? "bg-[#12B76A]" : "bg-[#F59E0B]")} />
                  </span>
                  <b className={light ? "text-white" : "text-ink"}>{status.label}</b> · {status.sub}
                </span>
              )}
              <span className="hidden lg:inline">Panthapath, Dhaka · Weekly holiday: Tuesday</span>
            </div>
            <div className="flex items-center gap-5">
              <Link href="/rent" className="underline-grow hover:text-accent">Leasing enquiries</Link>
              <Link href={role ? "/dashboard" : "/sign-in"} className="underline-grow hover:text-accent">
                {role ? "Open dashboard" : "Shop owner login"}
              </Link>
            </div>
          </div>
        </div>

        <div className={cn("container-site flex items-center justify-between gap-6 transition-[height] duration-500", scrolled ? "h-[68px]" : "h-[80px]")}>
          <Link href="/" aria-label="Bashundhara City home" className="shrink-0">
            <Logo light={light} />
          </Link>

          <nav className="hidden items-center gap-6 xl:flex" aria-label="Main">
            {NAV.slice(1).map((n) => (
              <Link
                key={n.href}
                href={n.href}
                data-active={isActive(n.href)}
                className={cn("underline-grow whitespace-nowrap text-[14px] font-medium transition-colors", light ? "text-white hover:text-white" : isActive(n.href) ? "text-accent-text" : "text-ink hover:text-accent-text")}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button
              onClick={() => setSearch(true)}
              className={cn(
                "hidden h-10 items-center gap-2 rounded-full border px-4 text-[13px] transition md:flex",
                light ? "border-white/30 bg-white/10 text-white/85 backdrop-blur hover:bg-white/20" : "border-line bg-bg-soft text-ink-muted hover:border-ink-muted"
              )}
            >
              <MagnifyingGlass size={16} />
              <span className="hidden whitespace-nowrap 2xl:inline">Search shops & products</span>
              <kbd className={cn("hidden rounded border px-1.5 text-[10.5px] lg:inline 2xl:ms-2", light ? "border-white/30" : "border-line bg-surface")}>⌘K</kbd>
            </button>
            <IconBtn light={light} onClick={() => setSearch(true)} label="Search" className="md:hidden">
              <MagnifyingGlass size={20} />
            </IconBtn>
            <IconBtn light={light} onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} label="Toggle theme" className="max-sm:hidden">
              {hydrated && resolvedTheme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </IconBtn>
            <IconBtn light={light} onClick={() => setCartOpen(true)} label="Cart">
              <ShoppingBag size={20} />
              <AnimatePresence>
                {hydrated && count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute -end-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10.5px] font-bold text-white"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </IconBtn>
            <Link
              href={role ? "/dashboard" : "/sign-in"}
              className={cn("ms-2 hidden h-10 items-center gap-2 whitespace-nowrap rounded-[4px] px-4 text-[12.5px] font-bold uppercase tracking-[0.06em] transition sm:flex", light ? "bg-white text-black hover:bg-accent hover:text-white" : "bg-ink text-bg hover:bg-accent hover:text-white")}
            >
              {role ? <SquaresFour size={16} weight="bold" /> : <SignIn size={16} weight="bold" />}
              {role ? "Dashboard" : "Sign in"}
            </Link>
            <IconBtn light={light} onClick={() => setMenu((m) => !m)} label="Menu" className="xl:hidden">
              {menu ? <X size={22} /> : <List size={22} />}
            </IconBtn>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-40 bg-bg pt-[80px] xl:hidden" initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.6, ease: EASE }}>
            <div className="container-site flex h-full flex-col overflow-y-auto pb-10 pt-6">
              {NAV.map((n, i) => (
                <motion.div key={n.href} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: EASE }}>
                  <Link href={n.href} className={cn("flex items-center justify-between border-b border-line py-4 font-display text-[30px] uppercase", isActive(n.href) ? "text-accent" : "text-ink")}>
                    {n.label}
                    <ArrowRight size={22} />
                  </Link>
                </motion.div>
              ))}
              <Link href={role ? "/dashboard" : "/sign-in"} className="btn btn-primary mt-8">
                {role ? "Open dashboard" : "Shop owner / admin sign in"}
              </Link>
              <button onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} className="btn btn-secondary mt-3">
                {resolvedTheme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  );
}

function IconBtn({ children, onClick, label, light, className }: { children: React.ReactNode; onClick: () => void; label: string; light: boolean; className?: string }) {
  return (
    <button onClick={onClick} aria-label={label} className={cn("relative grid h-10 w-10 place-items-center rounded-full transition", light ? "text-white hover:bg-white/15" : "text-ink hover:bg-bg-soft", className)}>
      {children}
    </button>
  );
}

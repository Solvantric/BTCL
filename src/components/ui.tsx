"use client";
import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Star, X } from "@phosphor-icons/react";
import type { Shop } from "@/lib/types";
import { cn, initials } from "@/lib/utils";
import { EASE } from "./motion";

export function Stars({ value, size = 13, className, showValue }: { value: number; size?: number; className?: string; showValue?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
          <Star size={size} weight="fill" className="absolute inset-0 text-line" />
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, value - i + 1)) * 100}%` }}>
            <Star size={size} weight="fill" className="text-[#F5A524]" />
          </span>
        </span>
      ))}
      {showValue && <span className="ms-1 text-[12.5px] font-semibold text-ink">{value.toFixed(1)}</span>}
    </span>
  );
}

export function ShopLogo({ shop, size = 44, className }: { shop: Pick<Shop, "name" | "logoBg" | "logo">; size?: number; className?: string }) {
  if (shop.logo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={shop.logo} alt="" className={cn("shrink-0 rounded-[8px] object-cover", className)} style={{ width: size, height: size }} />;
  return (
    <span
      className={cn("grid shrink-0 place-items-center rounded-[8px] font-display font-semibold tracking-wide text-white", className)}
      style={{ width: size, height: size, background: shop.logoBg, fontSize: size * 0.36 }}
    >
      {initials(shop.name)}
    </span>
  );
}

/** Lock page scroll while an overlay is open. */
export function useScrollLock(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [on]);
}

export function useEsc(on: boolean, fn: () => void) {
  useEffect(() => {
    if (!on) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && fn();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [on, fn]);
}

export function Modal({
  open,
  onClose,
  title,
  sub,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  sub?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  useScrollLock(open);
  useEsc(open, onClose);
  const w = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl", xl: "max-w-5xl" }[size];
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            className={cn("relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[16px] bg-surface shadow-[var(--shadow-pop)] sm:rounded-[14px]", w)}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {title && (
              <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
                <div className="min-w-0">
                  <h3 className="text-[17px] font-semibold text-ink">{title}</h3>
                  {sub && <p className="mt-0.5 text-[13px] text-ink-muted">{sub}</p>}
                </div>
                <button onClick={onClose} className="-me-2 grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-muted transition hover:bg-bg-soft hover:text-ink" aria-label="Close">
                  <X size={18} />
                </button>
              </div>
            )}
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface-2 px-6 py-3.5">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Drawer({ open, onClose, children, side = "right", width = "max-w-md", label }: { open: boolean; onClose: () => void; children: React.ReactNode; side?: "right" | "left"; width?: string; label?: string }) {
  useScrollLock(open);
  useEsc(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-label={label}
            className={cn("absolute top-0 flex h-full w-full flex-col bg-surface shadow-[var(--shadow-pop)]", width, side === "right" ? "right-0" : "left-0")}
            initial={{ x: side === "right" ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: side === "right" ? "100%" : "-100%" }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Empty({ icon, title, sub, action, className }: { icon?: React.ReactNode; title: string; sub?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-14 text-center", className)}>
      {icon && <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-bg-soft text-ink-muted">{icon}</div>}
      <p className="text-[16px] font-semibold text-ink">{title}</p>
      {sub && <p className="mt-1 max-w-sm text-[14px] text-ink-muted">{sub}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function QtyStepper({ value, onChange, max = 99, size = "md" }: { value: number; onChange: (v: number) => void; max?: number; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-8" : "h-11";
  return (
    <div className={cn("inline-flex items-center rounded-[8px] border border-line", h)}>
      <button type="button" onClick={() => onChange(Math.max(0, value - 1))} className={cn("grid place-items-center text-ink transition hover:text-accent", size === "sm" ? "w-8" : "w-11")} aria-label="Decrease">
        −
      </button>
      <span className={cn("min-w-8 text-center text-[14px] font-semibold tabular text-ink", size === "sm" && "min-w-6 text-[13px]")}>{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} className={cn("grid place-items-center text-ink transition hover:text-accent disabled:opacity-30", size === "sm" ? "w-8" : "w-11")} aria-label="Increase">
        +
      </button>
    </div>
  );
}

/** Downscale a picked image to a compact JPEG data URL (keeps localStorage small). */
export function fileToDataUrl(file: File, max = 900, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const im = new Image();
      im.onerror = reject;
      im.onload = () => {
        const scale = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = Math.round(im.width * scale);
        c.height = Math.round(im.height * scale);
        const ctx = c.getContext("2d")!;
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(im, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", quality));
      };
      im.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

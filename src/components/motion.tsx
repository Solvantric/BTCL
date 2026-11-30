"use client";
/**
 * Motion primitives — same language as the ICCB site:
 * expo-out easing, masked line reveals, staggered grids, counters, parallax.
 */
import React, { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useScroll, useSpring, useTransform, type HTMLMotionProps, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_PREMIUM: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function FadeUp({ delay = 0, y = 28, className, children, ...rest }: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE_PREMIUM }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Heading whose words slide up from a mask; last line (or `highlight` words) in brand red. */
export function TextReveal({
  text,
  as: Tag = "h2",
  className,
  delay = 0,
  highlightLast = true,
  immediate = false,
}: {
  text: string;
  as?: React.ElementType;
  className?: string;
  delay?: number;
  highlightLast?: boolean;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const show = immediate || inView;
  const lines = text.split("\n");
  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, li) => (
        <span key={li} className="block overflow-hidden pb-[0.06em]">
          {line.split(" ").map((w, wi, arr) => (
            <motion.span
              key={wi}
              className="inline-block"
              style={{ color: highlightLast && li === lines.length - 1 && lines.length > 1 ? "var(--accent)" : undefined }}
              initial={{ y: "110%" }}
              animate={show ? { y: 0 } : {}}
              transition={{ duration: 0.9, delay: delay + li * 0.1 + wi * 0.04, ease: EASE }}
            >
              {w}
              {wi < arr.length - 1 ? " " : ""}
            </motion.span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

const stagger: Variants = { hidden: {}, show: (s: number) => ({ transition: { staggerChildren: s } }) };
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE_PREMIUM } },
};

export function Stagger({ children, className, gap = 0.07 }: { children: React.ReactNode; className?: string; gap?: number }) {
  return (
    <motion.div className={className} variants={stagger} custom={gap} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-8% 0px" }}>
      {children}
    </motion.div>
  );
}
export function StaggerItem({ children, className, ...rest }: HTMLMotionProps<"div">) {
  return (
    <motion.div className={className} variants={staggerItem} {...rest}>
      {children}
    </motion.div>
  );
}

/** Number that counts up when scrolled into view. */
export function Counter({ value, prefix = "", suffix = "", className, duration = 1.8 }: { value: number; prefix?: string; suffix?: string; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, value, { duration, ease: EASE, onUpdate: (x) => setV(x) });
    return () => c.stop();
  }, [inView, value, duration]);
  return (
    <span ref={ref} className={cn("tabular", className)}>
      {prefix}
      {Math.round(v).toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/** Image that drifts slower than the page while scrolling. */
export function Parallax({ src, alt, className, strength = 60 }: { src: string; alt: string; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.img src={src} alt={alt} style={{ y, scale: 1.18 }} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
    </div>
  );
}

/** Image that unveils with a red wipe. */
export function RevealImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
        initial={{ scale: 1.25 }}
        animate={inView ? { scale: 1 } : {}}
        transition={{ duration: 1.6, ease: EASE }}
      />
      <motion.div className="absolute inset-0 origin-right bg-accent" initial={{ scaleX: 1 }} animate={inView ? { scaleX: 0 } : {}} transition={{ duration: 1.1, ease: EASE, delay: 0.1 }} />
    </div>
  );
}

/** Element that leans toward the cursor. */
export function Magnetic({ children, className, strength = 0.25 }: { children: React.ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 }),
    sy = useSpring(y, { stiffness: 200, damping: 15 });
  return (
    <motion.div
      ref={ref}
      className={cn("inline-block", className)}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** 3D tilt card following the cursor. */
export function Tilt({ children, className, max = 8 }: { children: React.ReactNode; className?: string; max?: number }) {
  const rx = useMotionValue(0),
    ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 150, damping: 18 }),
    sry = useSpring(ry, { stiffness: 150, damping: 18 });
  return (
    <motion.div
      className={className}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, sub, className, align = "left", action }: { eyebrow: string; title: string; sub?: string; className?: string; align?: "left" | "center"; action?: React.ReactNode }) {
  return (
    <div className={cn("mb-10 flex flex-col gap-6 md:mb-14", align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between", className)}>
      <div className={cn(align === "center" && "flex flex-col items-center")}>
        <FadeUp>
          <span className="text-eyebrow">{eyebrow}</span>
        </FadeUp>
        <TextReveal text={title} className="text-display mt-4 text-[clamp(2rem,4.6vw,4rem)]" />
        {sub && (
          <FadeUp delay={0.15}>
            <p className={cn("mt-4 max-w-xl text-[16.5px] text-ink-muted", align === "center" && "mx-auto")}>{sub}</p>
          </FadeUp>
        )}
      </div>
      {action && <FadeUp delay={0.2}>{action}</FadeUp>}
    </div>
  );
}

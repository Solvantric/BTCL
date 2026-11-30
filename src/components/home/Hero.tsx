"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, MagnifyingGlass, MapTrifold, Storefront } from "@phosphor-icons/react";
import { cn, img, unsplash } from "@/lib/utils";
import { EASE } from "../motion";

const SLIDES = [
  { src: unsplash("1519567241046-7f570eee3ce6"), lines: ["Dhaka's iconic"], hl: "shopping destination", sub: "Five levels of fashion, jewellery, tech, food and entertainment on Panthapath." },
  { src: unsplash("1441984904996-e0b6ba687e04"), lines: ["Every store,"], hl: "one search away", sub: "Find any shop floor by floor, or order online from mall stores and pick up in minutes." },
  { src: unsplash("1441986300917-64674bd600d8"), lines: ["Shop the mall"], hl: "from anywhere", sub: "Compare prices across shops, add to bag and collect at the counter — or get it delivered." },
  { src: unsplash("1481437156560-3205f6a55735"), lines: ["Open your store"], hl: "at the heart of Dhaka", sub: "See live vacant spaces with rent, size and location — and book a viewing today." },
];
const MS = 6500;

export function Hero() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mode, setMode] = useState<"products" | "shops">("products");
  const [q, setQ] = useState("");
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 220]);
  const fade = useTransform(scrollY, [0, 500], [1, 0]);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((x) => (x + 1) % SLIDES.length), MS);
    return () => clearTimeout(t);
  }, [i, paused]);

  const s = SLIDES[i];
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    router.push(mode === "products" ? `/marketplace${v ? `?q=${encodeURIComponent(v)}` : ""}` : `/directory${v ? `?q=${encodeURIComponent(v)}` : ""}`);
  };

  return (
    <section className="relative h-[100svh] min-h-[680px] overflow-hidden bg-bg-deep text-white">
      <motion.div style={{ y }} className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div key={i} className="absolute inset-0" initial={{ clipPath: "inset(0 0 0 100%)" }} animate={{ clipPath: "inset(0 0 0 0%)" }} exit={{ opacity: 0.6 }} transition={{ duration: 1.2, ease: EASE }}>
            <motion.img src={img(s.src, 2400)} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.18 }} animate={{ scale: 1.02 }} transition={{ duration: MS / 1000 + 1.5, ease: "linear" }} />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,14,.65)_0%,rgba(10,10,14,.25)_40%,rgba(10,10,14,.85)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_60%,rgba(235,33,39,.22),transparent_55%)]" />
      </motion.div>

      <motion.div style={{ opacity: fade }} className="container-site relative z-10 flex h-full flex-col justify-end pb-28 pt-40 md:justify-center md:pb-24">
        <AnimatePresence mode="wait">
          <motion.div key={i} className="max-w-4xl" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <motion.span className="text-eyebrow !text-white/90" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EASE }}>
              Bashundhara City · Panthapath
            </motion.span>
            <h1 className="text-hero mt-5 !text-white">
              {s.lines.map((l, li) => (
                <span key={li} className="block overflow-hidden">
                  <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} exit={{ y: "-105%" }} transition={{ duration: 0.9, delay: 0.1 + li * 0.1, ease: EASE }}>
                    {l}
                  </motion.span>
                </span>
              ))}
              <span className="block overflow-hidden">
                <motion.span className="block text-accent" initial={{ y: "105%" }} animate={{ y: 0 }} exit={{ y: "-105%" }} transition={{ duration: 0.9, delay: 0.25, ease: EASE }}>
                  {s.hl}
                </motion.span>
              </span>
            </h1>
            <motion.p className="mt-6 max-w-xl text-[17px] text-white/80 md:text-[18px]" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, delay: 0.4, ease: EASE }}>
              {s.sub}
            </motion.p>
          </motion.div>
        </AnimatePresence>

        {/* search */}
        <motion.form onSubmit={submit} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.6, ease: EASE }} className="mt-9 w-full max-w-2xl">
          <div className="mb-2 flex gap-1">
            {(
              [
                ["products", "Products", Storefront],
                ["shops", "Find a shop", MapTrifold],
              ] as const
            ).map(([k, l, I]) => (
              <button type="button" key={k} onClick={() => setMode(k)} className={cn("relative flex items-center gap-2 rounded-t-[6px] px-4 py-2 text-[13px] font-semibold transition", mode === k ? "text-black" : "text-white/75 hover:text-white")}>
                {mode === k && <motion.span layoutId="hero-tab" className="absolute inset-0 rounded-t-[6px] bg-white" transition={{ duration: 0.35, ease: EASE }} />}
                <I size={16} className="relative" weight={mode === k ? "fill" : "regular"} />
                <span className="relative">{l}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 rounded-[8px] rounded-tl-none bg-white p-2 shadow-2xl">
            <MagnifyingGlass size={22} className="ms-3 shrink-0 text-accent" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={mode === "products" ? "Try “sunglasses”, “jamdani saree”, “smartwatch”…" : "Search a shop name, e.g. “Swarna”, “Kacchi”…"}
              className="h-12 min-w-0 flex-1 bg-transparent text-[16px] text-black outline-none placeholder:text-black/40"
            />
            <button className="btn btn-primary !h-12 shrink-0 !px-5 sm:!px-7">
              <span className="hidden sm:inline">Search</span>
              <ArrowRight size={18} weight="bold" />
            </button>
          </div>
        </motion.form>
      </motion.div>

      {/* slide nav */}
      <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/15 bg-black/20 backdrop-blur-md">
        <div className="container-site grid grid-cols-4">
          {SLIDES.map((sl, k) => (
            <button key={k} onClick={() => setI(k)} className="group relative py-4 text-start">
              <span className="absolute inset-x-0 top-0 h-[2px] bg-white/15">
                {k === i && <motion.span key={`${i}-${paused}`} className="absolute inset-y-0 left-0 bg-accent" initial={{ width: "0%" }} animate={{ width: paused ? undefined : "100%" }} transition={{ duration: MS / 1000, ease: "linear" }} />}
                {k < i && <span className="absolute inset-0 bg-white/50" />}
              </span>
              <span className={cn("block font-display text-[13px] tracking-wider transition", k === i ? "text-white" : "text-white/50 group-hover:text-white/80")}>0{k + 1}</span>
              <span className={cn("hidden truncate pe-4 text-[13px] transition md:block", k === i ? "text-white" : "text-white/50 group-hover:text-white/80")}>
                {sl.lines[0]} {sl.hl}
              </span>
            </button>
          ))}
        </div>
      </div>

      <motion.div className="absolute bottom-24 right-6 z-10 hidden flex-col items-center gap-2 text-white/70 md:flex" animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] [writing-mode:vertical-rl]">Scroll</span>
        <ArrowDown size={16} />
      </motion.div>
    </section>
  );
}

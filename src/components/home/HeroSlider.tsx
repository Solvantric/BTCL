"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { unsplash } from "@/lib/utils";
import { EASE, EASE_PREMIUM, Photo, RevealPhoto, useMedia } from "../motion";
import { PauseButton, useAutoplay } from "../site/kit";

// TODO: replace with the mall's own photography
const SLIDES = [
  { src: unsplash("1483985988355-763728e1935b"), alt: "Shopper in a red coat holding several shopping bags" },
  { src: unsplash("1584917865442-de89df76afd3"), alt: "Red leather handbag on display" },
  { src: unsplash("1610030469983-98e550d6193c"), alt: "Woman wearing a purple and gold saree" },
  { src: unsplash("1596462502278-27bfdc403348"), alt: "Make-up brushes, lipstick and powder" },
  { src: unsplash("1567521464027-f127ff144326"), alt: "Bright food hall with wooden tables" },
  { src: unsplash("1558060370-d644479cb6f7"), alt: "Colourful toy robots and cars" },
];
/** One headline for every two photos: 2 seconds is too short to read one. */
const TEXTS = [
  { lines: ["The whole mall,", "one search away"], sub: "Find any shop on the floor map, or order online and collect at the counter." },
  { lines: ["Dressed for", "every occasion"], sub: "Sarees, panjabi, jewellery and beauty, from shops across the first two levels." },
  { lines: ["Eat, play and", "stay a while"], sub: "A food court, a cinema and a play zone, all together on Level 5." },
];
const EVERY_MS = 2000;
const SIZES = "(min-width: 1320px) 590px, (min-width: 1024px) 46vw, 92vw";

/** Photo every two seconds. A photo is skipped until it has loaded. */
export function useHeroSlider(ref: React.RefObject<HTMLElement | null>) {
  const inView = useInView(ref);
  const [at, setAt] = useState(0);
  const loaded = useRef(new Set([0]));
  const auto = useAutoplay(EVERY_MS, inView, () =>
    setAt((i) => {
      for (let k = 1; k < SLIDES.length; k++) {
        const n = (i + k) % SLIDES.length;
        if (loaded.current.has(n)) return n;
      }
      return i;
    })
  );
  return { at, text: Math.floor(at / 2) % TEXTS.length, auto, onLoad: (i: number) => void loaded.current.add(i) };
}

export function HeroText({ text }: { text: number }) {
  const t = TEXTS[text];
  return (
    <>
      {/* one steady heading for search engines and screen readers */}
      <h1 className="sr-only">{TEXTS[0].lines.join(" ")}</h1>
      <p className="sr-only">{TEXTS[0].sub}</p>
      <div aria-hidden className="mt-3 min-h-[calc(2*1.12*clamp(2.5rem,5.1vw,4.75rem)+5.5rem)]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={text} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
            <div className="font-display text-[clamp(2.5rem,5.1vw,4.75rem)] font-semibold uppercase leading-[1.06] text-ink">
              {t.lines.map((l, i) => (
                <span key={l} className="block overflow-hidden pb-[0.06em]">
                  <motion.span className={i ? "block text-accent" : "block"} initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: i * 0.1, ease: EASE }}>
                    {l}
                  </motion.span>
                </span>
              ))}
            </div>
            <motion.p className="mt-4 max-w-lg text-[17px] text-ink-body" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25, ease: EASE_PREMIUM }}>
              {t.sub}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}

export function HeroPhotos({ at, auto, onLoad }: Pick<ReturnType<typeof useHeroSlider>, "at" | "auto" | "onLoad">) {
  const still = useMedia("(prefers-reduced-motion: reduce)");
  // the rest load after the first one, so they don't compete with it
  const [rest, setRest] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRest(true), 300);
    return () => clearTimeout(t);
  }, []);
  const s = SLIDES[at];

  return (
    <div className="relative">
      <RevealPhoto strength={24} className="aspect-[4/3] rounded-[24px] bg-bg-soft lg:aspect-[5/6] lg:max-h-[640px] lg:w-full">
        {/* loads every photo ahead of its turn */}
        <div aria-hidden className="invisible absolute inset-0">
          {SLIDES.map((x, i) => (i === 0 || rest ? <Photo key={x.src} src={x.src} alt="" sizes={SIZES} preload={i === 0} onLoad={() => onLoad(i)} /> : null))}
        </div>
        <AnimatePresence initial={false}>
          <motion.div key={at} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: EASE }}>
            {/* Ken Burns: keeps drifting in while the next photo fades over it */}
            <motion.div className="absolute inset-0" initial={{ scale: 1 }} animate={{ scale: still ? 1 : 1.1 }} transition={{ duration: EVERY_MS / 1000 + 0.9, ease: "linear" }}>
              <Photo src={s.src} alt={s.alt} sizes={SIZES} preload={at === 0} />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </RevealPhoto>
      <div className="absolute bottom-4 start-4 flex items-center rounded-full bg-surface pe-5 ps-1.5">
        <PauseButton playing={auto.playing} onClick={auto.toggle} what="photos" />
        <span aria-hidden className="flex items-center gap-1.5">
          {SLIDES.map((x, i) => (
            <span key={x.src} className="relative h-[3px] w-5 overflow-hidden rounded-full bg-line">
              <motion.span className="absolute inset-0 origin-left bg-accent" initial={false} animate={{ scaleX: i === at ? 1 : 0 }} transition={{ duration: 0.35, ease: EASE }} />
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

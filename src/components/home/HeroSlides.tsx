"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { unsplash } from "@/lib/utils";
import { EASE, Photo, RevealPhoto } from "../motion";
import { PauseButton, useAutoplay } from "../site/kit";

// TODO: replace with the mall's own photography
const SLIDES = [
  { src: unsplash("1483985988355-763728e1935b"), alt: "Shopper in a red coat holding several shopping bags" },
  { src: unsplash("1610030469983-98e550d6193c"), alt: "Woman wearing a purple and gold saree" },
  { src: unsplash("1584917865442-de89df76afd3"), alt: "Red leather handbag on display" },
  { src: unsplash("1596462502278-27bfdc403348"), alt: "Make-up brushes, lipstick and powder" },
  { src: unsplash("1567521464027-f127ff144326"), alt: "Bright food hall with wooden tables" },
];
const EVERY_MS = 2000;
const SIZES = "(min-width: 1320px) 590px, (min-width: 1024px) 46vw, 92vw";

/** Hero photos, one every two seconds. A photo is only shown once it has loaded. */
export function HeroSlides() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [at, setAt] = useState(0);
  const loaded = useRef(new Set([0]));
  // the rest load after the first one, so they don't compete with it
  const [rest, setRest] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRest(true), 300);
    return () => clearTimeout(t);
  }, []);

  const auto = useAutoplay(EVERY_MS, inView, () =>
    setAt((i) => {
      for (let k = 1; k < SLIDES.length; k++) {
        const n = (i + k) % SLIDES.length;
        if (loaded.current.has(n)) return n;
      }
      return i;
    })
  );

  return (
    <div ref={ref} className="relative">
      <RevealPhoto strength={24} className="aspect-[4/3] rounded-[4px] bg-bg-soft lg:aspect-[5/6] lg:max-h-[640px] lg:w-full">
        {SLIDES.map((s, i) =>
          i === 0 || rest ? (
            <motion.div key={s.src} aria-hidden={i !== at} className="absolute inset-0" initial={false} animate={{ opacity: i === at ? 1 : 0 }} transition={{ duration: 0.6, ease: EASE }}>
              <Photo src={s.src} alt={s.alt} sizes={SIZES} preload={i === 0} onLoad={() => loaded.current.add(i)} />
            </motion.div>
          ) : null
        )}
      </RevealPhoto>
      <div className="absolute bottom-4 start-4 flex items-center rounded-[4px] border border-line bg-surface">
        <PauseButton playing={auto.playing} onClick={auto.toggle} what="photos" />
        <span aria-hidden className="flex items-center gap-1.5 pe-4">
          {SLIDES.map((s, i) => (
            <span key={s.src} className="relative h-[2px] w-5 bg-line">
              <motion.span className="absolute inset-0 origin-left bg-accent" initial={false} animate={{ scaleX: i === at ? 1 : 0 }} transition={{ duration: 0.35, ease: EASE }} />
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

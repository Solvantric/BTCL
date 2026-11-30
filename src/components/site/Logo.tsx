import { cn } from "@/lib/utils";

/** Wordmark: five stacked floors in brand red + name. */
export function Logo({ className, light = false, compact = false, tagline = true }: { className?: string; light?: boolean; compact?: boolean; tagline?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" aria-hidden>
        <rect width="40" height="40" rx="4" fill="#EB2127" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={9 + i * 0.0} y={8 + i * 5} width={22 - (4 - i) * 2.2} height="3" rx="0.5" fill="#fff" opacity={0.55 + i * 0.11} transform={`translate(${(4 - i) * 1.1} 0)`} />
        ))}
        <rect x="7" y="33" width="26" height="1.6" fill="#fff" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={cn("whitespace-nowrap font-display text-[17px] font-semibold sm:text-[19px] uppercase tracking-[0.04em]", light ? "text-white" : "text-ink")}>Bashundhara City</span>
          {tagline && <span className={cn("mt-1 whitespace-nowrap text-[8.5px] font-semibold uppercase tracking-[0.28em] sm:text-[9.5px] sm:tracking-[0.32em]", light ? "text-white/70" : "text-ink-muted")}>Shopping Complex · Dhaka</span>}
        </span>
      )}
    </span>
  );
}

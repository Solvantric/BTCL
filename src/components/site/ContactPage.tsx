"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Copy, WarningCircle } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { ContactTopic } from "@/lib/types";
import { MALL } from "@/lib/catalog";
import { db } from "@/lib/db";
import { HOLIDAY_LABEL, HOURS_LABEL } from "@/lib/hours";
import { cn, unsplash } from "@/lib/utils";
import { AisleLine, EASE, Photo, RevealBlock, RevealGroup, RevealItem, RevealPhoto } from "../motion";
import { HeroTitle, Placeholder, useMallStatus } from "./kit";

const TEL = `tel:${MALL.phone.replace(/[^+\d]/g, "")}`;

const TOPICS: { key: ContactTopic; label: string }[] = [
  { key: "general", label: "General" },
  { key: "feedback", label: "Feedback" },
  { key: "lost", label: "Lost & found" },
  { key: "other", label: "Other" },
];

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copied`);
  } catch {
    toast.error("Couldn't copy. Please select the text instead.");
  }
}

export function ContactPage() {
  const [topic, setTopic] = useState<ContactTopic>("general");
  const status = useMallStatus();

  return (
    <>
      {/* ── Opening ── */}
      <section className="bg-bg pt-[76px] md:pt-[112px]">
        <div className="container-site grid gap-10 pb-14 pt-10 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-20 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="flex min-h-6 items-center gap-2.5 text-[14px] text-ink-body">
              {status && (
                <>
                  <span aria-hidden className={cn("h-2 w-2 rounded-full", status.open ? "bg-ok" : "bg-ink-muted")} />
                  {status.text}
                </>
              )}
            </p>
            <HeroTitle text={"We would love\nto hear from you"} className="text-display mt-5 text-[clamp(2.7rem,6.6vw,6.25rem)] !leading-[1]" />
            <p className="mt-6 max-w-lg text-[18px] leading-relaxed text-ink-body">Planning a visit, missing something, or thinking of opening a shop? Reach the mall team directly.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#message" className="cta cta-primary">
                Send a message <ArrowRight size={16} weight="bold" aria-hidden />
              </a>
              <a href={TEL} className="cta cta-secondary">
                Call the mall
              </a>
            </div>
          </div>
          {/* TODO: replace with a photo of the mall's information desk */}
          <RevealPhoto strength={18} className="aspect-[4/3] rounded-sm bg-bg-soft lg:col-span-5 lg:aspect-[4/5] lg:max-h-[600px]">
            <Photo preload src={unsplash("1441984904996-e0b6ba687e04")} alt="Clothes on rails inside a bright shop" sizes="(min-width: 1320px) 500px, (min-width: 1024px) 40vw, 92vw" />
          </RevealPhoto>
        </div>
      </section>

      {/* ── The essentials ── */}
      <section aria-label="Contact details" className="border-y border-line bg-bg-soft">
        <RevealGroup className="container-site grid sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Telephone" onCopy={() => copy(MALL.phone, "Phone number")} copyLabel="Copy phone number">
            <a href={TEL} className="hover:text-accent-text">{MALL.phone}</a>
          </Detail>
          <Detail label="Email" onCopy={() => copy(MALL.email, "Email address")} copyLabel="Copy email address">
            <a href={`mailto:${MALL.email}`} className="break-all hover:text-accent-text">{MALL.email}</a>
          </Detail>
          <Detail label="Address" onCopy={() => copy(MALL.address, "Address")} copyLabel="Copy address">
            {MALL.address}
          </Detail>
          <Detail label="Opening hours">
            {HOURS_LABEL}
            <span className="block">Closed on {HOLIDAY_LABEL}</span>
          </Detail>
        </RevealGroup>
      </section>

      {/* ── Message ── */}
      <section id="message" className="scroll-mt-16 bg-bg py-[clamp(4.5rem,9vw,9rem)]">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <RevealBlock className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <h2 className="text-display text-[clamp(2.2rem,4.6vw,4.25rem)]">
              Write <span className="block text-accent">to us</span>
            </h2>
            <AisleLine className="mt-6 w-28" />
            <p className="mt-6 max-w-sm text-[17px] leading-relaxed text-ink-body">Tell us what you need and how to reach you. Only your name, phone and message are required.</p>
          </RevealBlock>
          <RevealBlock className="lg:col-span-7">
            <ContactForm topic={topic} setTopic={setTopic} />
          </RevealBlock>
        </div>
      </section>

      {/* ── Departments ── */}
      <section className="border-t border-line bg-bg-soft py-[clamp(4.5rem,8vw,8rem)]">
        <div className="container-site">
          <RevealBlock className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <h2 className="text-display text-[clamp(2.2rem,4.6vw,4.25rem)] lg:col-span-7">
              The right <span className="text-accent">team</span>
            </h2>
            <p className="max-w-md text-[17px] text-ink-body lg:col-span-5">Go straight to the people who handle your question.</p>
          </RevealBlock>
          <RevealGroup className="mt-10 border-t border-line md:mt-14">
            <Dept title="General" text={MALL.phone} action="Call" href={TEL} />
            <Dept title="Leasing" text="See vacant spaces and send an enquiry" action="Rent a space" href="/rent" />
            <Dept title="Shop owner support" text="Manage products, orders and bills" action="Sign in" href="/sign-in" />
            {/* TODO: supply the lost & found desk location and phone */}
            <Dept title="Lost & found" text={<Placeholder>desk location and phone</Placeholder>} action="Report an item" href="#message" onClick={() => setTopic("lost")} />
          </RevealGroup>
        </div>
      </section>

      {/* ── Map ── */}
      <section aria-label="Find us" className="relative border-t border-line">
        <iframe
          title={`Map showing ${MALL.full}`}
          className="block h-[380px] w-full md:h-[560px]"
          loading="lazy"
          src="https://www.openstreetmap.org/export/embed.html?bbox=90.3805%2C23.7465%2C90.4010%2C23.7553&layer=mapnik&marker=23.7509%2C90.3907"
        />
        <div className="md:pointer-events-none md:absolute md:inset-0">
          <div className="container-site flex h-full items-center max-md:!px-0">
            <div className="pointer-events-auto w-full bg-surface p-6 md:max-w-sm md:rounded-sm md:p-9 md:shadow-[var(--shadow-pop)]">
              <h2 className="text-display text-[clamp(1.9rem,3vw,2.75rem)]">Find us</h2>
              <AisleLine className="mt-4 w-20" />
              <address className="mt-5 text-[16px] not-italic leading-relaxed text-ink-body">
                {MALL.full}
                <span className="block">{MALL.address}</span>
              </address>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={MALL.mapsUrl} target="_blank" rel="noreferrer" className="cta cta-primary">
                  Get directions <ArrowUpRight size={16} aria-hidden />
                </a>
                <Link href="/visit" className="cta cta-secondary">
                  Visitor guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Detail({ label, children, onCopy, copyLabel }: { label: string; children: React.ReactNode; onCopy?: () => void; copyLabel?: string }) {
  return (
    <RevealItem className="flex flex-col border-line py-7 max-sm:border-b max-sm:last:border-b-0 sm:px-7 sm:odd:ps-0 sm:even:border-s lg:py-10 lg:odd:ps-7 lg:[&:not(:first-child)]:border-s lg:first:!ps-0">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <p className="text-[14px] text-ink-muted">{label}</p>
        {onCopy && (
          <button onClick={onCopy} aria-label={copyLabel} className="-me-3 grid h-11 w-11 place-items-center text-ink-muted transition-colors hover:text-accent-text">
            <Copy size={18} />
          </button>
        )}
      </div>
      <div className="mt-2 text-[18px] font-medium leading-snug text-ink">{children}</div>
    </RevealItem>
  );
}

function Dept({ title, text, action, href, onClick }: { title: string; text: React.ReactNode; action: string; href: string; onClick?: () => void }) {
  const inner = (
    <>
      <span className="font-display text-[clamp(1.5rem,2.8vw,2.4rem)] font-semibold uppercase leading-tight text-ink transition-[color,transform] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-accent-text motion-reduce:transition-none md:group-hover:translate-x-3">{title}</span>
      <span className="text-[16px] text-ink-body">{text}</span>
      <span className="flex items-center gap-2 text-[15px] font-semibold text-ink md:justify-self-end">
        {action}
        <ArrowRight size={18} aria-hidden className="transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transition-none" />
      </span>
    </>
  );
  const cls = "group grid gap-2 border-b border-line py-6 md:grid-cols-[1.2fr_1.2fr_auto] md:items-center md:gap-8 md:py-9";
  return (
    <RevealItem>
      {href.startsWith("/") ? (
        <Link href={href} className={cls}>{inner}</Link>
      ) : (
        <a href={href} onClick={onClick} className={cls}>{inner}</a>
      )}
    </RevealItem>
  );
}

/* ─── Form ───────────────────────────────────────────────────────────────── */
type Values = { name: string; phone: string; email: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;
const EMPTY: Values = { name: "", phone: "", email: "", message: "" };

/** Digits only, without the +88 country code. */
const localPhone = (s: string) => s.replace(/\D/g, "").replace(/^88(?=01)/, "");

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Enter your name.";
  if (!/^01\d{9}$/.test(localPhone(v.phone))) e.phone = "Enter an 11-digit mobile number, like 01XXXXXXXXX.";
  if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "Check the email address.";
  if (!v.message.trim()) e.message = "Write a short message.";
  return e;
}

function ContactForm({ topic, setTopic }: { topic: ContactTopic; setTopic: (t: ContactTopic) => void }) {
  const [v, setV] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const errors = validate(v);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, email: true, message: true });
    const first = (Object.keys(EMPTY) as (keyof Values)[]).find((k) => errors[k]);
    if (first) {
      form.current?.querySelector<HTMLElement>(`#contact-${first}`)?.focus();
      return;
    }
    db.messages.create({ name: v.name.trim(), phone: localPhone(v.phone), email: v.email.trim() || undefined, topic, message: v.message.trim() });
    setSent(true);
  };

  const line = (k: keyof Values, label: string, props: React.InputHTMLAttributes<HTMLInputElement> & { rows?: number } = {}) => {
    const bad = touched[k] ? errors[k] : undefined;
    const { rows, ...rest } = props;
    const shared = {
      id: `contact-${k}`,
      name: k,
      value: v[k],
      placeholder: " ",
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((p) => ({ ...p, [k]: e.target.value })),
      onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
      "aria-invalid": !!bad,
      "aria-describedby": bad ? `contact-${k}-error` : undefined,
    };
    return (
      <div className={rows ? "sm:col-span-2" : undefined}>
        <div className="line-field" data-bad={!!bad}>
          {rows ? <textarea {...shared} rows={rows} required /> : <input {...shared} {...rest} />}
          <label htmlFor={`contact-${k}`}>{label}</label>
        </div>
        {bad && (
          <p id={`contact-${k}-error`} className="mt-2 flex items-center gap-1.5 text-[14px] text-accent-text">
            <WarningCircle size={16} className="shrink-0" aria-hidden /> {bad}
          </p>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {sent ? (
        <motion.div key="done" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="border-y border-line py-14">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-on-accent">
            <Check size={26} weight="bold" aria-hidden />
          </span>
          <p className="text-display mt-6 text-[clamp(1.9rem,3.4vw,3rem)]">Message saved</p>
          <p className="mt-2 text-[17px] text-ink-body">Thank you, {v.name.trim()}. We have your message.</p>
          <button
            onClick={() => {
              setV(EMPTY);
              setTouched({});
              setTopic("general");
              setSent(false);
            }}
            className="cta cta-secondary mt-8"
          >
            Send another
          </button>
        </motion.div>
      ) : (
        <motion.form key="form" ref={form} onSubmit={submit} noValidate exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: EASE }} className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
          <fieldset className="sm:col-span-2">
            <legend className="text-[15px] text-ink-muted">What is it about?</legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {TOPICS.map((t) => (
                <label
                  key={t.key}
                  className={cn(
                    "inline-flex min-h-11 cursor-pointer items-center rounded-full border px-5 text-[15px] font-medium transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                    topic === t.key ? "border-brand-600 bg-brand-600 text-on-accent" : "border-line text-ink hover:border-accent"
                  )}
                >
                  <input type="radio" name="topic" value={t.key} checked={topic === t.key} onChange={() => setTopic(t.key)} className="sr-only" />
                  {t.label}
                </label>
              ))}
            </div>
          </fieldset>
          {line("name", "Name", { autoComplete: "name", required: true })}
          {line("phone", "Phone, 01XXXXXXXXX", { type: "tel", inputMode: "tel", autoComplete: "tel", required: true })}
          <div className="sm:col-span-2">{line("email", "Email (optional)", { type: "email", autoComplete: "email" })}</div>
          {line("message", "Message", { rows: 4 })}
          <div className="pt-3 sm:col-span-2">
            <button className="cta cta-primary !min-h-14 !px-9 !text-[15px] max-sm:w-full">
              Send message <ArrowRight size={18} weight="bold" aria-hidden />
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle, Clock, Copy, EnvelopeSimple, MapPin, Phone, WarningCircle, type Icon } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { ContactTopic } from "@/lib/types";
import { MALL } from "@/lib/catalog";
import { db } from "@/lib/db";
import { HOLIDAY_LABEL, HOURS_LABEL } from "@/lib/hours";
import { Enter, EnterGroup, EnterItem, MapEmbed, PageHero, Placeholder, SectionHead } from "./kit";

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

  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to us" sub="Call, email or send a message to the mall team." />

      <section className="section-y">
        <div className="container-site">
          <SectionHead eyebrow="Reach the mall" title="Phone, email, address" />
          <EnterGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ContactCard icon={Phone} title="Phone" text={MALL.phone}>
              <a href={TEL} className="cta cta-secondary">Call</a>
              <CopyBtn onClick={() => copy(MALL.phone, "Phone number")} label="Copy phone number" />
            </ContactCard>
            <ContactCard icon={EnvelopeSimple} title="Email" text={MALL.email}>
              <a href={`mailto:${MALL.email}`} className="cta cta-secondary">Email</a>
              <CopyBtn onClick={() => copy(MALL.email, "Email address")} label="Copy email address" />
            </ContactCard>
            <ContactCard icon={MapPin} title="Address" text={MALL.address}>
              <button onClick={() => copy(MALL.address, "Address")} className="cta cta-secondary">
                <Copy size={16} aria-hidden /> Copy
              </button>
            </ContactCard>
            <ContactCard icon={Clock} title="Opening hours" text={`${HOURS_LABEL}, closed ${HOLIDAY_LABEL}`}>
              <Link href="/visit" className="cta cta-secondary">See all hours</Link>
            </ContactCard>
          </EnterGroup>
        </div>
      </section>

      <section className="section-y bg-bg-soft">
        <div className="container-site">
          <SectionHead eyebrow="Departments" title="Reach the right team" />
          <Enter>
            <ul className="divide-y divide-line border-y border-line">
              <Row title="General" text={MALL.phone}>
                <a href={TEL} className="cta cta-secondary">Call</a>
              </Row>
              <Row title="Leasing" text="See vacant spaces and send an enquiry.">
                <Link href="/rent" className="cta cta-secondary">Rent a space</Link>
              </Row>
              <Row title="Shop owner support" text="Manage products, orders and bills.">
                <Link href="/sign-in" className="cta cta-secondary">Sign in</Link>
              </Row>
              {/* TODO: supply the lost & found desk location and phone */}
              <Row title="Lost & found" text={<Placeholder>desk location and phone</Placeholder>}>
                <a href="#message" onClick={() => setTopic("lost")} className="cta cta-secondary">Report an item</a>
              </Row>
            </ul>
          </Enter>
        </div>
      </section>

      <section id="message" className="section-y scroll-mt-16">
        <div className="container-site">
          <SectionHead eyebrow="Message" title="Send us a message" />
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <Enter>
              <ContactForm topic={topic} setTopic={setTopic} />
            </Enter>
            <MapEmbed className="self-start" />
          </div>
        </div>
      </section>
    </>
  );
}

function ContactCard({ icon: I, title, text, children }: { icon: Icon; title: string; text: string; children: React.ReactNode }) {
  return (
    <EnterItem className="site-card flex flex-col p-6">
      <I size={28} className="text-accent" aria-hidden />
      <h3 className="mt-5 text-[17px] font-semibold text-ink">{title}</h3>
      <p className="mt-1 break-words text-[15px] text-ink-body">{text}</p>
      <div className="mt-auto flex gap-2 pt-5">{children}</div>
    </EnterItem>
  );
}

function CopyBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} aria-label={label} className="cta cta-secondary !px-4">
      <Copy size={16} aria-hidden />
    </button>
  );
}

function Row({ title, text, children }: { title: string; text: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="grid gap-1 md:grid-cols-[220px_1fr] md:items-center md:gap-6">
        <h3 className="text-[17px] font-semibold text-ink">{title}</h3>
        <p className="text-[15px] text-ink-body">{text}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </li>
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

  if (sent)
    return (
      <div role="status" className="rounded-[4px] border border-line bg-bg-tint p-8">
        <CheckCircle size={36} className="text-accent" aria-hidden />
        <p className="mt-4 font-display text-[24px] font-semibold uppercase text-ink">Message saved</p>
        <p className="mt-1 text-ink-body">Thank you, {v.name.trim()}. We have your message.</p>
        <button
          onClick={() => {
            setV(EMPTY);
            setTouched({});
            setTopic("general");
            setSent(false);
          }}
          className="cta cta-secondary mt-6"
        >
          Send another
        </button>
      </div>
    );

  const bind = (k: keyof Values) => ({
    id: `contact-${k}`,
    name: k,
    value: v[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((p) => ({ ...p, [k]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
    "aria-invalid": !!(touched[k] && errors[k]),
    "aria-describedby": touched[k] && errors[k] ? `contact-${k}-error` : undefined,
    className: "field !h-12 !rounded-[4px] !text-[16px] aria-[invalid=true]:!border-accent-text",
  });
  const error = (k: keyof Values) =>
    touched[k] && errors[k] ? (
      <p id={`contact-${k}-error`} className="mt-1.5 flex items-center gap-1.5 text-[14px] text-accent-text">
        <WarningCircle size={16} className="shrink-0" aria-hidden /> {errors[k]}
      </p>
    ) : null;

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="contact-name" className="label">Name</label>
        <input {...bind("name")} autoComplete="name" required />
        {error("name")}
      </div>
      <div>
        <label htmlFor="contact-phone" className="label">Phone</label>
        <input {...bind("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" required />
        {error("phone")}
      </div>
      <div>
        <label htmlFor="contact-email" className="label">Email (optional)</label>
        <input {...bind("email")} type="email" autoComplete="email" />
        {error("email")}
      </div>
      <div>
        <label htmlFor="contact-topic" className="label">Topic</label>
        <select id="contact-topic" value={topic} onChange={(e) => setTopic(e.target.value as ContactTopic)} className="field !h-12 !rounded-[4px] !text-[16px]">
          {TOPICS.map((t) => (
            <option key={t.key} value={t.key}>{t.label}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="contact-message" className="label">Message</label>
        <textarea {...bind("message")} className="field !rounded-[4px] !text-[16px] aria-[invalid=true]:!border-accent-text" rows={6} required />
        {error("message")}
      </div>
      <div className="sm:col-span-2">
        <button className="cta cta-primary">
          Send message <ArrowRight size={16} weight="bold" aria-hidden />
        </button>
      </div>
    </form>
  );
}

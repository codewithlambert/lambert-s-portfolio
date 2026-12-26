import { useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Navigation } from "@/components/Navigation";
import { BusinessCard } from "@/components/BusinessCard";
import { LagosClock } from "@/components/LagosClock";
import { Silk, SilkField, strum, type SilkHandle } from "@/components/Silk";
import { submitForm } from "@/lib/submitForm";
import { EMAIL, whatsapp } from "@/lib/contact";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "contact · lambert." },
      { name: "description", content: "Tell Lambert what you need built: send a message, book a 30-minute call or use WhatsApp" },
    ],
  }),
  component: ContactPage,
});

type Status = "idle" | "sending" | "sent" | "failed";
const read = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) || "").trim();

/** Off-screen box that only bots fill in. */
const Trap = () => (
  <p className="hidden" aria-hidden="true"><label>leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
);

function Failed({ text }: { text: string }) {
  return (
    <p role="alert" className="mt-6 max-w-[46ch] text-lg text-[#ff8b83]">
      that didn't send. your words are still here: <a href={whatsapp(text)} target="_blank" rel="noopener noreferrer" className="deck-link text-white">send them on whatsapp</a>{" "}
      or <a href={`mailto:${EMAIL}?body=${encodeURIComponent(text)}`} className="deck-link text-white">by email</a>.
    </p>
  );
}

/** Three threads to fill in. The spider comes down a notch for each one, then carries the message off. */
function Message() {
  const [filled, setFilled] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [text, setText] = useState("");

  const count = (e: FormEvent<HTMLFormElement>) => {
    const form = e.currentTarget;
    const email = form.elements.namedItem("email") as HTMLInputElement;
    setFilled([read(form, "name") !== "", read(form, "message") !== "", email.value !== "" && email.validity.valid].filter(Boolean).length);
  };
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (read(form, "bot-field") || status === "sending") return;
    const [name, email, message] = ["name", "email", "message"].map((f) => read(form, f));
    setText(`hey lambert, my name is ${name}. I need ${message}`);
    setStatus("sending");
    const ok = await submitForm({ subject: "New message · lambert.", form_type: "contact", name, email, message });
    setStatus(ok ? "sent" : "failed");
    // Back to the top, where the spider is leaving with it.
    if (ok) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="page relative overflow-hidden lg:min-h-[100svh]">
      <div aria-hidden="true" className="hang" data-gone={status === "sent"} style={{ "--fall": `calc(var(--start) + ${filled * 3}rem + ${filled * 5}vh)` } as CSSProperties}>
        <img src="/spider-hanging.webp" alt="" width={912} height={1200} className="block h-auto w-full" />
        <svg viewBox="0 0 60 80" className="hang-parcel">
          <ellipse cx="30" cy="40" rx="25" ry="37" fill="#e9e9e9" />
          <path d="M8 22Q30 34 52 20M5 38Q30 52 55 36M8 56Q30 68 52 54M14 12Q44 40 46 66M46 12Q16 40 14 66" fill="none" stroke="#777" strokeWidth="1.6" />
        </svg>
      </div>

      <div className="relative">
        <h1 className="page-title max-w-[8ch]">pull a thread.</h1>
        <p className="page-lead mt-6 pr-16 lg:mt-8 lg:pr-0">you have something that needs to exist. tell me what it is, and I'll tell you how it gets built.</p>
        <LagosClock className="mt-7 max-w-[30rem] pr-16 text-lg leading-snug text-muted-foreground lg:pr-0 lg:text-xl" />

        <div className="mt-12 lg:mt-16 lg:max-w-[62%]">
          {status === "sent" ? (
            <div role="status">
              <p className="block-title">got it.</p>
              <p className="page-lead mt-4">it's on its way up to me. I'll write back to the email you left.</p>
            </div>
          ) : (
            <form onSubmit={send} onInput={count} className="flex flex-col gap-9">
              <Trap />
              <p className="text-[clamp(1.6rem,3vw,2.75rem)] font-semibold leading-none tracking-[-0.035em]">lambert, how far?</p>
              <SilkField inline label="my name is" name="name" autoComplete="name" placeholder="your name" />
              <SilkField inline label="I need" name="message" long placeholder="an app, a site, anything" />
              <SilkField inline label="reply me at" name="email" type="email" autoComplete="email" placeholder="your email" />
              <div>
                <button type="submit" disabled={status === "sending"} className="btn btn-solid disabled:opacity-60">{status === "sending" ? "sending" : "send it"}</button>
                {status === "failed" && <Failed text={text} />}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// Lagos is UTC+1 all year, so a day and time there is one exact moment anywhere.
const LAGOS = 60 * 60 * 1000;
const DAY = 24 * LAGOS;
const TIMES = Array.from({ length: 17 }, (_, i) => 9 * 60 + i * 30);
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const say = (day: number, options: Intl.DateTimeFormatOptions) => new Date(day).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" }).toLowerCase();

/** The next ten weekdays in Port Harcourt, starting tomorrow. Each is midnight there, written as UTC. */
function nextDays() {
  const today = Math.floor((Date.now() + LAGOS) / DAY) * DAY;
  const days: number[] = [];
  for (let d = today + DAY; days.length < 10; d += DAY) if (![0, 6].includes(new Date(d).getUTCDay())) days.push(d);
  return days;
}

function Call() {
  const days = useMemo(nextDays, []);
  const [day, setDay] = useState<number | null>(null);
  const [time, setTime] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [text, setText] = useState("");

  const moment = day !== null && time !== null ? new Date(day + time * 60 * 1000 - LAGOS) : null;
  const abroad = new Date().getTimezoneOffset() !== -60;
  const theirs = moment && abroad ? moment.toLocaleString("en-GB", { weekday: "long", hour: "2-digit", minute: "2-digit" }).toLowerCase() : "";
  const when = moment ? `${say(day!, { weekday: "long", day: "numeric", month: "long" })}, ${clock(time!)}` : "";

  const book = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!moment || read(form, "bot-field") || status === "sending") return;
    const [name, email, topic] = ["name", "email", "topic"].map((f) => read(form, f));
    setText(`hey lambert, I'm ${name}. can we talk on ${when} (port harcourt time)? it's about: ${topic}`);
    setStatus("sending");
    const ok = await submitForm({ subject: "New call booking · lambert.", form_type: "booking", name, email, topic, date: say(day!, { weekday: "long", day: "numeric", month: "long", year: "numeric" }), time: `${clock(time!)} WAT` });
    setStatus(ok ? "sent" : "failed");
  };

  return (
    <section id="call" className="sect split scroll-mt-0">
      <div>
        <h2 className="block-title">rather talk?</h2>
        <p className="page-lead mt-5">30 minutes, any weekday. bring the messy version.</p>
      </div>
      {status === "sent" ? (
        <div role="status">
          <p className="block-title">{when}.</p>
          <p className="page-lead mt-4">that's the time you asked for. I'll email you to confirm it.</p>
        </div>
      ) : (
        <div className="min-w-0">
          <div role="group" aria-label="pick a day" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3 pt-1 sm:mx-0 sm:px-0.5 xl:grid xl:grid-cols-10 xl:overflow-visible">
            {days.map((d) => (
              <button key={d} type="button" className="day xl:!w-auto" aria-pressed={d === day} aria-label={say(d, { weekday: "long", day: "numeric", month: "long" })} onClick={() => setDay(d)}>
                <span className="block text-sm">{say(d, { weekday: "short" })}</span>
                <span className="block text-4xl font-bold leading-tight tracking-[-0.05em]">{say(d, { day: "numeric" })}</span>
                <span className="block text-sm">{say(d, { month: "short" })}</span>
              </button>
            ))}
          </div>
          {day !== null && (
            <div className="mt-6">
              <p className="text-lg text-muted-foreground">port harcourt time</p>
              <div role="group" aria-label="pick a time" className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-9">
                {TIMES.map((t) => (
                  <button key={t} type="button" className="day !w-auto !rounded-full !py-2.5 font-semibold tabular-nums" aria-pressed={t === time} onClick={() => setTime(t)}>{clock(t)}</button>
                ))}
              </div>
            </div>
          )}
          {moment && (
            <form onSubmit={book} className="mt-12 flex flex-col gap-9">
              <Trap />
              <p className="text-2xl font-semibold tracking-[-0.03em]" aria-live="polite">{when}{theirs && <span className="text-muted-foreground"> ({theirs} where you are)</span>}</p>
              <SilkField label="who's this?" name="name" autoComplete="name" placeholder="your name" />
              <SilkField label="what are we talking about?" name="topic" long placeholder="one line is enough" />
              <SilkField label="where do I confirm it?" name="email" type="email" autoComplete="email" placeholder="your email" />
              <div>
                <button type="submit" disabled={status === "sending"} className="btn btn-solid disabled:opacity-60">{status === "sending" ? "sending" : "ask for this time"}</button>
                {status === "failed" && <Failed text={text} />}
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}

const WAYS = [
  { name: "whatsapp", note: "quickest, for one question or something urgent.", href: whatsapp() },
  { name: "x", note: "@dev_nextdoor", href: "https://x.com/dev_nextdoor" },
  { name: "github", note: "codewithlambert", href: "https://github.com/codewithlambert" },
];

function Way({ name, note, href }: (typeof WAYS)[number]) {
  const silk = useRef<SilkHandle>(null);
  const ring = strum(silk);
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onPointerEnter={ring} onPointerLeave={ring} className="group block">
      <span className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 pb-5 pt-6">
        <span className="block-title text-foreground/80 group-hover:text-foreground">{name}</span>
        <span className="text-lg text-muted-foreground group-hover:text-foreground">{note}</span>
      </span>
      <Silk ref={silk} />
    </a>
  );
}

function Email() {
  const silk = useRef<SilkHandle>(null);
  const ring = strum(silk);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      silk.current?.pluck(0.8, 1);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };
  return (
    <div onPointerEnter={ring} onPointerLeave={ring}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pb-5 pt-6">
        <a href={`mailto:${EMAIL}`} className="block-title text-foreground/80 hover:text-foreground">email</a>
        <span className="flex flex-wrap items-baseline gap-x-5 text-lg text-muted-foreground">
          {EMAIL}
          <button type="button" onClick={copy} className="deck-link text-foreground" aria-live="polite">{copied ? "copied" : "copy it"}</button>
        </span>
      </div>
      <Silk ref={silk} />
    </div>
  );
}

function ContactPage() {
  return (
    <div className="bg-background pb-28 lg:pb-0">
      <Navigation />
      <main>
        <Message />
        <div className="page !pt-0">
          <Call />
          <section className="sect split">
            <h2 className="block-title">other threads.</h2>
            <div>
              <Way {...WAYS[0]} />
              <Email />
              {WAYS.slice(1).map((w) => <Way key={w.name} {...w} />)}
            </div>
          </section>
          <section className="sect split lg:pb-16">
            <div>
              <h2 className="block-title">take my card.</h2>
              <p className="page-lead mt-5">keep me in your phone for when you need me.</p>
            </div>
            <BusinessCard />
          </section>
        </div>
      </main>
    </div>
  );
}

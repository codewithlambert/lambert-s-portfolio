import { useState, type FormEvent } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { SilkField } from "@/components/Silk";
import { EMAIL, whatsapp } from "@/lib/contact";
import { submitForm } from "@/lib/submitForm";

const PAGES = [
  { label: "home", to: "/" },
  { label: "about", to: "/about" },
  { label: "work", to: "/work" },
  { label: "motion", to: "/motion" },
  { label: "services", to: "/services" },
  { label: "resume", to: "/resume" },
  { label: "contact", to: "/contact" },
] as const;

const ELSEWHERE = [
  { label: "whatsapp", href: whatsapp() },
  { label: "github", href: "https://github.com/codewithlambert" },
  { label: "x", href: "https://x.com/dev_nextdoor" },
  { label: "email", href: `mailto:${EMAIL}` },
  { label: "lynktern", href: "https://lynktern.pro" },
];

const link = "w-fit py-1 text-lg text-muted-foreground transition-colors hover:text-foreground";

function QuickNote() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [text, setText] = useState("");
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const [name, email, message, trap] = ["name", "email", "message", "bot-field"].map((f) => String(data.get(f) || "").trim());
    if (trap || status === "sending") return;
    setText(`hey lambert, I'm ${name}. ${message}`);
    setStatus("sending");
    setStatus((await submitForm({ subject: "Quick note · lambert.", form_type: "footer", name, email, message })) ? "sent" : "failed");
  };
  if (status === "sent") return <p role="status" className="block-title">got it. I'll write back.</p>;
  return (
    <form onSubmit={send}>
      <h2 className="text-2xl font-bold tracking-[-0.04em]">leave a note.</h2>
      <div className="foot-note mt-6 flex flex-col gap-6">
        <p className="hidden" aria-hidden="true"><label>leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
        <SilkField label="name" name="name" autoComplete="name" placeholder="who's this?" />
        <SilkField label="email" name="email" type="email" autoComplete="email" placeholder="where do I reply?" />
        <SilkField label="note" name="message" long placeholder="say it anyhow" />
        <button type="submit" disabled={status === "sending"} className="btn btn-solid w-fit disabled:opacity-60">{status === "sending" ? "sending" : "drop it"}</button>
        {status === "failed" && <p role="alert" className="text-[#ff8b83]">that didn't send. <a href={whatsapp(text)} target="_blank" rel="noopener noreferrer" className="deck-link text-white">send the same words on whatsapp</a>.</p>}
      </div>
    </form>
  );
}

export function Footer() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <footer className="border-t border-white/15 px-5 pb-28 pt-16 sm:px-8 lg:px-12 lg:pb-8 lg:pt-24">
      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,5fr)]">
        <div>
          <p className="text-5xl font-bold tracking-[-0.06em] lg:text-6xl">lambert.</p>
          <p className="mt-5 max-w-[32ch] text-lg leading-relaxed text-muted-foreground">
            ai engineer in port harcourt. I train the model, build the app and cut the film. I also run{" "}
            <a href="https://lynktern.pro" target="_blank" rel="noopener noreferrer" className="deck-link text-foreground">lynktern</a>, where students keep their whole degree.
          </p>
        </div>
        <nav aria-label="footer" className="grid grid-cols-2 content-start gap-x-6">
          <div className="flex flex-col">{PAGES.map((p) => <Link key={p.to} to={p.to} className={link}>{p.label}</Link>)}</div>
          <div className="flex flex-col">{ELSEWHERE.map((p) => <a key={p.label} href={p.href} target={p.href.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer" className={link}>{p.label}</a>)}</div>
        </nav>
        {path !== "/contact" && <QuickNote />}
      </div>
      <div className="mt-16 flex flex-wrap justify-between gap-x-8 gap-y-2 text-muted-foreground lg:mt-24 lg:pr-20">
        <p>© 2026 Dorborobari Samuel Lambert</p>
        <p>built in silence. shipped in public.</p>
      </div>
    </footer>
  );
}

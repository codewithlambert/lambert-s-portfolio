import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Navigation } from "@/components/Navigation";

const services = [
  { title: "ai features", description: "ai that answers from your own data and shows where it got the answer.", detail: "search over documents, assistants, reading photos and scans, and backup providers so it keeps working when one goes down.", tools: "python, fastapi, pgvector, gemini, groq, mistral" },
  { title: "model fine-tuning and testing", description: "a small model taught your task, with proof that it got better.", detail: "i build the data, train with lora, compare against a baseline and tell you what still fails.", tools: "pytorch, lora, hugging face, scikit-learn" },
  { title: "full products", description: "from idea to something people can sign up for.", detail: "design, frontend, backend, accounts, payments and deployment, done by one person who knows how the parts fit.", tools: "next.js, react, typescript, supabase" },
  { title: "dashboards and back offices", description: "one place to run the business.", detail: "orders, stock, customers, staff roles and reports, with access rules enforced in the database.", tools: "react, supabase, postgresql" },
  { title: "websites", description: "a site that looks like your business, not a template.", detail: "fast, easy to read on a phone, and with nothing on it you can't stand behind.", tools: "next.js, react, tailwind css" },
  { title: "launch films", description: "the short film that explains what you made.", detail: "script, motion, real product screens, sound and voiceover.", tools: "remotion, blender, three.js, ffmpeg" },
];

const process = [
  { number: "01", title: "understand", text: "we break down the problem first. what you actually need, what you think you need, and where things can go wrong." },
  { number: "02", title: "structure", text: "before writing code, i map the system. data, flows, architecture: everything is clear before anything is built." },
  { number: "03", title: "build", text: "iterative, focused development. no guessing. no random decisions. everything connects." },
  { number: "04", title: "ship", text: "deployment, cleanup, and handoff. the system works, and you understand it." },
];

export const Route = createFileRoute("/services")({ head: () => ({ meta: [{ title: "services · lambert." }, { name: "description", content: "AI features, model fine-tuning, full products, back offices, websites and launch films by Lambert" }] }), component: ServicesPage });

function ServicesPage() {
  return <div className="min-h-screen bg-background pb-28 lg:pb-0"><Navigation /><main className="mx-auto max-w-4xl px-5 py-24 sm:px-8">
    <header className="mb-20"><p className="text-eyebrow">what i build</p><h1 className="mt-4 text-5xl font-extrabold tracking-tight sm:text-6xl">systems that hold up<br />beyond the surface.</h1><p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">you don't need another developer. you need someone who sees the whole system before the first line is written, and doesn't stop until it runs in front of real users.</p></header>
    <section className="border-t border-white/10">{services.map((service) => <article key={service.title} className="grid gap-5 border-b border-white/10 py-10 sm:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)] sm:gap-10"><div><h2 className="text-2xl font-semibold tracking-tight">{service.title}</h2><p className="mt-3 text-lg text-foreground/90">{service.description}</p></div><div><p className="leading-relaxed text-muted-foreground">{service.detail}</p><p className="mt-5 text-sm font-medium text-foreground/90">{service.tools}</p></div></article>)}</section>
    <section className="pt-24"><p className="text-eyebrow">how it works</p><h2 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">simple. intentional.<br />built properly.</h2><div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2">{process.map((step) => <article key={step.number} className="bg-background p-6 sm:p-8"><p className="text-sm text-muted-foreground">{step.number}</p><h3 className="mt-7 text-2xl font-semibold">{step.title}</h3><p className="mt-4 max-w-sm leading-relaxed text-muted-foreground">{step.text}</p></article>)}</div><Link to="/contact" className="mt-12 inline-flex items-center gap-3 rounded-lg bg-foreground px-5 py-3 text-sm text-background hover:opacity-90">start a conversation <ArrowUpRight className="h-4 w-4" /></Link></section>
  </main></div>;
}

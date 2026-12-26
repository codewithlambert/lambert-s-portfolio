import { useState, type CSSProperties, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Navigation } from "@/components/Navigation";
import { AskDemo } from "@/components/services/AskDemo";
import { GuessDemo } from "@/components/services/GuessDemo";
import { OrderDemo } from "@/components/services/OrderDemo";
import { PROJECTS_BY_SLUG } from "@/lib/projects";
import { whatsapp } from "@/lib/contact";

const NEEDS = [
  { to: "ai", text: "an ai that knows my business.", on: "#12c98f" },
  { to: "models", text: "a model that does one job well.", on: "#fff" },
  { to: "products", text: "an app people log in to.", on: "#ff5b3a" },
  { to: "websites", text: "a site that looks like us.", on: "#ff9d3c" },
  { to: "films", text: "a film that explains it.", on: "#a9b8ff" },
];

// The websites chapter wears the colours of whichever site is open.
const SITES = [
  { slug: "bahdel", kind: "contractor", paper: "#f0581a", ink: "#160800", line: "drawn like a building plan, because that's what they do all day." },
  { slug: "ada-atelier", kind: "fashion", paper: "#b9a58c", ink: "#17110a", line: "one bag, a lot of space, and nothing fighting it." },
  { slug: "classiq-store", kind: "shoes and bags", paper: "#a9c1e2", ink: "#0b1830", line: "a soft store with a stylist inside that shops to your budget." },
  { slug: "aesthura", kind: "interiors", paper: "#34423a", ink: "#eef3ee", line: "the rooms do the talking, then you book the designer." },
];

const STEPS = [
  { title: "understand", text: "what you actually need, what you think you need, and where it can go wrong." },
  { title: "structure", text: "I map the data and the flows before I write any code." },
  { title: "build", text: "you get a live link early and watch it grow. no guessing, no surprises." },
  { title: "ship", text: "I launch it, clean up and hand it over. it works, and you understand it." },
];

/** The last line follows the calendar: near year end it looks to the next one. */
function closing() {
  const today = new Date();
  const year = today.getFullYear();
  return today.getMonth() >= 9 ? `${year} was a carryover. pass ${year + 1}.` : `don't carry ${year} over.`;
}

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "services · lambert." },
      { name: "description", content: "AI features, model fine-tuning, full products, back offices, websites and launch films by Lambert" },
    ],
  }),
  component: ServicesPage,
});

type ChapterProps = { id: string; title: string; paper: string; ink: string; lead: string; more: string; tools: string; proof?: ReactNode; children: ReactNode };

function Chapter({ id, title, paper, ink, lead, more, tools, proof, children }: ChapterProps) {
  return (
    <section id={id} className="chapter" style={{ "--paper": paper, "--ink": ink } as CSSProperties}>
      <h2>{title}</h2>
      <div className="chapter-grid">
        <div>
          <p className="text-xl font-semibold leading-snug tracking-[-0.02em] lg:text-2xl">{lead}</p>
          <p className="mt-4 max-w-[46ch] text-lg leading-relaxed">{more}</p>
          <p className="mt-6 max-w-[46ch] opacity-75">{tools}</p>
          {proof && <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-lg font-semibold">{proof}</div>}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

const Story = ({ slug, children }: { slug: string; children: ReactNode }) => (
  <Link to="/work/$projectId" params={{ projectId: slug }} className="deck-link">{children}</Link>
);

function Websites() {
  const [open, setOpen] = useState(0);
  const site = SITES[open];
  const project = PROJECTS_BY_SLUG[site.slug];
  return (
    <Chapter
      id="websites"
      title="websites."
      paper={site.paper}
      ink={site.ink}
      lead="a site that looks like your business, not a template."
      more="this section is wearing the colours of the site beside it. pick another and it changes, because no two businesses should look alike. it's fast, easy to read on a phone, and has nothing on it you can't stand behind."
      tools="next.js, react, tailwind css"
    >
      <div role="group" aria-label="sites I've built" className="flex flex-wrap gap-2">
        {SITES.map((s, i) => (
          <button key={s.slug} type="button" className="choice" aria-pressed={i === open} onClick={() => setOpen(i)}>{s.kind}</button>
        ))}
      </div>
      <img key={site.slug} src={project.img} alt={`${project.title} home page`} loading="lazy" className="mt-6 aspect-[16/10] w-full animate-fade-in rounded-2xl object-cover object-left-top lg:rounded-3xl" />
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3" aria-live="polite">
        <p className="max-w-[40ch] text-xl font-semibold leading-snug"><b>{project.title}.</b> {site.line}</p>
        <a href={project.live} target="_blank" rel="noopener noreferrer" className="deck-link text-lg font-semibold">visit {project.title}</a>
      </div>
    </Chapter>
  );
}

function ServicesPage() {
  return (
    <div className="bg-background pb-28 lg:pb-0">
      <Navigation />
      <main>
        <header className="page lg:!pb-24">
          <div className="grid gap-x-10 gap-y-3 lg:grid-cols-[auto_minmax(0,1fr)]">
            <h1 className="text-[clamp(1.9rem,5vw,5.25rem)] font-bold leading-[1.06] tracking-[-0.055em]">I need</h1>
            <nav aria-label="services" className="needs">
              {NEEDS.map((n) => (
                <a key={n.to} href={`#${n.to}`} className="need" style={{ "--on": n.on } as CSSProperties}>{n.text}</a>
              ))}
            </nav>
          </div>
          <p className="page-lead mt-10 lg:mt-16">pick one. every section has something to press, so you can see how I work before you message me.</p>
        </header>

        <div className="px-2 sm:px-4">
          <Chapter
            id="ai"
            title="an ai that shows its source."
            paper="#12c98f"
            ink="#00231a"
            lead="it answers from your own documents, and every answer hangs on a thread to where it came from."
            more="assistants, search over your files, reading photos and scans. if the answer isn't there, it says so and gets a person. there's a backup for when one ai provider goes down."
            tools="python, fastapi, pgvector, gemini, groq, mistral"
            proof={<><Story slug="lynktern">lynktern's tutor works like this</Story></>}
          >
            <AskDemo />
          </Chapter>

          <Chapter
            id="models"
            title="a model taught one job."
            paper="#141414"
            ink="#ffffff"
            lead="I take a small model, teach it your task, and prove it got better."
            more="I build the data, train it, compare it with doing nothing, and tell you what still fails. this one still leaves some pidgin words untranslated going back to english, and I published that too."
            tools="pytorch, lora, hugging face, scikit-learn"
            proof={<><Story slug="naija-pidgin-lm">read the story</Story><a href="https://github.com/codewithlambert/naija-pidgin-lm" target="_blank" rel="noopener noreferrer" className="deck-link">check the code</a></>}
          >
            <GuessDemo />
          </Chapter>

          <Chapter
            id="products"
            title="apps people log in to."
            paper="#c92f17"
            ink="#ffffff"
            lead="the customer, the staff and you, all looking at the same thing at the same time."
            more="full products and back offices: orders, stock, customers, payments, staff roles and reports. who can see what is enforced in the database, not hidden on the screen."
            tools="next.js, react, typescript, supabase, postgresql"
            proof={<><Story slug="cha-chow">cha chow</Story><Story slug="ada-atelier">ada atelier</Story><Story slug="lynktern">lynktern</Story></>}
          >
            <OrderDemo />
          </Chapter>

          <Websites />

          <section id="films" className="chapter flex min-h-[34rem] flex-col justify-end lg:min-h-[48rem]" style={{ "--paper": "#0c0c0c", "--ink": "#fff" } as CSSProperties}>
            <video src="/motion/reel-loop.mp4" poster="/motion/lynktern-whole-degree.jpg" autoPlay muted loop playsInline aria-label="clip from the lynktern launch film" className="absolute inset-x-0 top-0 aspect-video w-full object-cover lg:h-full" />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,#0c0c0c_30%,transparent_75%)]" />
            <div className="relative">
              <h2>launch films.</h2>
              <div className="mt-6 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
                <p className="max-w-[46ch] text-lg leading-relaxed lg:text-xl">
                  under a minute, and people get what you made. I do the script, the motion, the real product screens, the sound and the voiceover.
                </p>
                <Link to="/motion" className="btn btn-solid self-start lg:self-auto">watch the films</Link>
              </div>
            </div>
          </section>
        </div>

        <div className="page !pt-0">
          <section className="sect split">
            <h2 className="block-title">how long it takes.</h2>
            <div>
              <p className="text-[clamp(4.5rem,15vw,15rem)] font-bold leading-[0.82] tracking-[-0.065em]">4 days.</p>
              <p className="page-lead mt-8 !max-w-[42ch]">about that for most builds, depending on the scope. a bigger one takes longer, and I'll tell you how long before we start.</p>
            </div>
          </section>

          <section className="sect split">
            <h2 className="block-title">how it goes.</h2>
            <ol>
              {STEPS.map((s, i) => (
                <li key={s.title} className="grid gap-x-8 gap-y-2 border-t border-white/20 py-7 last:border-b sm:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,1.4fr)]">
                  <span className="text-xl tabular-nums text-muted-foreground">{i + 1}</span>
                  <h3 className="text-3xl font-bold tracking-[-0.04em]">{s.title}</h3>
                  <p className="text-lg leading-relaxed text-foreground/80">{s.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="sect">
            <h2 className="page-title max-w-[13ch]">{closing()}</h2>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/contact" className="btn btn-solid">tell me</Link>
              <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn btn-line">whatsapp me</a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

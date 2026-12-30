import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createFileRoute, Link, Outlet, useMatchRoute } from "@tanstack/react-router";
import { Navigation } from "@/components/Navigation";
import { MotionCard } from "@/components/MotionCard";
import { CARDS, Film } from "@/components/ProjectDeck";
import { HaiseStage } from "@/components/work/HaiseStage";
import { PidginStage } from "@/components/work/PidginStage";
import { SpinStage } from "@/components/work/SpinStage";
import { BudgetStage, FactsStage, KnitStage, OrderStage, ParcelStage, RoomStage } from "@/components/work/MoreStages";
import { Lamps } from "@/components/story/small";
import { MOTION } from "@/lib/motion";
import { PROJECTS_BY_SLUG } from "@/lib/projects";

export const Route = createFileRoute("/work")({
  head: () => ({
    meta: [
      { title: "work · lambert." },
      { name: "description", content: "Projects by Lambert: lynktern, a Pidgin language model, haise, cha chow, ada atelier and more" },
    ],
  }),
  component: WorkPage,
});

/** The film runs only while it's on screen. */
function FilmStage() {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { threshold: 0.25 });
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);
  return <div ref={box} className="absolute inset-0"><Film open={near} /></div>;
}

const STAGES: Record<string, ReactNode> = {
  lynktern: <FilmStage />,
  "naija-pidgin-lm": <PidginStage />,
  haise: <HaiseStage />,
  "cha-chow": <SpinStage />,
  "ada-atelier": <OrderStage />,
  bahdel: <FactsStage />,
  aesthura: <RoomStage />,
  "classiq-store": <BudgetStage />,
  nxlstchz: <KnitStage />,
  shipixa: <ParcelStage />,
  "ai-siwes-logbook-generator": <div className="lamp-stage absolute inset-0 p-5 lg:p-12"><Lamps /></div>,
};

type CaseCard = { slug: string; name: string; line: string; story: string; tools: string; paper: string; ink: string; stage?: string };
const MORE: CaseCard[] = [
  { slug: "aesthura", name: "aesthura", line: "see the rooms, then book the designer.", story: "an interior designer's work was on instagram and the bookings were in whatsapp. now people walk through the finished rooms, pick a service and ask for a date in three steps.", tools: "next.js, tailwind, and the photos do the talking", paper: "#c9cdb8", ink: "#1b2119", stage: "#0b0c0a" },
  { slug: "classiq-store", name: "classiq store", line: "a shoe and bag store with a stylist built in.", story: "tell nova your budget and she only shows you what fits it. when your bag is full, the order goes to whatsapp as one message, because that's where people already buy.", tools: "next.js, supabase, groq", paper: "#a9bdd6", ink: "#0f1a2b", stage: "#c3cad9" },
  { slug: "nxlstchz", name: "nxlstchz", line: "a crochet streetwear brand, with a home outside social media.", story: "every piece is made by a hand, so the site had to feel like one made it too. go on, add a few stitches.", tools: "next.js, tailwind, and a lot of yarn", paper: "#93b498", ink: "#0d1a10", stage: "#33463a" },
  { slug: "shipixa", name: "shipixa", line: "where's my parcel, answered without a call.", story: "the sender posts one update. it joins the timeline and an email goes to the person waiting. a side project, paused for now, and I'd rather say that than pretend.", tools: "next.js, supabase, resend for the emails", paper: "#d9a566", ink: "#241303", stage: "#1f3fbf" },
  { slug: "ai-siwes-logbook-generator", name: "logbook ai", line: "keeps the logbook writing when every main ai is down.", story: "lynktern writes logbooks with ai, and sometimes every ai is down on the same night. this small service is the last one awake.", tools: "python, fastapi, mistral", paper: "#e6ebff", ink: "#101a3a", stage: "#101a3a" },
];

function Case({ card }: { card: CaseCard }) {
  const p = PROJECTS_BY_SLUG[card.slug];
  return (
    <article className="case" style={{ "--paper": card.paper, "--ink": card.ink } as CSSProperties}>
      <div className="case-stage" style={{ background: card.stage ?? card.paper }}>
        {STAGES[card.slug] ?? <img src={p.img} alt={`${p.title} home page`} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-left-top" />}
      </div>
      <div className="case-body">
        <p className="mb-10 self-end text-lg font-semibold lg:mb-0">{p.live ? "live" : p.status}</p>
        <div className="mt-auto">
          <h2>{card.name}</h2>
          <p className="mt-4 text-xl font-semibold leading-snug tracking-[-0.02em]">{card.line}</p>
          <p className="mt-3 text-lg leading-relaxed">{card.story}</p>
          <p className="mt-4 text-lg opacity-75">{card.tools}</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-lg font-semibold">
            <Link to="/work/$projectId" params={{ projectId: card.slug }} className="deck-link" aria-label={`read the ${card.name} story`}>read the story</Link>
            {(p.live ?? p.github) && (
              <a href={p.live ?? p.github} target="_blank" rel="noopener noreferrer" className="deck-link" aria-label={`open ${card.name}${p.live ? "" : " on github"}`}>
                {p.live ? "visit site" : "see the code"}
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

const DESIGNS = [
  { slug: "gele", title: "gele", desc: "a made-up café. both drinks are 3D models, down to the water on the cup. tap one to order it." },
  { slug: "gele-fusion", title: "gele, the menu", desc: "one drink at a time. swipe through four and the whole page changes colour with them." },
  { slug: "tendon", title: "tendon", desc: "a made-up AI that does the job instead of talking about it. hand it something." },
  { slug: "yonda", title: "yonda", desc: "a made-up VR headset. put it on and stand on a Lagos bridge with no traffic." },
];

// These are standalone pages in /public, so a plain link and not a router one.
function Design({ design: d }: { design: (typeof DESIGNS)[number] }) {
  return (
    <li>
      <a href={`/designs/${d.slug}/index.html`} className="group block">
        <span className="block overflow-hidden rounded-2xl bg-white/10">
          <img src={`/designs/${d.slug}/cover.webp`} alt="" width={1200} height={750} loading="lazy" className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
        </span>
        <span className="mt-5 block text-2xl font-bold tracking-[-0.04em] lg:text-4xl">{d.title}</span>
        <span className="mt-1.5 block max-w-[44ch] text-lg leading-snug text-muted-foreground group-hover:text-foreground">{d.desc}</span>
      </a>
    </li>
  );
}

function WorkPage() {
  const isCaseStudy = useMatchRoute()({ to: "/work/$projectId", fuzzy: false });
  if (isCaseStudy) return <Outlet />;

  return (
    <div className="bg-background pb-28 lg:pb-0">
      <Navigation />
      <main>
        <header className="page !pb-10 lg:!pb-16">
          <h1 className="page-title">open any of them.</h1>
          <p className="page-lead mt-6 !max-w-[46ch] lg:mt-8">every one started as a problem somebody had learned to live with. some of them you can press right here.</p>
        </header>

        <div className="px-2 sm:px-4">{[...CARDS, ...MORE].map((c) => <Case key={c.slug} card={c} />)}</div>

        <div className="page !pt-0">
          <section id="designs" className="sect scroll-mt-24">
            <h2 className="block-title">designs.</h2>
            <p className="mt-5 max-w-[46ch] text-lg text-muted-foreground lg:text-xl">landing pages for things that don't exist yet. open one and use it, they're real pages.</p>
            <ul className="mt-10 grid gap-x-3 gap-y-10 md:grid-cols-2 lg:mt-14">{DESIGNS.map((d) => <Design key={d.slug} design={d} />)}</ul>
          </section>

          <section className="sect">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="block-title">and the films.</h2>
              <Link to="/motion" className="text-link">all of the motion work</Link>
            </div>
            <div className="mt-10 grid gap-x-3 gap-y-10 md:grid-cols-6 lg:mt-14">{MOTION.map((piece, i) => <div key={piece.slug} className={i < 2 ? "md:col-span-3" : "md:col-span-2"}><MotionCard piece={piece} /></div>)}</div>
          </section>

          <section className="sect">
            <h2 className="page-title max-w-[11ch]">yours could be next.</h2>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/contact" className="btn btn-solid">tell me about it</Link>
              <Link to="/services" className="btn btn-line">what I do</Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

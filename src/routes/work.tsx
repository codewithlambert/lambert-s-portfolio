import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createFileRoute, Link, Outlet, useMatchRoute } from "@tanstack/react-router";
import { Navigation } from "@/components/Navigation";
import { MotionCard } from "@/components/MotionCard";
import { CARDS, Film } from "@/components/ProjectDeck";
import { Silk, strum, type SilkHandle } from "@/components/Silk";
import { HaiseStage } from "@/components/work/HaiseStage";
import { PidginStage } from "@/components/work/PidginStage";
import { SpinStage } from "@/components/work/SpinStage";
import { MOTION } from "@/lib/motion";
import { PROJECTS, PROJECTS_BY_SLUG, type Project } from "@/lib/projects";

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
};

function Case({ card }: { card: (typeof CARDS)[number] }) {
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

function Row({ project: p }: { project: Project }) {
  const silk = useRef<SilkHandle>(null);
  const ring = strum(silk);
  return (
    <li onPointerEnter={ring} onPointerLeave={ring}>
      <Link to="/work/$projectId" params={{ projectId: p.slug }} className="group grid grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-x-6 py-5 sm:grid-cols-[minmax(0,1fr)_11rem]">
        <span>
          <span className="block text-2xl font-bold tracking-[-0.04em] lg:text-4xl">{p.title}</span>
          <span className="mt-1.5 block text-lg leading-snug text-muted-foreground group-hover:text-foreground">{p.desc}</span>
          <span className="mt-1.5 block text-foreground/80">{p.live ? "live" : p.status}</span>
        </span>
        <img src={p.img} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-xl bg-white/10 object-cover object-top" />
      </Link>
      <Silk ref={silk} />
    </li>
  );
}

const DESIGNS = [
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
  const shown = new Set(CARDS.map((c) => c.slug));

  return (
    <div className="bg-background pb-28 lg:pb-0">
      <Navigation />
      <main>
        <header className="page !pb-10 lg:!pb-16">
          <h1 className="page-title">open any of them.</h1>
          <p className="page-lead mt-6 !max-w-[46ch] lg:mt-8">every one started as a problem somebody had learned to live with. some of them you can press right here.</p>
        </header>

        <div className="px-2 sm:px-4">{CARDS.map((c) => <Case key={c.slug} card={c} />)}</div>

        <div className="page !pt-0">
          <section className="sect split">
            <h2 className="block-title">also mine.</h2>
            <ul>{PROJECTS.filter((p) => !shown.has(p.slug)).map((p) => <Row key={p.slug} project={p} />)}</ul>
          </section>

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
            <div className="mt-10 grid gap-x-3 gap-y-10 md:grid-cols-3 lg:mt-14">{MOTION.map((piece) => <MotionCard key={piece.slug} piece={piece} />)}</div>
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

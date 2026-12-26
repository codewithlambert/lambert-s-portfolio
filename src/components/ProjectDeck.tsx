import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { TugStage } from "@/components/work/TugStage";
import { PROJECTS_BY_SLUG } from "@/lib/projects";

type Card = { slug: string; name: string; line: string; story: string; tools: string; paper: string; ink: string; stage?: string; art: (open: boolean) => ReactNode };

const Shot = ({ slug, alt, className = "object-top" }: { slug: string; alt: string; className?: string }) => (
  <img src={PROJECTS_BY_SLUG[slug].img} alt={alt} loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${className}`} />
);

/** The launch film plays only while its project is open. */
export function Film({ open }: { open: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (open && !still) ref.current?.play().catch(() => {});
    else ref.current?.pause();
  }, [open]);
  return (
    <video
      ref={ref}
      src="/motion/reel-loop.mp4"
      poster="/motion/lynktern-whole-degree.jpg"
      muted
      loop
      playsInline
      preload="metadata"
      aria-label="clip from the lynktern launch film"
      className="absolute left-0 top-1/2 aspect-video w-full -translate-y-1/2 object-cover [mask-image:linear-gradient(transparent,#000_14%,#000_86%,transparent)]"
    />
  );
}

function Scores() {
  const rows = [
    { name: "gemma 3 1b", before: 47.2, after: 83.1 },
    { name: "qwen3 1.7b", before: 65.8, after: 83.4 },
  ];
  const copy = 71.4;
  return (
    <figure className="absolute inset-0 flex text-white flex-col justify-center gap-3 p-6 sm:gap-8 sm:p-10 lg:p-14">
      <figcaption className="text-base text-white/70 sm:text-lg">
        english to pidgin score, out of 100
      </figcaption>
      <div className="relative flex flex-col gap-3 sm:gap-8">
        {rows.map((r) => (
          <div key={r.name}>
            <p className="mb-2 text-lg font-semibold sm:text-2xl">{r.name}</p>
            {[["before", r.before], ["after", r.after]].map(([when, score]) => (
              <div
                key={when}
                className={`mb-1.5 flex h-8 items-center gap-2.5 rounded-r-md px-3 text-sm font-semibold sm:h-12 sm:text-lg ${when === "after" ? "bg-white text-black" : "bg-white/15 text-white"}`}
                style={{ width: `${score}%` }}
              >
                <span className="font-normal opacity-75">{when}</span>
                <span>{score}</span>
              </div>
            ))}
          </div>
        ))}
        <span aria-hidden="true" className="absolute -bottom-3 top-0 border-l-2 border-dashed border-[#ff5a4f]" style={{ left: `${copy}%` }} />
      </div>
      <p className="text-sm text-[#ff8b83] sm:text-base">red line: just copying the english, {copy}</p>
    </figure>
  );
}

export const CARDS: Card[] = [
  {
    slug: "lynktern",
    name: "lynktern",
    line: "your whole degree, in one app.",
    story:
      "it knows your next class, teaches from your own notes and shows you the page the answer came from. when siwes comes, the logbook is already waiting. 429 students signed up to run their degree on it.",
    tools: "next.js, supabase, an ai tutor that shows you the page",
    paper: "#12c98f",
    ink: "#00231a",
    stage: "#fefef6",
    art: (open) => <Film open={open} />,
  },
  {
    slug: "naija-pidgin-lm",
    name: "naija-pidgin-lm",
    line: "I taught two small ai models pidgin.",
    story:
      "they started out worse than someone just copying the english. an hour on a free gpu later, both beat it. they still leave some words untranslated going back to english, so I published that too.",
    tools: "pytorch, lora, one free gpu",
    paper: "#fafafa",
    ink: "#000",
    stage: "#101010",
    art: () => <Scores />,
  },
  {
    slug: "haise",
    name: "haise",
    line: "an ai that remembers me.",
    story:
      "ask if my laptop can train models and it remembers I only have 8gb of ram. it can tell banter from a bad day, and it only roasts me during the banter.",
    tools: "flask, pgvector, a tone classifier I trained",
    paper: "#ff7a2f",
    ink: "#1d0800",
    stage: "#2a0d04",
    art: () => <Shot slug="haise" alt="haise's glowing holographic avatar" className="object-top" />,
  },
  {
    slug: "cha-chow",
    name: "cha chow",
    line: "jollof from the kitchen to your gate.",
    story:
      "you order, the kitchen sees it, the rider gets the trip, and you watch it come on a 3d map of port harcourt built from real streets. no more \"I'm almost there\".",
    tools: "react, supabase, a town drawn in three.js",
    paper: "#ffcf8f",
    ink: "#3a0d04",
    art: () => <Shot slug="cha-chow" alt="cha chow home page with a dish of party jollof" className="object-left" />,
  },
  {
    slug: "ada-atelier",
    name: "ada atelier",
    line: "a fashion brand, run from one screen.",
    story:
      "orders, stock, customers and the shop counter used to live in chats and spreadsheets. now they're in one place. mark an order as shipped and the customer gets the email by itself.",
    tools: "react, supabase, staff roles locked in the database",
    paper: "#d9d6cf",
    ink: "#161412",
    art: () => <Shot slug="ada-atelier" alt="ada atelier's store with a black leather bag" />,
  },
  {
    slug: "bahdel",
    name: "bahdel",
    line: "a contractor's site with nothing made up.",
    story:
      "the old one had a fake team, placeholder projects and prices nobody agreed to. I rebuilt it for a port harcourt company, and every figure on it is one they confirmed.",
    tools: "next.js, tailwind, zero made-up facts",
    paper: "#f0581a",
    ink: "#160800",
    art: () => <Shot slug="bahdel" alt="bahdel contracting services home page" />,
  },
  {
    slug: "tug",
    name: "tug",
    line: "a web that feels it when a site goes down.",
    story:
      "I was bored, so I tied every live site I've built to one spider. a slow one hangs slack. a dead one snaps, and the spider goes to look.",
    tools: "react, one serverless function, a spider",
    paper: "#e6ff3f",
    ink: "#141a00",
    stage: "#0a0a0a",
    art: (open) => open && <TugStage />,
  },
];

/**
 * One panel for all the work. Wide screens: a big stage beside the list, and pointing at a row changes the stage.
 * Phones: the same rows open in place. One project is always open.
 */
export function ProjectDeck() {
  const [open, setOpen] = useState(0);
  const deck = useRef<HTMLDivElement>(null);
  const tapped = useRef<{ row: HTMLElement; top: number } | null>(null);

  const pick = (i: number, row: HTMLElement) => {
    tapped.current = { row, top: row.getBoundingClientRect().top };
    setOpen(i);
  };

  // On a phone, closing a project above would push the tapped row away: hold it where the finger is.
  useLayoutEffect(() => {
    if (!tapped.current) return;
    const { row, top } = tapped.current;
    tapped.current = null;
    const moved = row.getBoundingClientRect().top - top;
    if (Math.abs(moved) > 1) window.scrollBy({ top: moved, behavior: "instant" });
    // Then bring the opened project into view if it opened low on the screen.
    if (!window.matchMedia("(min-width: 1024px)").matches && top > window.innerHeight * 0.25) window.scrollBy({ top: top - 16, behavior: "smooth" });
  }, [open]);

  const card = CARDS[open];

  return (
    <div
      ref={deck}
      className="deck"
      style={{ "--n": CARDS.length, "--open": open, "--paper": card.paper } as CSSProperties}
    >
      {CARDS.map((c, i) => {
        const p = PROJECTS_BY_SLUG[c.slug];
        const on = i === open;
        return (
          <div key={c.slug} className="deck-item" data-open={on} style={{ "--paper": c.paper, "--ink": c.ink } as CSSProperties}>
            <h3>
              <button
                type="button"
                id={`work-row-${i}`}
                aria-expanded={on}
                aria-controls={`work-panel-${i}`}
                onClick={(e) => pick(i, e.currentTarget)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse" && window.matchMedia("(min-width: 1024px)").matches) setOpen(i);
                }}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible") && window.matchMedia("(min-width: 1024px)").matches) setOpen(i);
                }}
                className="deck-row"
              >
                <span className="min-w-0">
                  <span className="block text-xl font-bold tracking-[-0.03em] lg:text-[1.65rem] lg:leading-tight">{c.name}</span>
                  <span className="deck-line mt-1 block text-[0.95rem] leading-snug lg:text-base">{c.line}</span>
                </span>
                <span className="shrink-0 text-sm lg:text-[0.95rem]">{p.live ? "live" : p.status}</span>
              </button>
            </h3>
            <div id={`work-panel-${i}`} role="region" aria-labelledby={`work-row-${i}`} className="deck-panel">
              <div className="deck-stage" style={{ background: c.stage ?? c.paper }}>{c.art(on)}</div>
              <div className="deck-info">
                <p className="max-w-[52ch] text-[1.05rem] leading-relaxed lg:text-lg">{c.story}</p>
                <div className="flex shrink-0 flex-wrap gap-x-6 gap-y-2 text-base font-semibold lg:flex-col lg:items-end lg:text-lg">
                  <Link to="/work/$projectId" params={{ projectId: c.slug }} className="deck-link" aria-label={`read the ${c.name} story`}>
                    read the story
                  </Link>
                  {(p.live ?? p.github) && (
                    <a href={p.live ?? p.github} target="_blank" rel="noopener noreferrer" className="deck-link" aria-label={`open ${c.name}${p.live ? "" : " on github"}`}>
                      {p.live ? "visit site" : "see the code"}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {/* The spider climbs its thread to the open project. */}
      <div aria-hidden="true" className="deck-thread">
        <img src="/spider-mark.webp" alt="" width={108} height={200} />
      </div>
    </div>
  );
}

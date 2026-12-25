import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { PROJECTS_BY_SLUG } from "@/lib/projects";

type Card = { slug: string; name: string; line: string; story: string; paper: string; ink: string; stage?: string; art: ReactNode };

const Shot = ({ slug, alt, className = "object-top" }: { slug: string; alt: string; className?: string }) => (
  <img src={PROJECTS_BY_SLUG[slug].img} alt={alt} loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${className}`} />
);

function Scores() {
  const rows = [
    { name: "gemma 3 1b", before: 47.2, after: 83.1 },
    { name: "qwen3 1.7b", before: 65.8, after: 83.4 },
  ];
  const copy = 71.4;
  return (
    <figure className="absolute inset-0 flex flex-col justify-center gap-3 p-6 sm:gap-8 sm:p-10 lg:p-14">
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

const CARDS: Card[] = [
  {
    slug: "lynktern",
    name: "lynktern",
    line: "your whole degree, in one app.",
    story:
      "it knows your next class, teaches from your own notes and shows you the page the answer came from. when siwes comes, the logbook is already waiting. 429 students run their degree on it.",
    paper: "#e9ebe2",
    ink: "#0d2a20",
    stage: "#fefef6",
    art: (
      <video
        src="/motion/reel-loop.mp4"
        poster="/motion/lynktern-whole-degree.jpg"
        autoPlay
        muted
        loop
        playsInline
        aria-label="clip from the lynktern launch film"
        className="absolute left-0 top-1/2 aspect-video w-full -translate-y-1/2 object-cover [mask-image:linear-gradient(transparent,#000_14%,#000_86%,transparent)]"
      />
    ),
  },
  {
    slug: "naija-pidgin-lm",
    name: "naija-pidgin-lm",
    line: "i taught two small ai models pidgin.",
    story:
      "they started out worse than someone just copying the english. an hour on a free gpu later, both beat it. they still leave some words untranslated going back to english, so i published that too.",
    paper: "#101010",
    ink: "#fafafa",
    art: <Scores />,
  },
  {
    slug: "haise",
    name: "haise",
    line: "an ai that remembers me.",
    story:
      "ask if my laptop can train models and it remembers i only have 8gb of ram. it can tell banter from a bad day, and it only roasts me during the banter.",
    paper: "#2a0d04",
    ink: "#ffe9dc",
    art: <Shot slug="haise" alt="haise's glowing holographic avatar" className="object-top" />,
  },
  {
    slug: "ada-atelier",
    name: "ada atelier",
    line: "a fashion brand, run from one screen.",
    story:
      "orders, stock, customers and the shop counter used to live in chats and spreadsheets. now they're in one place. mark an order as shipped and the customer gets the email by itself.",
    paper: "#d9d6cf",
    ink: "#161412",
    art: <Shot slug="ada-atelier" alt="ada atelier's store with a black leather bag" />,
  },
  {
    slug: "bahdel",
    name: "bahdel",
    line: "a contractor's site with nothing made up.",
    story:
      "the old one had a fake team, placeholder projects and prices nobody agreed to. i rebuilt it for a port harcourt company, and every figure on it is one they confirmed.",
    paper: "#e2590f",
    ink: "#160800",
    art: <Shot slug="bahdel" alt="bahdel contracting services home page" />,
  },
];

/** Full-size project cards that stack over each other as the page scrolls. */
export function ProjectStack() {
  const list = useRef<HTMLOListElement>(null);

  // A covered card sinks back a little. Stacking itself is plain CSS (position: sticky).
  useEffect(() => {
    const cards = [...(list.current?.children ?? [])] as HTMLElement[];
    if (!cards.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const tops = cards.map((c) => c.getBoundingClientRect().top);
      const height = cards[0].offsetHeight;
      cards.forEach((card, i) => {
        const gap = i + 1 < cards.length ? tops[i + 1] - tops[i] : height;
        const covered = Math.min(1, Math.max(0, 1 - gap / height));
        const face = card.firstElementChild as HTMLElement;
        face.style.transform = covered ? `scale(${1 - covered * 0.05})` : "";
        face.style.filter = covered ? `brightness(${1 - covered * 0.45})` : "";
      });
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <ol ref={list} className="project-stack">
      {CARDS.map((c, i) => {
        const p = PROJECTS_BY_SLUG[c.slug];
        return (
          <li key={c.slug} style={{ "--i": i } as React.CSSProperties}>
            <article
              className="relative grid h-full origin-top grid-rows-[minmax(0,1fr)_auto] overflow-hidden rounded-[1.75rem] lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:grid-rows-1"
              style={{ background: c.paper, color: c.ink }}
            >
              <div className="relative min-h-0 overflow-hidden" style={{ background: c.stage }}>{c.art}</div>
              <div className="flex flex-col justify-between gap-5 p-6 sm:p-9 lg:p-11">
                <div className="flex items-baseline justify-between gap-4 text-base lg:text-lg">
                  <p className="font-semibold">{c.name}</p>
                  {p.live ? (
                    <a href={p.live} target="_blank" rel="noopener noreferrer" className="relative z-10 underline decoration-current/40 underline-offset-4 hover:decoration-current">
                      {new URL(p.live).host}
                    </a>
                  ) : (
                    <p className="opacity-75">{p.status}</p>
                  )}
                </div>
                <div>
                  <h3 className="max-w-[17ch] text-balance text-[clamp(1.9rem,3.6vw,3.6rem)] font-bold leading-[0.98] tracking-[-0.045em]">{c.line}</h3>
                  <p className="mt-4 max-w-[42ch] text-[0.98rem] leading-relaxed opacity-85 lg:mt-6 lg:text-lg">{c.story}</p>
                  <Link
                    to="/work/$projectId"
                    params={{ projectId: c.slug }}
                    className="mt-5 inline-block text-base font-semibold underline decoration-2 underline-offset-[6px] after:absolute after:inset-0 lg:mt-8 lg:text-lg"
                    aria-label={`read the ${c.name} story`}
                  >
                    read the story
                  </Link>
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}

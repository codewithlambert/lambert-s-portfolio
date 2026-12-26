import { useRef, type CSSProperties } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Navigation } from "@/components/Navigation";
import { BusinessCard } from "@/components/BusinessCard";
import { GithubGraph } from "@/components/GithubGraph";
import { NoteDemo } from "@/components/NoteDemo";
import { Silk, strum, type SilkHandle } from "@/components/Silk";
import { PROJECTS } from "@/lib/projects";

const skills = [
  ["ai", "pytorch, lora fine-tuning, scikit-learn, pgvector, ocr + llm pipelines, prompt engineering, gemini, groq, mistral and openai apis"],
  ["backend", "python, fastapi, node.js, postgresql, supabase, mysql, firebase, firestore, rest apis, auth & rbac, multi-tenant architecture"],
  ["frontend", "typescript, javascript, react, next.js, vite, tailwind css"],
  ["motion", "remotion, blender, three.js, motion design, kinetic typography"],
  ["tools", "git, github, vercel, cloudflare workers, postman"],
];
/** [what I did, who for, when], kept apart so a company of my own, paid work and training don't read as the same thing. */
const experience: [string, string[][]][] = [
  ["my company", [["founder & ceo. I run the product, the code and the launch films", "lynktern", "june 2026 to present"]]],
  ["client work, freelance since 2024", [
    ["the whole back office, on contract", "ada atelier", "2026"],
    ["the web app and its launch film", "cha chow", "2026"],
    ["the website and its launch film", "aesthura", "2026"],
  ]],
  ["my own projects", [["open research: teaching small ai models pidgin", "naija-pidgin-lm", "2026"], ["a personal ai with a memory", "haise", ""]]],
  ["training", [["software development intern", "niit port harcourt", "2025"]]],
];

const STUDENTS = 445;

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "about · lambert." },
      { name: "description", content: "About Lambert, an AI engineer and full-stack developer in Port Harcourt, Nigeria" },
    ],
  }),
  component: AboutPage,
});

function Job({ job: [role, company, year] }: { job: string[] }) {
  const silk = useRef<SilkHandle>(null);
  const ring = strum(silk);
  return (
    <li onPointerEnter={ring} onPointerLeave={ring}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
        <span className="text-2xl font-bold tracking-[-0.035em]">{company}</span>
        <span className="text-muted-foreground">{year}</span>
        <span className="w-full text-lg text-foreground/80">{role}</span>
      </div>
      <Silk ref={silk} />
    </li>
  );
}

const panel = (paper: string, ink: string) => ({ "--paper": paper, "--ink": ink, background: paper, color: ink }) as CSSProperties;

function AboutPage() {
  const live = PROJECTS.filter((p) => p.live).length;
  return (
    <div className="overflow-x-clip bg-background pb-28 lg:pb-0">
      <Navigation />
      <main className="page">
        <h1 className="page-title">nobody asked.<br />I built it anyway.</h1>

        {/* Story, skills and jobs on the left; the video stays beside them. */}
        <div className="mt-12 grid gap-12 lg:mt-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-[8vw]">
          <figure className="lg:sticky lg:top-28 lg:order-2 lg:self-start">
            <video src="/lambert-portrait.mp4" poster="/lambert-portrait.webp" autoPlay loop muted playsInline aria-label="lambert, hand on his chin, looking at the camera" className="aspect-[3/4] w-full rounded-[1.75rem] bg-white/5 object-cover" />
            <figcaption className="mt-4 text-lg leading-snug">
              Dorborobari Samuel Lambert
              <span className="block text-muted-foreground">port harcourt, nigeria. backed by God.</span>
            </figcaption>
          </figure>

          <div className="min-w-0 lg:order-1">
            <div className="max-w-[60ch] space-y-6 text-xl leading-relaxed text-foreground/85 lg:text-[1.4rem] lg:leading-[1.55]">
              <p>I wanted to know how things worked, then I wanted to build my own, and I never found a good reason to stop.</p>
              <p>I study computer science at Rivers State University. the degree gives me the theory. everything else came from freelance work since 2024, training at NIIT Port Harcourt, and more nights than I can count watching my own code fail in front of real users until it didn't.</p>
              <p>then SIWES happened to everyone around me. logbooks written by hand, reports nobody was ever taught to write, placements found through whoever you know. so I built <Link to="/work/$projectId" params={{ projectId: "lynktern" }} className="font-semibold text-foreground underline decoration-2 underline-offset-4">lynktern</Link>. now it carries the whole degree: the timetable, the notes, the exams, the internship, the final-year project.</p>
              <p>I design it, I build it, I ship it, then I make the film that tells people why it matters. each one keeps the others honest.</p>
            </div>
            <Link to="/resume" className="btn btn-line mt-9">see my resume</Link>

            <section className="pt-20 lg:pt-28">
              <h2 className="block-title">what I work with.</h2>
              <dl className="mt-8">
                {skills.map(([label, items]) => (
                  <div key={label} className="grid gap-x-6 gap-y-1 border-t border-white/20 py-5 last:border-b sm:grid-cols-[8rem_minmax(0,1fr)]">
                    <dt className="text-xl font-bold tracking-[-0.03em]">{label}</dt>
                    <dd className="text-lg leading-relaxed text-foreground/80">{items}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="pt-20 lg:pt-28">
              <h2 className="block-title">where I've worked.</h2>
              {experience.map(([kind, jobs]) => (
                <div key={kind} className="mt-10 first-of-type:mt-6">
                  <h3 className="text-lg text-muted-foreground">{kind}</h3>
                  <ul>{jobs.map((job) => <Job key={job[1]} job={job} />)}</ul>
                </div>
              ))}
            </section>
          </div>
        </div>

        <section className="sect">
          <blockquote className="mx-auto max-w-[17ch] text-center text-[clamp(2.4rem,6.4vw,6.75rem)] font-bold leading-[0.96] tracking-[-0.055em] [text-wrap:balance]">polish is easy. working is rare.</blockquote>
          <p className="page-lead mx-auto mt-8 !max-w-[46ch] text-center">I build for a student at eleven at night, the day before a deadline, on a cheap phone and a bad connection. that's where software tells the truth about itself.</p>
        </section>

        <section className="sect" aria-label="numbers">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
            {[["2+", "years building"], [PROJECTS.length, "projects built"], [live, "live right now"], [STUDENTS, "students signed up to lynktern"]].map(([n, label]) => (
              <div key={label} className="flex flex-col-reverse justify-end border-t border-white/20 pt-5">
                <dt className="mt-2 text-lg text-muted-foreground">{label}</dt>
                <dd className="text-[clamp(3.75rem,8.5vw,8.5rem)] font-bold leading-[0.9] tracking-[-0.06em]">{n}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="sect">
          <h2 className="page-title max-w-[12ch]">what you're hiring.</h2>
          <div className="mt-10 grid gap-3 lg:mt-16 lg:grid-cols-12">
            <article className="flex flex-col rounded-[1.75rem] p-6 lg:col-span-5 lg:row-span-2 lg:p-8" style={panel("#ff7a2f", "#1d0800")}>
              <NoteDemo />
              <div className="mt-14 lg:mt-auto lg:pt-20">
                <h3 className="text-3xl font-bold tracking-[-0.04em] lg:text-4xl">ai that tells the truth.</h3>
                <p className="mt-2 max-w-[48ch] text-lg leading-relaxed">lynktern reads students' handwritten logbooks, so I had to care about this. the note above is a made-up example.</p>
              </div>
            </article>
            <article className="flex flex-col overflow-hidden rounded-[1.75rem] p-6 lg:col-span-7 lg:p-8" style={panel("#12c98f", "#00231a")}>
              <div className="company">
                <span aria-hidden="true">Lynktern</span>
                <img src="/lynktern-logo.svg" alt="lynktern logo, a smiling green backpack" width={480} height={480} loading="lazy" />
              </div>
              <h3 className="mt-auto pt-10 text-3xl font-bold leading-none tracking-[-0.04em] lg:text-5xl">{STUDENTS} students. one of me.</h3>
              <p className="mt-4 max-w-[52ch] text-lg leading-relaxed">that's how many signed up to lynktern, my startup. when it breaks the night before an exam, my phone is the one that rings. I'll look after yours the same way.</p>
              <a href="https://lynktern.pro" target="_blank" rel="noopener noreferrer" className="deck-link mt-5 self-start text-lg font-semibold">see lynktern</a>
            </article>
            <article className="flex min-h-[17rem] flex-col justify-end rounded-[1.75rem] p-6 lg:col-span-4 lg:col-start-6 lg:p-8" style={panel("#00231a", "#fff")}>
              <h3 className="text-3xl font-bold leading-none tracking-[-0.04em]">someone who sees the whole system.</h3>
              <p className="mt-4 text-lg leading-relaxed">how data moves, how people behave, where it breaks. I look at the whole machine before I touch one part.</p>
            </article>
            <article className="flex min-h-[17rem] flex-col justify-end rounded-[1.75rem] p-6 lg:col-span-3 lg:p-8" style={panel("#1c1c1c", "#fff")}>
              <h3 className="text-3xl font-bold leading-none tracking-[-0.04em]">one name on it.</h3>
              <p className="mt-4 text-lg leading-relaxed text-white/80">I write the code, so I answer for everything that ships, good or bad.</p>
            </article>
            <article className="grid overflow-hidden rounded-[1.75rem] lg:col-span-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" style={panel("#d6b48c", "#1c1206")}>
              <div className="flex flex-col justify-end p-6 lg:p-10">
                <h3 className="text-3xl font-bold leading-none tracking-[-0.04em] lg:text-5xl">from the first sketch to the launch film.</h3>
                <p className="mt-4 text-lg leading-relaxed">design, database, backend, launch, then the film. nothing gets thrown over a wall, because there is no wall.</p>
                <Link to="/motion" className="deck-link mt-6 self-start text-lg font-semibold">watch the films</Link>
              </div>
              <img src="/motion/aesthura-promo.jpg" alt="frame from the aesthura brand film" loading="lazy" className="h-full w-full object-cover" />
            </article>
          </div>
        </section>

        <div className="sect empty:hidden"><GithubGraph /></div>

        <section className="sect grid gap-14 !pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:!pt-16">
          <div>
            <h2 className="page-title max-w-[12ch]">still early.<br />still building.</h2>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/contact" className="btn btn-solid">hire me</Link>
              <Link to="/work" className="btn btn-line">see my work</Link>
            </div>
          </div>
          <BusinessCard />
        </section>
      </main>
    </div>
  );
}

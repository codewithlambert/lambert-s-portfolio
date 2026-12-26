import { useState, type CSSProperties, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Navigation } from "@/components/Navigation";
import { STORIES } from "@/components/story";
import { StoryPage, StoryPlayer } from "@/components/story/Story";
import { PidginAnswers, PidginLimits, PidginRerun, PidginTest, PidginTraining } from "@/components/work/PidginEvidence";
import { CARDS } from "@/components/ProjectDeck";
import { PROJECTS, PROJECTS_BY_SLUG } from "@/lib/projects";

export const Route = createFileRoute("/work/$projectId")({
  head: ({ params }) => {
    const p = PROJECTS_BY_SLUG[params.projectId];
    return { meta: [{ title: `${p?.title || "project"} · lambert.` }, { name: "description", content: p?.tagline || "Project case study" }] };
  },
  component: ProjectPage,
});

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="split border-t border-white/20 py-10 lg:py-16">
    <h2 className="block-title !text-[clamp(1.75rem,2.8vw,2.75rem)]">{title}</h2>
    <div className="min-w-0 max-w-[62ch] text-lg leading-relaxed text-foreground/85 lg:text-xl lg:leading-relaxed">{children}</div>
  </section>
);
const Points = ({ items }: { items: string[] }) => (
  <ul className="space-y-4">{items.map((x) => <li key={x} className="border-b border-white/15 pb-4 last:border-0 last:pb-0">{x}</li>)}</ul>
);

/** Real reviews from lynktern.pro, word for word. */
const STUDENTS_SAY = [
  { name: "Iibienaan Oruan", words: "From getting placement to sorting out your logbook, report and even defense preparation, this app is a lifesaver and makes IT so much easier. It saves time and reduces the stress involved in the whole IT process. Highly recommended!" },
  { name: "Dapa Alexa Mienye", words: "The most useful feature for me was the logbook assistant. It helped me generate proper weekly entries without guessing what to write, considering how lazy I can get. It made my logbook filling much easier." },
];

/** Story first, unless they asked for the page before, or their device has motion turned off. */
const wantsPage = () => {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  try { return sessionStorage.getItem("read-as") === "page"; } catch { return false; }
};

function ProjectPage() {
  const { projectId } = Route.useParams();
  return <Project key={projectId} projectId={projectId} />;
}

function Project({ projectId }: { projectId: string }) {
  const [asPage, setAsPage] = useState(wantsPage);
  const read = (page: boolean) => {
    setAsPage(page);
    window.scrollTo({ top: 0, behavior: "instant" });
    try { sessionStorage.setItem("read-as", page ? "page" : "story"); } catch { /* private window */ }
  };
  const p = PROJECTS_BY_SLUG[projectId];
  if (!p) {
    return (
      <div className="bg-background">
        <Navigation />
        <main className="page">
          <h1 className="page-title">no such project.</h1>
          <Link to="/work" className="btn btn-solid mt-10">see all my work</Link>
        </main>
      </div>
    );
  }
  const card = CARDS.find((c) => c.slug === p.slug);
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];

  const links = (
    <>
      {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="scene-go">visit {p.title}</a>}
      {!p.live && p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="scene-go">see the code</a>}
      <Link to="/work/$projectId" params={{ projectId: next.slug }} className="scene-go scene-go-line">next: {next.title}</Link>
    </>
  );
  const told = STORIES[p.slug];
  const story = told && { ...told, scenes: told.scenes.map((s, i) => (i === told.scenes.length - 1 ? { ...s, text: <>{s.text}<span className="mt-7 flex flex-wrap gap-3">{links}</span></> } : s)) };
  if (story && !asPage) return <StoryPlayer story={story} onPage={() => read(true)} />;

  return (
    <div className="bg-background pb-28 lg:pb-0">
      <Navigation />
      {story && (
        <div className="pt-24 lg:pt-28">
          <div className="mb-4 flex justify-end px-5 sm:px-8 lg:px-12"><button type="button" className="btn btn-line" onClick={() => read(false)}>play as a story</button></div>
          <StoryPage story={story} />
        </div>
      )}
      <main className="page">
        {story ? <h2 className="page-title">the details.</h2> : <h1 className="page-title [overflow-wrap:anywhere]">{p.title}.</h1>}
        <div className="mt-6 flex flex-col gap-7 lg:mt-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="page-lead !max-w-[46ch]">{p.tagline}</p>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-solid">visit site</a>}
            {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-line">see the code</a>}
            {!p.live && !p.github && <p className="text-lg font-semibold">{p.status}. no public link yet.</p>}
          </div>
        </div>

        {(!story || p.video) && <div className="mt-10 overflow-hidden rounded-[1.75rem] lg:mt-16 lg:rounded-[2.25rem]" style={{ background: card?.stage ?? card?.paper ?? "#161616" } as CSSProperties}>
          {p.video ? (
            <video src={p.video} poster="/motion/lynktern-whole-degree.jpg" controls playsInline preload="metadata" aria-label={`${p.title} launch film`} className="aspect-video w-full" />
          ) : (
            <img src={p.img} alt={`${p.title} preview`} className="mx-auto max-h-[85vh] w-full object-contain" />
          )}
        </div>}

        <div className="mt-12 lg:mt-24">
          <Part title="the problem."><p>{p.problem}</p></Part>
          <Part title="what I built."><p>{p.overview}</p></Part>
          <Part title="what it does."><Points items={p.features} /></Part>
          <Part title="how it works."><p>{p.howItWorks}</p><p className="mt-6 text-muted-foreground">{p.stack.join(", ")}</p></Part>
          {p.slug === "lynktern" && (
            <Part title="what students say.">
              <div className="space-y-8">
                {STUDENTS_SAY.map(({ name, words }) => (
                  <figure key={name} className="border-b border-white/15 pb-8 last:border-0 last:pb-0">
                    <blockquote className="text-xl leading-snug text-white lg:text-2xl lg:leading-snug">“{words}”</blockquote>
                    <figcaption className="mt-4"><b className="text-white">{name}</b>, computer science, 300 level</figcaption>
                  </figure>
                ))}
              </div>
            </Part>
          )}
          {p.slug === "naija-pidgin-lm" && (
            <>
              <Part title="read its answers."><PidginAnswers /></Part>
              <Part title="how I tested it."><PidginTest /></Part>
              <Part title="how I trained it."><PidginTraining /></Part>
              <Part title="where it still fails."><PidginLimits /></Part>
              <Part title="run it yourself."><PidginRerun /></Part>
            </>
          )}
          {p.challenges && <Part title="the hard parts."><Points items={p.challenges} /></Part>}
          <Part title="where it stands."><p>{p.impact}</p></Part>
          <Part title="what's next."><Points items={p.future} /></Part>
        </div>

        <Link to="/work/$projectId" params={{ projectId: next.slug }} className="group block border-t border-white/20 pt-10 lg:pt-16">
          <span className="text-xl text-muted-foreground">next project</span>
          <span className="page-title mt-2 block text-foreground/80 [overflow-wrap:anywhere] group-hover:text-foreground">{next.title}.</span>
        </Link>
      </main>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { StatCounter } from "@/components/StatCounter";
import { GithubGraph } from "@/components/GithubGraph";
import { PROJECTS } from "@/lib/projects";

const skills = [
  { label: "ai", items: ["pytorch", "lora fine-tuning", "scikit-learn", "pgvector", "ocr + llm pipelines", "prompt engineering", "gemini api", "groq api", "mistral ai", "openai api"] },
  { label: "backend", items: ["python", "fastapi", "node.js", "postgresql", "supabase", "mysql", "firebase", "firestore", "rest apis", "auth & rbac", "multi-tenant architecture"] },
  { label: "frontend", items: ["typescript", "javascript", "react", "next.js", "vite", "tailwind css"] },
  { label: "motion", items: ["remotion", "blender", "three.js", "motion design", "kinetic typography"] },
  { label: "tools", items: ["git", "github", "vercel", "cloudflare workers", "postman"] },
];
const experience = [
  ["founder & engineer", "lynktern", "june 2026 to present"],
  ["full-stack developer (contract)", "ada atelier", "2026"],
  ["full-stack developer", "cha chow", "2026"],
  ["motion designer", "lynktern motion studio", "2026 to present"],
  ["motion designer (client films)", "cha chow · aesthura", "2026"],
  ["intern", "niit port harcourt", "2025"],
  ["freelance developer", "independent", "2024 to present"]
];
const strengths = [
  { title: "systems thinking", text: "I think in flows, not pages. How data moves, how people behave, where it breaks at scale. I see the whole machine before I touch a single part." }, 
  { title: "ai that tells the truth", text: "My AI doesn't invent. It cites the page, marks what it can't read, and says when it isn't sure. Anything else is a liability with a nice interface." }, 
  { title: "full-stack execution", text: "Idea, design, database, backend, deployment, launch film. I carry it the whole way. Nothing gets thrown over a wall, because there is no wall." }, 
  { title: "ownership", text: "I build alone and I answer for everything that ships. Good or bad, it has my name on it. That's exactly how I want it." }
];

export const Route = createFileRoute("/about")({ 
  head: () => ({ 
    meta: [
      { title: "about · lambert." }, 
      { name: "description", content: "About Lambert, an AI engineer and full-stack developer in Port Harcourt, Nigeria" }
    ] 
  }), 
  component: AboutPage 
});

function AboutPage() {
  useScrollAnimation();

  return (
    <div className="min-h-screen bg-background pb-32 lg:pb-0 page-transition">
      <Navigation />
      
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24">
        {/* Header */}
        <header className="mb-20">
          <p className="text-eyebrow">about</p>
          <div className="mt-6 grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:items-start">
            <div>
              <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
                nobody asked.<br />I built it anyway.
              </h1>
              <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
                <p>Nobody handed me a roadmap. I wanted to know how things worked, then I wanted to build my own, and I never found a good reason to stop.</p>
                <p>I study computer science at Rivers State University. The degree gives me the theory. Everything else came from building: freelance projects since 2024, training at NIIT Port Harcourt, client work like the Ada Atelier back office, and more nights than I can count watching my own code fail in front of real users until it didn't.</p>
                <p>Then I watched SIWES happen to everyone around me. Logbooks written by hand. Reports nobody was ever taught to write. Placements found through whoever you happen to know. I didn't complain about it. I built <span className="text-foreground font-medium">lynktern</span>.</p>
                <p>It started with SIWES. It's a full student companion now: the timetable and the deadlines, every course broken down topic by topic, an AI tutor that answers from your own notes and shows you the page, flashcards you can duel your classmates with, a revision plan for exam week, the internship, the report, the final-year project. 429 students signed up to run their degree on it.</p>
                <p>I don't hand things off. I design it, I build it, I ship it, and then I make the film that tells people why it matters. Doing all three isn't a flex. Each one keeps the others honest. The interface shows the code where it's wrong, the code shows the interface what it forgot, and the film shows both of them what the person on the other side actually cares about.</p>
              </div>
              <Link
                to="/resume"
                className="mt-8 inline-flex items-center gap-2 rounded-full border border-foreground/70 px-6 py-3 text-sm transition-colors hover:bg-foreground hover:text-background"
              >
                <Download className="h-4 w-4" />
                download resume
              </Link>
            </div>
            
            {/* Profile Card with Glassmorphism */}
            <div className="p-6 scroll-fade-in">
              <div className="aspect-[4/5] mb-4 overflow-hidden rounded-lg border border-white/10 bg-secondary/50">
                <video 
                  src="/Lambert.mp4" 
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    console.error('Video failed to load:', e);
                    (e.target as HTMLVideoElement).style.display = 'none';
                  }}
                />
              </div>
              <h3 className="text-base font-semibold text-foreground">DORBOROBARI SAMUEL LAMBERT</h3>
              <p className="mt-1 text-sm text-muted-foreground">port harcourt, nigeria</p>
              <p className="mt-1 text-xs text-muted-foreground/60">backed by God.</p>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="mb-16 scroll-fade-in">
          <p className="text-eyebrow mb-6">stats</p>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <StatCounter end={2} suffix="+" label="years building" delay={0} />
            <StatCounter end={PROJECTS.length} label="projects built" delay={0.1} />
            <StatCounter end={PROJECTS.filter((p) => p.live).length} label="live right now" delay={0.2} />
            <StatCounter end={429} label="students signed up" delay={0.3} />
          </div>
        </section>

        <GithubGraph />

        {/* Skills */}
        <section className="mb-16 scroll-fade-in">
          <p className="text-eyebrow mb-6">skills</p>
          <dl className="border-t border-white/10">
            {skills.map((group) => (
              <div key={group.label} className="grid gap-3 border-b border-white/10 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="text-base font-semibold sm:pt-1">{group.label}</dt>
                <dd className="flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <span key={skill} className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-foreground/85">
                      {skill}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Experience Table */}
        <section className="mb-16 scroll-fade-in">
          <p className="text-eyebrow mb-6">experience</p>
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 font-medium text-muted-foreground">role</th>
                    <th className="px-6 py-4 font-medium text-muted-foreground">company</th>
                    <th className="px-6 py-4 font-medium text-muted-foreground">year</th>
                  </tr>
                </thead>
                <tbody>
                  {experience.map(([role, company, year], i) => (
                    <tr key={role} className={i !== experience.length - 1 ? "border-b border-white/5" : ""}>
                      <td className="px-6 py-4 font-medium">{role}</td>
                      <td className="px-6 py-4">{company}</td>
                      <td className="px-6 py-4 text-muted-foreground">{year}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Philosophy */}
        <section className="mb-16 scroll-fade-in">
          <p className="text-eyebrow mb-6">philosophy</p>
          <div className="glass-card p-8 sm:p-10">
            <blockquote className="space-y-6 text-xl font-medium leading-relaxed sm:text-2xl">
              <p>"I build for the moment nobody is watching. Not the demo, not the launch post. A student at eleven at night, the day before a deadline, on a cheap phone and a bad connection. That's where software tells the truth about itself.</p>
              <p>So I make mine tell the truth too. AI that cites the page it used, marks what it couldn't read and says when it isn't sure. Systems that fail quietly and recover on their own instead of failing loudly in front of the one person who needed them.</p>
              <p>Polish is easy. Working is rare. I'd rather ship one thing that holds than ten that look good in a screenshot."</p>
            </blockquote>
          </div>
        </section>

        {/* What I Bring */}
        <section className="mb-16 scroll-fade-in">
          <p className="text-eyebrow mb-6">what I bring</p>
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">more than just code.</h2>
          <p className="mb-10 max-w-2xl text-lg text-muted-foreground">
            Features are easy to count. I care about what happens between them: where the data goes, where the user gets lost, where the system breaks first.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {strengths.map((item, i) => (
              <div key={item.title} className="tile scroll-fade-in" style={{ transitionDelay: `${i * 0.1}s` }}>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final Statement */}
        <div className="scroll-fade-in text-center">
          <p className="text-xl font-medium text-muted-foreground sm:text-2xl">
            still early. still building. and I'm not slowing down.
          </p>
        </div>
      </main>
    </div>
  );
}

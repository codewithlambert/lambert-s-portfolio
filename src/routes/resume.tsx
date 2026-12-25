import { createFileRoute } from "@tanstack/react-router";
import { Download, Mail, ExternalLink } from "lucide-react";
import { GithubIcon, TwitterIcon } from "hugeicons-react";
import { Navigation } from "@/components/Navigation";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: "resume · lambert." },
      { name: "description", content: "Resume of Dorborobari Samuel Lambert, full-stack developer and EdTech founder" },
    ],
  }),
  component: ResumePage,
});

const CONTACTS = [
  { label: "email", value: "igweajurijosph@gmail.com", href: "mailto:igweajurijosph@gmail.com", icon: Mail },
  { label: "github", value: "codewithlambert", href: "https://github.com/codewithlambert", icon: GithubIcon },
  { label: "x", value: "@_yk_lambert", href: "https://twitter.com/_yk_lambert", icon: TwitterIcon },
];

const skillGroups = [
  { label: "frontend engineering", items: ["react", "next.js", "vite", "tailwind css", "typescript"] },
  { label: "backend engineering", items: ["node.js", "python", "fastapi", "supabase (postgresql)", "firebase"] },
  { label: "ai systems", items: ["openai api", "gemini api", "groq llms", "mistral ai", "pytorch", "lora fine-tuning", "embeddings + pgvector", "model evaluation", "ocr + llm pipelines", "prompt engineering"] },
  { label: "database design", items: ["postgresql schema design", "relational modeling", "firestore"] },
  { label: "devops / tools", items: ["git", "github", "vercel", "cloudflare workers", "postman"] },
  { label: "motion design", items: ["remotion", "blender", "three.js", "kinetic typography", "product ui animation", "ffmpeg"] },
  { label: "system design", items: ["auth systems", "rbac", "multi-tenant architecture", "rest apis", "file processing pipelines"] },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-white/10 py-10 sm:py-12">
      <p className="text-eyebrow mb-6">{title}</p>
      {children}
    </section>
  );
}

function ResumePage() {
  return (
    <div className="min-h-screen bg-background pb-32 lg:pb-0 page-transition">
      <Navigation />

      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <p className="text-eyebrow">resume</p>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            download / print
          </button>
        </div>

        {/* Header */}
        <header className="mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            dorborobari samuel lambert
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">port harcourt, rivers state, nigeria</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {CONTACTS.map((c) => {
              const Icon = c.icon;
              return (
                <a
                  key={c.label}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-foreground/90 hover:border-white/20 hover:bg-white/10"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {c.value}
                </a>
              );
            })}
          </div>

          <p className="mt-8 text-sm font-medium uppercase tracking-[0.15em] text-muted-foreground">
            full-stack developer · ai systems engineer · motion designer · edtech founder
          </p>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-foreground/90">
            computer science student and full-stack engineer building production-grade software systems
            focused on ai-driven education infrastructure, automation, and scalable saas platforms.
          </p>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
            founder of <span className="text-foreground font-medium">lynktern</span>, an ai-powered siwes
            and internship infrastructure platform designed to replace manual logbook workflows with
            intelligent automation, structured reporting, and matching students with companies.
          </p>
        </header>

        <Section title="core technical skills">
          <div className="grid gap-6 sm:grid-cols-2">
            {skillGroups.map((group) => (
              <div key={group.label}>
                <p className="mb-2 text-sm font-semibold text-foreground">{group.label}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">{group.items.join(" · ")}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="selected projects">
          <div className="space-y-10">
            {/* Lynktern */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-semibold">lynktern: ai siwes, internship and study platform</h3>
                <a
                  href="https://lynktern.pro"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                  lynktern.pro <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">founder / full-stack engineer · 2025 to present</p>
              <p className="mt-4 leading-relaxed text-foreground/90">
                built and run a live ai platform for nigerian students: siwes logbooks, school-format reports,
                internship matching and a course workspace with an ai tutor that cites the student's own notes.
              </p>

              <p className="mt-6 text-sm font-semibold text-foreground">core system features</p>
              <ul className="list-disc pl-5 marker:text-muted-foreground mt-2 space-y-1.5 text-sm text-foreground/90">
                <li>ai-written logbook entries in each school's style, through a multi-provider fallback chain</li>
                <li>semantic internship matching on pgvector: listings compared with what students actually logged</li>
                <li>ai tutor with hybrid keyword and semantic retrieval, answering only from cited pages</li>
                <li>course notes tagged to outline topics by meaning, grouped by topic and week</li>
                <li>role-based dashboards (student, company, supervisor, admin)</li>
                <li>supervisor review and approval workflow system</li>
                <li>automated report generation with docx export pipeline</li>
                <li>cac-verified company onboarding and registration system</li>
              </ul>

              <p className="mt-6 text-sm font-semibold text-foreground">engineering contributions</p>
              <ul className="list-disc pl-5 marker:text-muted-foreground mt-2 space-y-1.5 text-sm text-foreground/90">
                <li>designed relational database architecture for multi-role saas system</li>
                <li>built authentication and authorization layer using supabase</li>
                <li>implemented secure file upload pipeline for cac document verification</li>
                <li>long ai work (ocr, report drafts, document reading) moved into supabase edge function background jobs</li>
                <li>ai health checks, per-feature quotas and cost tracking across mistral, groq, gemini and openrouter</li>
                <li>developed scalable dashboard architecture with role-based routing</li>
              </ul>

              <p className="mt-6 text-sm font-semibold text-foreground">product impact</p>
              <ul className="list-disc pl-5 marker:text-muted-foreground mt-2 space-y-1.5 text-sm text-foreground/90">
                <li>live platform actively supporting student workflows (429+ users onboarded)</li>
                <li>replaces manual siwes logbook writing with ai-assisted generation</li>
                <li>reduces time required for academic reporting and documentation</li>
              </ul>
            </div>

            {/* naija-pidgin-lm */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-semibold">naija-pidgin-lm: small language models for nigerian pidgin</h3>
                <a
                  href="https://github.com/codewithlambert/naija-pidgin-lm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                  github <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">independent research · 2026</p>
              <ul className="list-disc pl-5 marker:text-muted-foreground mt-4 space-y-1.5 text-sm text-foreground/90">
                <li>fine-tuned gemma 3 1b and qwen3 1.7b with lora on free gpus; both beat a copy-the-input baseline on all four translation tests</li>
                <li>raised qwen3 1.7b from 65.8 to 83.4 chrf++ on bbc-style english to pidgin (copying the input scores 71.4)</li>
                <li>published an open dataset of 13,669 english-pidgin pairs with each row's licence kept</li>
                <li>filtered training rows that overlap the test set, and used a paired bootstrap to compare the two models</li>
              </ul>
            </div>

            {/* Haise */}
            <div>
              <h3 className="text-xl font-semibold">haise: a personal ai with long-term memory</h3>
              <p className="mt-1 text-sm text-muted-foreground">side project</p>
              <ul className="list-disc pl-5 marker:text-muted-foreground mt-4 space-y-1.5 text-sm text-foreground/90">
                <li>semantic memory on supabase pgvector, with web search and memory saving as tools</li>
                <li>trained a six-mood tone classifier: 0.60 macro-f1 on cross-validation, against 0.17 for guessing</li>
                <li>built a 60-question retrieval benchmark and a behaviour eval harness with an llm judge</li>
              </ul>
            </div>

            {/* AI SIWES Logbook Generator System */}
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="text-xl font-semibold">ai logbook fallback service (lynktern module)</h3>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">ai systems engineer</p>
              <p className="mt-4 leading-relaxed text-foreground/90">
                a python/fastapi microservice that writes a formal entry from raw activities. it is the last
                fallback in lynktern's provider chain, so logbook writing keeps working when the main providers fail.
              </p>
              <p className="mt-6 text-sm font-semibold text-foreground">what it does</p>
              <ul className="list-disc pl-5 marker:text-muted-foreground mt-2 space-y-1.5 text-sm text-foreground/90">
                <li>stateless: activities and skills in, an entry and a summary out</li>
                <li>json-mode output checked for shape before it is returned</li>
                <li>internal shared secret between the service and the lynktern backend</li>
              </ul>
              <p className="mt-6 text-sm font-semibold text-foreground">tech</p>
              <p className="mt-2 text-sm text-muted-foreground">
                python · fastapi · mistral ai / llm api · prompt engineering pipeline
              </p>
            </div>

            {/* AI Logbook Digitizer */}
            <div>
              <h3 className="text-xl font-semibold">ai logbook digitizer (lynktern module)</h3>
              <p className="mt-1 text-sm text-muted-foreground">ai systems engineer</p>
              <p className="mt-4 leading-relaxed text-foreground/90">
                reads photos of a paper siwes logbook into dated rows, so students can catch up on weeks they
                wrote by hand.
              </p>
              <ul className="list-disc pl-5 marker:text-muted-foreground mt-4 space-y-1.5 text-sm text-foreground/90">
                <li>chain of readers (gemini, qwen vision, mistral ocr, ocr.space), all returning the same row format</li>
                <li>quality check: a thin or unsure read moves on to the next reader; the best read wins</li>
                <li>week number worked out from the page's dates and the student's start date</li>
                <li>marks [illegible] instead of guessing, and flags rows for the student to check</li>
              </ul>
            </div>

            {/* Additional Engineering Projects */}
            <div>
              <h3 className="text-xl font-semibold">additional engineering projects</h3>
              <p className="mt-1 text-sm text-muted-foreground">full-stack developer · 2024 to present</p>
              <ul className="list-disc pl-5 marker:text-muted-foreground mt-4 space-y-1.5 text-sm text-foreground/90">
                <li>built multiple saas-style and ui-heavy applications (aesthura, shipixa, classiq store, nxlstchz)</li>
                <li>developed authentication systems and dashboard-driven interfaces</li>
                <li>implemented responsive ui systems using tailwind css and react architecture patterns</li>
                <li>focused on frontend performance, routing, and modular component design</li>
              </ul>
            </div>
          </div>
        </Section>

        <Section title="experience">
          <div className="mb-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">ada atelier</h3>
              <p className="text-sm text-muted-foreground">2026</p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">full-stack developer (contract) · store back office</p>
            <ul className="list-disc pl-5 marker:text-muted-foreground mt-4 space-y-1.5 text-sm text-foreground/90">
              <li>built the admin for the ada atelier store: orders, products, customers, analytics, marketing, discounts, online store and point of sale</li>
              <li>supabase sign-in, database-enforced staff roles and live notifications</li>
              <li>shipped-order emails, csv export, ctrl k command menu and a view-only demo mode</li>
              <li>react · typescript · vite · tailwind css · recharts · supabase</li>
            </ul>
          </div>
          <div className="mb-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">lynktern motion studio</h3>
              <p className="text-sm text-muted-foreground">2026 to present</p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">motion designer · brand films</p>
            <ul className="list-disc pl-5 marker:text-muted-foreground mt-4 space-y-1.5 text-sm text-foreground/90">
              <li>directed and animated lynktern's launch film "your whole degree, finally figured out"</li>
              <li>made promo films for cha chow (campus food delivery) and aesthura (interior design studio): story, real product ui in a phone, graded footage, kinetic captions and voiceover</li>
              <li>built a code-first pipeline: blender world → three.js camera plates → remotion type, ui and logo animation → ffmpeg</li>
              <li>original sound design and kinetic typography cut to the beat</li>
            </ul>
          </div>
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">niit port harcourt</h3>
              <p className="text-sm text-muted-foreground">sept to nov 2025</p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">software development intern (siwes)</p>
            <ul className="list-disc pl-5 marker:text-muted-foreground mt-4 space-y-1.5 text-sm text-foreground/90">
              <li>gained hands-on exposure to structured software development workflows</li>
              <li>participated in guided training on programming fundamentals and system design</li>
              <li>worked on foundational coding tasks and technical exercises in a team environment</li>
            </ul>
          </div>
        </Section>

        <Section title="achievements">
          <ul className="list-disc pl-5 marker:text-muted-foreground space-y-2 text-foreground/90">
            <li>built and launched a live ai-powered edtech saas platform (lynktern), onboarding 429+ users</li>
            <li>designed and deployed ai-assisted document generation systems</li>
            <li>integrated multiple llm apis into real production workflows</li>
            <li>developed multi-role saas architecture with rbac and authentication systems</li>
            <li>self-taught full-stack engineer shipping production-grade applications</li>
            <li>focused on solving real infrastructure problems in education systems</li>
          </ul>
        </Section>

        <Section title="education">
          <div>
            <h3 className="text-lg font-semibold">b.sc. computer science</h3>
            <p className="mt-1 text-sm text-muted-foreground">rivers state university, port harcourt · 2023 to 2027 (expected)</p>
          </div>
        </Section>
      </main>
    </div>
  );
}

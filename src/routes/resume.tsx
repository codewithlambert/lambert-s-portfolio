import { createFileRoute } from "@tanstack/react-router";
import { Download, Mail, ExternalLink } from "lucide-react";
import { GithubIcon, TwitterIcon } from "hugeicons-react";
import { Navigation } from "@/components/Navigation";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: "resume — lambert." },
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
  { label: "ai systems", items: ["openai api", "gemini api", "groq llms", "mistral ai", "ocr + llm pipelines", "prompt engineering"] },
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

      <main className="mx-auto max-w-4xl px-5 py-16 sm:py-24 sm:px-8">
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
            intelligent automation, structured reporting, and student–company matching systems.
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
                <h3 className="text-xl font-semibold">lynktern — ai-powered siwes & internship platform</h3>
                <a
                  href="https://lynktern.pro"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                  lynktern.pro <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">founder / full-stack engineer · 2025 — present</p>
              <p className="mt-4 leading-relaxed text-foreground/90">
                built a production-style saas platform that modernizes siwes (industrial training) workflows
                for nigerian students through ai automation and structured system design.
              </p>

              <p className="mt-6 text-sm font-semibold text-foreground">core system features</p>
              <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
                <li>— ai-generated siwes logbook entries using llm-based prompting systems</li>
                <li>— internship matching engine connecting students with relevant companies</li>
                <li>— role-based dashboards (student, company, supervisor, admin)</li>
                <li>— supervisor review and approval workflow system</li>
                <li>— automated report generation with docx export pipeline</li>
                <li>— cac-verified company onboarding and registration system</li>
              </ul>

              <p className="mt-6 text-sm font-semibold text-foreground">engineering contributions</p>
              <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
                <li>— designed relational database architecture for multi-role saas system</li>
                <li>— built authentication and authorization layer using supabase</li>
                <li>— implemented secure file upload pipeline for cac document verification</li>
                <li>— integrated multiple llm apis (groq, gemini, openai) into production workflows</li>
                <li>— developed scalable dashboard architecture with role-based routing</li>
              </ul>

              <p className="mt-6 text-sm font-semibold text-foreground">product impact</p>
              <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
                <li>— live platform actively supporting student workflows (80+ users onboarded)</li>
                <li>— replaces manual siwes logbook writing with ai-assisted generation</li>
                <li>— reduces time required for academic reporting and documentation</li>
              </ul>
            </div>

            {/* AI SIWES Logbook Generator System */}
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="text-xl font-semibold">ai siwes logbook generator system (lynktern module)</h3>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-muted-foreground">new</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">ai systems engineer</p>
              <p className="mt-4 leading-relaxed text-foreground/90">
                designed an ai system that transforms raw internship activities into formal academic
                logbook entries used for siwes documentation.
              </p>
              <p className="mt-6 text-sm font-semibold text-foreground">what it does</p>
              <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
                <li>— converts raw student activity into formal siwes entries</li>
                <li>— generates professional academic logbook paragraphs</li>
                <li>— standardizes internship reporting format</li>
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
                designed and implemented an ocr + ai processing pipeline that converts handwritten or
                scanned siwes logbooks into structured digital records.
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-foreground/90">
                <li>— extracts text from handwritten/scanned documents using ocr</li>
                <li>— cleans, normalizes, and structures raw input into weekly logs</li>
                <li>— uses llm post-processing for formatting consistency and correction</li>
                <li>— outputs standardized siwes report-ready data</li>
              </ul>
            </div>

            {/* Additional Engineering Projects */}
            <div>
              <h3 className="text-xl font-semibold">additional engineering projects</h3>
              <p className="mt-1 text-sm text-muted-foreground">full-stack developer · 2024 — present</p>
              <ul className="mt-4 space-y-1.5 text-sm text-foreground/90">
                <li>— built multiple saas-style and ui-heavy applications (aesthura, shipixa, classiq store, nxlstchz)</li>
                <li>— developed authentication systems and dashboard-driven interfaces</li>
                <li>— implemented responsive ui systems using tailwind css and react architecture patterns</li>
                <li>— focused on frontend performance, routing, and modular component design</li>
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
            <ul className="mt-4 space-y-1.5 text-sm text-foreground/90">
              <li>— built the admin for the ada atelier store: orders, products, customers, analytics, marketing, discounts, online store and point of sale</li>
              <li>— supabase sign-in, database-enforced staff roles and live notifications</li>
              <li>— shipped-order emails, csv export, ctrl k command menu and a view-only demo mode</li>
              <li>— react · typescript · vite · tailwind css · recharts · supabase</li>
            </ul>
          </div>
          <div className="mb-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">lynktern motion studio</h3>
              <p className="text-sm text-muted-foreground">2026 — present</p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">motion designer · brand films</p>
            <ul className="mt-4 space-y-1.5 text-sm text-foreground/90">
              <li>— directed and animated lynktern's launch films ("your whole degree, finally figured out", "the future of university")</li>
              <li>— built a code-first pipeline: blender world → three.js camera plates → remotion type, ui and logo animation → ffmpeg</li>
              <li>— original sound design and kinetic typography cut to the beat</li>
            </ul>
          </div>
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">niit port harcourt</h3>
              <p className="text-sm text-muted-foreground">sept — nov 2025</p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">software development intern (siwes)</p>
            <ul className="mt-4 space-y-1.5 text-sm text-foreground/90">
              <li>— gained hands-on exposure to structured software development workflows</li>
              <li>— participated in guided training on programming fundamentals and system design</li>
              <li>— worked on foundational coding tasks and technical exercises in a team environment</li>
            </ul>
          </div>
        </Section>

        <Section title="achievements">
          <ul className="space-y-2 text-foreground/90">
            <li>— built and launched a live ai-powered edtech saas platform (lynktern), onboarding 80+ users</li>
            <li>— designed and deployed ai-assisted document generation systems</li>
            <li>— integrated multiple llm apis into real production workflows</li>
            <li>— developed multi-role saas architecture with rbac and authentication systems</li>
            <li>— self-taught full-stack engineer shipping production-grade applications</li>
            <li>— focused on solving real infrastructure problems in education systems</li>
          </ul>
        </Section>

        <Section title="education">
          <div>
            <h3 className="text-lg font-semibold">b.sc. computer science</h3>
            <p className="mt-1 text-sm text-muted-foreground">rivers state university, port harcourt · 2023 — 2027 (expected)</p>
          </div>
        </Section>
      </main>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Navigation } from "@/components/Navigation";

// The download is this page saved as a PDF: after editing it, print the page (Ctrl+P, "Save as PDF") over this file.
const PDF = "/Dorborobari-Lambert-Resume.pdf";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: "resume · lambert." },
      { name: "description", content: "Resume of Dorborobari Samuel Lambert, AI engineer, full-stack developer and founder of Lynktern" },
    ],
  }),
  component: ResumePage,
});

const CONTACTS = [
  { label: "igweajurijosph@gmail.com", href: "mailto:igweajurijosph@gmail.com" },
  { label: "lambert-s-portfolio.vercel.app", href: "https://lambert-s-portfolio.vercel.app" },
  { label: "github.com/codewithlambert", href: "https://github.com/codewithlambert" },
  { label: "x.com/dev_nextdoor", href: "https://x.com/dev_nextdoor" },
];

const SKILLS = [
  ["AI", "PyTorch, LoRA fine-tuning, model evaluation, retrieval, pgvector, scikit-learn, Gemini, Groq, Mistral and OpenAI APIs"],
  ["Backend", "Python, FastAPI, Node.js, Supabase, PostgreSQL, row-level security, background jobs"],
  ["Frontend", "TypeScript, React, Next.js, Tailwind CSS"],
  ["Motion", "Remotion, Blender, Three.js, FFmpeg"],
];

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 border-t-2 border-black pt-3 print:mt-[4.6mm] print:pt-[2.4mm]">
      <h2 className="text-lg font-bold tracking-[-0.02em] print:text-[11.5pt]">{title}</h2>
      {children}
    </section>
  );
}

function Entry({ name, role, when, href, points }: { name: string; role: string; when?: string; href?: string; points: ReactNode[] }) {
  return (
    <div className="mt-4 print:mt-[2.6mm]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-bold">
          {href ? <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-1 underline-offset-2">{name}</a> : name}
          <span className="font-normal">, {role}</span>
        </h3>
        {when && <p className="text-black/65">{when}</p>}
      </div>
      <ul className="mt-1.5 list-disc space-y-1 pl-[1.15em] marker:text-black/40 print:mt-[0.8mm] print:space-y-[0.5mm]">
        {points.map((point, i) => <li key={i}>{point}</li>)}
      </ul>
    </div>
  );
}

function ResumePage() {
  return (
    <div className="min-h-screen bg-background pb-32 lg:pb-24 print:min-h-0 print:bg-white print:pb-0">
      <Navigation />

      <main className="px-3 pt-28 sm:px-8 print:p-0">
        <div className="no-print mx-auto mb-8 flex max-w-[53rem] flex-wrap items-end justify-between gap-5 px-2">
          <p className="display !text-[clamp(2.5rem,5vw,4rem)]">resume.</p>
          <a href={PDF} download className="btn btn-solid">download pdf</a>
        </div>

        <article className="sheet mx-auto max-w-[53rem] rounded-md bg-white px-6 py-9 text-[0.98rem] leading-[1.5] text-black sm:px-14 sm:py-14 print:max-w-none print:text-[9.4pt] print:leading-[1.4]">
          <header>
            <h1 className="text-[clamp(1.9rem,5vw,2.9rem)] font-bold leading-none tracking-[-0.045em] print:text-[24pt]">Dorborobari Samuel Lambert</h1>
            <p className="mt-2 text-lg print:mt-[1.6mm] print:text-[11pt]">AI engineer and full-stack developer, Port Harcourt, Nigeria</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 print:mt-[1.8mm]">
              {CONTACTS.map((c) => (
                <li key={c.href}><a href={c.href} className="underline decoration-1 underline-offset-2">{c.label}</a></li>
              ))}
            </ul>
          </header>

          <p className="mt-5 max-w-[68ch] print:mt-[3.4mm] print:max-w-none">
            Computer science student who fine-tunes small language models and ships AI products people use. Founder and CEO of Lynktern,
            a study and internship platform with 445 registered students. I design, build, deploy and evaluate the whole thing.
          </p>

          <Part title="Experience">
            <Entry
              name="Lynktern" role="founder and CEO" when="June 2026 to present" href="https://lynktern.pro"
              points={[
                "Built and run an AI platform for Nigerian students: courses, study tools, internship logbooks, reports and placement matching.",
                "Built a tutor that searches a student's own notes by keyword and meaning (pgvector) and cites the page behind each answer.",
                "Kept AI writing available through provider outages with a fallback chain across Mistral, Groq, OpenRouter and my own FastAPI service.",
                "Read handwritten logbooks from photos with a chain of four readers that marks unclear text instead of guessing.",
                "Moved OCR and report drafting into background jobs, with quotas and cost tracking per feature. Access for four user roles is enforced in the database.",
              ]}
            />
            <Entry
              name="Ada Atelier" role="full-stack developer, contract" when="2026" href="https://adaatelier.vercel.app"
              points={[
                "Built the back office for a fashion brand: orders, stock, customers, discounts, analytics and point of sale.",
                "Added staff roles enforced in the database, live notifications and automatic emails when an order ships.",
              ]}
            />
            <Entry
              name="Cha Chow" role="full-stack developer, client project" when="2026" href="https://chachow.vercel.app"
              points={["Built a food delivery web app with a kitchen board, a rider app and order tracking on a 3D map drawn from open street data."]}
            />
            <Entry
              name="Film and motion" role="launch films for Lynktern, Cha Chow and Aesthura" when="2026" href="https://lambert-s-portfolio.vercel.app/motion"
              points={["Directed and animated three launch films in code, from script to sound, using Remotion, Blender, Three.js and FFmpeg."]}
            />
            <Entry
              name="NIIT Port Harcourt" role="software development intern" when="Sept to Nov 2025"
              points={["Trained in programming fundamentals and system design, and completed coding exercises in a team."]}
            />
          </Part>

          <Part title="AI research and projects">
            <Entry
              name="naija-pidgin-lm" role="small language models for Nigerian Pidgin" when="2026" href="https://github.com/codewithlambert/naija-pidgin-lm"
              points={[
                "Fine-tuned Gemma 3 1B and Qwen3 1.7B with LoRA on free GPUs. Both beat a copy-the-input baseline on all four translation tests; Qwen3 rose from 65.8 to 83.4 chrF++ on English to Pidgin (copying scores 71.4).",
                "Found and published a failure the score hides: Pidgin words left untranslated in English output. Wrote a check that counts them.",
                "Released an open dataset of 13,669 English and Pidgin sentence pairs, with each row's licence kept.",
              ]}
            />
            <Entry
              name="Haise" role="personal AI with long-term memory" href="https://lambert-s-portfolio.vercel.app/work/haise"
              points={["Trained a six-mood tone classifier (0.60 macro-F1, against 0.17 for guessing) and built a 60-question memory benchmark and a behaviour test suite."]}
            />
          </Part>

          <Part title="Skills">
            <dl className="mt-2 space-y-1 print:mt-[1.4mm] print:space-y-[0.5mm]">
              {SKILLS.map(([name, list]) => (
                <div key={name} className="sm:grid sm:grid-cols-[6.5rem_1fr] print:grid print:grid-cols-[20mm_1fr]">
                  <dt className="font-bold">{name}</dt>
                  <dd>{list}</dd>
                </div>
              ))}
            </dl>
          </Part>

          <Part title="Education">
            <div className="mt-2 flex flex-wrap justify-between gap-x-4 print:mt-[1.4mm]">
              <p><span className="font-bold">Rivers State University</span>, B.Sc. Computer Science</p>
              <p className="text-black/65">2023 to 2027 (expected)</p>
            </div>
          </Part>
        </article>
      </main>
    </div>
  );
}

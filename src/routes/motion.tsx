import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { MotionCard } from "@/components/MotionCard";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { MOTION } from "@/lib/motion";

export const Route = createFileRoute("/motion")({
  head: () => ({
    meta: [
      { title: "motion · lambert." },
      { name: "description", content: "Motion design, brand films and product launch videos by lambert" },
    ],
  }),
  component: MotionPage,
});

const PIPELINE = [
  { step: "01", title: "world", text: "original 3d spaces modelled in blender for product films; for business ads, live footage chosen and graded so the category is obvious in the first second." },
  { step: "02", title: "camera", text: "plates rendered from the same geometry in three.js: dolly for progress, track for experience, crane for what's next." },
  { step: "03", title: "type & ui", text: "kinetic type and real product interfaces composed in remotion, timed to the beat with custom easing." },
  { step: "04", title: "sound", text: "score, sfx and voiceover mixed and encoded with ffmpeg, then checked frame by frame." },
];

function MotionPage() {
  useScrollAnimation();
  const [lead, ...rest] = MOTION;

  return (
    <div className="min-h-screen bg-background pb-32 lg:pb-0 page-transition">
      <Navigation />

      <main className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 lg:px-10">
        <div className="mb-16 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-eyebrow">motion design</p>
            <h1 className="mt-4 text-5xl font-extrabold tracking-tight text-foreground lg:text-6xl">
              motion.
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              brand films and launch videos. i design the product, then i make it move. same hands, same
              standard. every frame earns its place, or it doesn't make the cut.
            </p>
          </div>
          <Link
            to="/work"
            className="inline-flex w-fit items-center gap-3 text-[0.95rem] text-foreground/90 hover:text-foreground"
          >
            see product work
            <ArrowUpRight className="h-5 w-5" strokeWidth={1.5} />
          </Link>
        </div>

        <MotionCard piece={lead} large />
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground scroll-fade-in">{lead.desc}</p>

        <div className={`mt-10 grid gap-5 ${rest.length ? "md:grid-cols-2" : ""}`}>
          {rest.map((p) => (
            <div key={p.slug}>
              <MotionCard piece={p} />
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.role.map((r) => (
                  <span key={r} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-muted-foreground">
                    {r}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div className="card-surface flex flex-col justify-between p-6 sm:p-8 scroll-fade-in">
            <div>
              <p className="text-eyebrow">in the studio</p>
              <p className="mt-5 text-2xl font-semibold tracking-tight">more films on the way.</p>
              <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-muted-foreground">
                social cuts, product walkthroughs and logo animations. need a launch film for your product?
              </p>
            </div>
            <Link
              to="/contact"
              className="mt-8 inline-flex w-fit items-center gap-3 rounded-full border border-foreground/70 px-6 py-3 text-sm transition-colors hover:bg-foreground hover:text-background"
            >
              start a project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <section className="mt-24 border-t border-white/10 pt-12">
          <p className="text-eyebrow mb-8">how it's made</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE.map((s, i) => (
              <div key={s.step} className="tile scroll-fade-in" style={{ transitionDelay: `${i * 0.08}s` }}>
                <p className="text-xs text-muted-foreground">{s.step}</p>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {["blender", "three.js", "remotion", "react", "ffmpeg", "kinetic typography", "sound design"].map((t) => (
              <span key={t} className="rounded-full bg-secondary px-3 py-2 text-sm">{t}</span>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

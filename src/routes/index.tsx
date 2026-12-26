import { createFileRoute, Link } from "@tanstack/react-router";

import { Navigation } from "@/components/Navigation";
import { SpiderHero } from "@/components/SpiderHero";
import { ProjectDeck } from "@/components/ProjectDeck";
import { Voices } from "@/components/Voices";
import { Faq } from "@/components/Faq";
import { MotionCard } from "@/components/MotionCard";
import { MOTION } from "@/lib/motion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dorborobari Samuel Lambert · AI Engineer & Full-Stack Developer" },
      {
        name: "description",
        content:
          "Portfolio of Dorborobari Samuel Lambert, an AI engineer and full-stack developer in Port Harcourt, Nigeria, and the founder of Lynktern.",
      },
      { property: "og:title", content: "Dorborobari Samuel Lambert · AI Engineer & Full-Stack Developer" },
      {
        property: "og:description",
        content: "AI engineering, full-stack products and motion design from Port Harcourt, Nigeria.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="bg-background">
      <Navigation />

      <main id="top">
        <section className="hero relative isolate flex flex-col justify-end overflow-hidden px-5 pb-28 sm:px-8 lg:px-12 lg:pb-10">
          <SpiderHero />
          <h1 className="relative z-10 -ml-[0.04em] select-none whitespace-nowrap text-[27vw] font-bold leading-[0.8] tracking-[-0.065em] lg:text-[min(28.5vw,56svh)]">
            lambert.
          </h1>
          <div className="relative z-30 mt-7 flex flex-col gap-6 lg:mt-9 lg:flex-row lg:items-end lg:justify-between lg:pr-24">
            <p className="max-w-[44ch] text-balance text-xl leading-snug text-foreground/90 lg:text-2xl">
              I taught ai pidgin, fit a whole degree in one app and built a food delivery site where you watch your rider on a 3d map. your business is next.
              <span className="mt-1 block text-balance text-muted-foreground">ai engineer, full-stack developer, motion designer. all one person.</span>
            </p>
            <div className="flex gap-3">
              <a href="#work" className="btn btn-solid">see my work</a>
              <Link to="/contact" className="btn btn-line">hire me</Link>
            </div>
          </div>
        </section>

        <section id="work" className="scroll-mt-10 px-3 pt-24 sm:px-6 lg:px-8 lg:pt-36">
          <div className="mb-10 flex flex-col gap-5 px-2 sm:px-3 lg:mb-16 lg:flex-row lg:items-end lg:justify-between lg:px-4">
            <h2 className="display max-w-[17ch]">most people talk about what they'll build. I ship it.</h2>
            <Link to="/work" className="text-link shrink-0">all projects</Link>
          </div>
          <ProjectDeck />
        </section>

        <section className="px-5 pt-28 sm:px-8 lg:px-12 lg:pt-44">
          <div className="mb-10 flex flex-col gap-5 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="display max-w-[16ch]">then I make the film that explains it.</h2>
            <Link to="/motion" className="text-link shrink-0">watch the reel</Link>
          </div>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
            {MOTION.map((m, i) => (
              <div key={m.slug} className={i === 0 ? "sm:col-span-2" : ""}>
                <MotionCard piece={m} large={i === 0} />
              </div>
            ))}
          </div>
        </section>

        <section className="grid items-center gap-12 px-5 pt-28 sm:px-8 lg:grid-cols-[1fr_1.25fr] lg:gap-8 lg:px-12 lg:pt-44">
          <div>
            <p className="max-w-[34ch] text-[1.65rem] font-semibold leading-[1.25] tracking-[-0.03em] text-[#a3a3a3] lg:text-[min(2.35vw,2.5rem)]">
              <span className="text-foreground">I'm lambert. I train small ai models and build the products around them.</span>{" "}
              I design the interface, write the backend and cut the launch film too, because I don't like handing things off. I study
              computer science in port harcourt, I run lynktern, and I learned most of this by building it.{" "}
              <span className="text-foreground">if it breaks, that's on me.</span>
            </p>
            <Link to="/about" className="text-link mt-8 inline-block">more about me</Link>
          </div>
          <img
            src="/spider-stalk.webp"
            alt="a black spider walking out of the dark, light catching its eyes"
            width={1500}
            height={850}
            loading="lazy"
            className="-mx-5 h-auto w-screen max-w-none sm:-mx-8 lg:-mr-12 lg:ml-0 lg:w-[calc(100%+3rem)]"
          />
        </section>

        <Voices />

        <Faq />

        <section className="relative isolate flex min-h-[80svh] flex-col justify-end overflow-hidden px-5 pb-20 pt-[56vw] sm:px-8 lg:justify-center lg:px-12 lg:py-32">
          <img
            src="/spider-macro.jpg"
            alt=""
            loading="lazy"
            className="absolute inset-x-0 top-0 -z-10 h-[75vw] w-full object-cover object-[78%_50%] lg:inset-0 lg:h-full lg:object-right"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black via-transparent via-25% to-black to-60% lg:bg-[linear-gradient(to_bottom,#000,transparent_22%,transparent_78%,#000)]" />
          <h2 className="display max-w-[10ch]">you talk. I'll build.</h2>
          <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-foreground/85 lg:text-xl">
            30 minutes, any weekday. say it however it comes out, and I'll tell you what it takes.
          </p>
          <div className="mt-9 flex gap-3">
            <Link to="/contact" hash="call" className="btn btn-solid">book a call</Link>
            <Link to="/contact" className="btn btn-line">write instead</Link>
          </div>
        </section>
      </main>
    </div>
  );
}

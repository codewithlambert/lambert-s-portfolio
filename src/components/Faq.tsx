import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { FlatSpider } from "@/components/FlatSpider";

const link = "underline decoration-2 underline-offset-4 hover:opacity-60";

const QUESTIONS: { q: string; a: ReactNode }[] = [
  {
    q: "what do you actually do?",
    a: "I build products with ai in them and take them all the way: design, database, backend, launch. I also train small language models and make the launch films. it's one person from the first sketch to the live site, so you always know who to call.",
  },
  {
    q: "is any of this real, or just screenshots?",
    a: (
      <>
        open it yourself. every project marked live on the <Link to="/work" className={link}>work page</Link> has a link,
        and the pidgin model's code and scores are{" "}
        <a href="https://github.com/codewithlambert/naija-pidgin-lm" target="_blank" rel="noopener noreferrer" className={link}>on github</a>, including where it still fails.
      </>
    ),
  },
  {
    q: "can you add ai to something I already have?",
    a: "yes. search over your documents, an assistant that answers from your own data, reading photos and scans. it shows where each answer came from.",
  },
  {
    q: "how long does it take?",
    a: "you get a date before I start. how far off it is depends on what you need. you also get a live link early, so you never have to ask how it's going.",
  },
  {
    q: "what do you build with?",
    a: "react and next.js in front, supabase or postgres behind, python when there's a model to train, three.js when it has to move in 3d. if yours needs something else, I'll use something else.",
  },
  {
    q: "are you open to a job?",
    a: (
      <>
        yes, I'm open. <Link to="/resume" className={link}>my resume is here</Link>. tell me about the role and the team.
      </>
    ),
  },
  {
    q: "do you work with people outside nigeria?",
    a: "yes. I'm in port harcourt, and calls, messages and a live link you can open any time work from anywhere.",
  },
  {
    q: "aren't you still in school?",
    a: "computer science, rivers state university. lynktern, ada atelier and cha chow were all built while studying.",
  },
  {
    q: "how do we start?",
    a: (
      <>
        <Link to="/contact" className={link}>send a message</Link> or book a 30-minute call on a weekday. tell me what needs to exist and
        I'll tell you how it gets built.
      </>
    ),
  },
];

/** Questions. The spider hangs beside them on wide screens and drops to the open one; on phones it hangs by the heading. */
export function Faq() {
  const [open, setOpen] = useState(0);
  const [drop, setDrop] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  // Rows settle at their final height at different times, so follow the open row until it stops moving.
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      const row = el.children[Math.max(open, 0)] as HTMLElement;
      setDrop(row.offsetTop + 44);
    };
    measure();
    const watch = new ResizeObserver(measure);
    [...el.children].forEach((row) => watch.observe(row));
    return () => watch.disconnect();
  }, [open]);

  return (
    <section id="faq" className="faq mt-28 scroll-mt-0 px-5 py-20 sm:px-8 lg:mt-44 lg:px-12 lg:py-32">
      <h2 className="display lg:pl-[38%]">go on, ask.</h2>
      <div className="relative mt-10 lg:mt-16 lg:pl-[38%]">
        <div aria-hidden="true" className="faq-spider" style={{ "--drop": `${drop}px` } as CSSProperties}>
          {/* The key restarts the swing each time another question opens. */}
          <div key={open} className="faq-swing"><FlatSpider /></div>
        </div>
        <div ref={list} className="relative">
          {QUESTIONS.map(({ q, a }, i) => (
            <div key={q} className="faq-item" data-open={open === i}>
              <h3>
                <button type="button" id={`faq-q${i}`} aria-expanded={open === i} aria-controls={`faq-a${i}`} onClick={() => setOpen(open === i ? -1 : i)} className="faq-row">
                  {q}
                  <span aria-hidden="true" className="faq-sign" />
                </button>
              </h3>
              <div id={`faq-a${i}`} role="region" aria-labelledby={`faq-q${i}`} className="faq-answer">
                <div><p>{a}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

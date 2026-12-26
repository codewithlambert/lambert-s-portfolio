import { useEffect, useRef } from "react";

/** Their words, exactly as they sent them. */
const VOICES = [
  {
    name: "Jessica C. Adiele",
    role: "co-founder, lynktern",
    paper: "#12c98f",
    ink: "#00231a",
    words: "Building Lynktern alongside Lambert has been a great experience. One thing I genuinely admire about him is how much thought and commitment he puts into the things he builds. He's ambitious, creative and constantly thinking about how to make things better. He doesn't just get excited about ideas; he puts in the work to turn them into something tangible. His drive to keep learning, building and pushing boundaries is something I really appreciate, and I'm glad to have him as a co-founder.",
  },
  {
    name: "Haliyah Oluwanifemi Isiaka",
    role: "personal reference",
    paper: "#f3efe6",
    ink: "#161412",
    words: "I've known Lambert for quite some time, and one thing that has consistently stood out to me is his focus and ambition. He's someone who takes his work seriously and remains intentional about the goals he sets for himself. He doesn't treat his projects casually, and you can tell from the effort he puts into the things he's passionate about. His determination and commitment to becoming better are qualities I genuinely admire.",
  },
  {
    name: "Tsola",
    role: "founder, bilplit",
    paper: "#ffd43b",
    ink: "#1a1400",
    words: "Working with Lambert as a co-founder at Bilplit was one of the decisions I'm glad I made. He has a strong work ethic, takes responsibility seriously and is genuinely committed to the goals he sets. What stands out about him is his willingness to put in the work and his determination to see things move forward. He's someone who brings both enthusiasm and dedication to the table, and I value having worked with him.",
  },
  {
    name: "Destiny Iyoha",
    role: "founder, chachow",
    paper: "#c22f17",
    ink: "#fff3e0",
    words: "I remember discussing an idea for my project with Lambert, and within about 30 minutes, he had already started working on it. I was genuinely impressed by how quickly he understood the idea and translated the conversation into something tangible. I've continued to be impressed by his approach to problem-solving, creativity and ability to turn ideas into actual products. He has a way of approaching challenges that makes you confident in his ability to deliver.",
  },
  {
    name: "Chibuemsydney",
    role: "coursemate",
    paper: "#bcd0ff",
    ink: "#0b1533",
    words: "Lambert is someone who is always eager to learn and explore new things. He's naturally curious, creative and constantly thinking about different possibilities. What I find particularly interesting is how he approaches ideas; he's always looking beyond what is immediately obvious and thinking about how things could be done differently. His willingness to learn and his curiosity are qualities that really stand out to me.",
  },
];

/** What people say, pegged to a line of silk. Pull the line and the papers swing; the spider walks along it. */
export function Voices() {
  const rail = useRef<HTMLDivElement>(null);
  const spider = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = rail.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const papers = [...el.querySelectorAll<HTMLElement>(".voice-paper")];
    const swing = papers.map(() => ({ a: 0, v: 0 }));
    let frame = 0, last = el.scrollLeft;
    const step = () => {
      const pull = el.scrollLeft - last;
      last = el.scrollLeft;
      const part = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth);
      if (spider.current) spider.current.style.left = `${el.scrollLeft + el.clientWidth * (0.06 + part * 0.88)}px`;
      let moving = Math.abs(pull) > 0.1;
      if (!still) papers.forEach((p, i) => {
        const s = swing[i];
        s.v += (Math.max(-60, Math.min(60, pull)) * 0.05 - s.a) * (0.03 + i * 0.002);
        s.v *= 0.95;
        s.a += s.v;
        if (Math.abs(s.a) + Math.abs(s.v) > 0.01) moving = true;
        p.style.transform = `rotate(${s.a.toFixed(3)}deg)`;
      });
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(step); };
    wake();

    // Mouse drag. Touch already scrolls by itself.
    let from: { x: number; left: number } | null = null;
    const down = (e: PointerEvent) => { if (e.pointerType === "mouse" && e.button === 0) from = { x: e.clientX, left: el.scrollLeft }; };
    const move = (e: PointerEvent) => {
      if (!from) return;
      if (Math.abs(e.clientX - from.x) > 4) el.dataset.drag = "true";
      el.scrollLeft = from.left - (e.clientX - from.x);
    };
    const up = () => { from = null; delete el.dataset.drag; };
    el.addEventListener("scroll", wake, { passive: true });
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", wake);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("resize", wake);
    };
  }, []);

  const go = (way: number) => {
    const el = rail.current!;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: way * (el.querySelector(".voice")!.clientWidth), behavior: smooth ? "smooth" : "instant" });
  };

  return (
    <section className="pt-28 lg:pt-44">
      <div className="flex flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12">
        <h2 className="display max-w-[15ch]">oh I think people wanna say sumn about me</h2>
        <div className="flex gap-3">
          <button type="button" className="voice-go" aria-label="previous" onClick={() => go(-1)}><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M12.500 3.500L6 10L12.500 16.500" /></svg></button>
          <button type="button" className="voice-go" aria-label="next" onClick={() => go(1)}><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M7.500 3.500L14 10L7.500 16.500" /></svg></button>
        </div>
      </div>
      <div ref={rail} className="voices" tabIndex={0} role="region" aria-label="what people say about lambert">
        <img ref={spider} src="/spider-mark.webp" alt="" width={108} height={200} className="voice-spider" draggable={false} />
        {VOICES.map((v) => (
          <figure key={v.name} className="voice">
            <svg aria-hidden="true" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 2Q35 4 50 17Q65 4 100 2" /></svg>
            <div className="voice-paper" style={{ background: v.paper, color: v.ink }}>
              <blockquote>{v.words}</blockquote>
              <figcaption><b>{v.name}</b><span>{v.role}</span></figcaption>
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";

/** Their words, exactly as they sent them. */
const VOICES = [
  {
    name: "Jessica C. Adiele",
    role: "co-founder, lynktern",
    words: "Building Lynktern alongside Lambert has been a great experience. One thing I genuinely admire about him is how much thought and commitment he puts into the things he builds. He's ambitious, creative and constantly thinking about how to make things better. He doesn't just get excited about ideas; he puts in the work to turn them into something tangible. His drive to keep learning, building and pushing boundaries is something I really appreciate, and I'm glad to have him as a co-founder.",
  },
  {
    name: "Haliyah Oluwanifemi Isiaka",
    role: "personal reference",
    words: "I've known Lambert for quite some time, and one thing that has consistently stood out to me is his focus and ambition. He's someone who takes his work seriously and remains intentional about the goals he sets for himself. He doesn't treat his projects casually, and you can tell from the effort he puts into the things he's passionate about. His determination and commitment to becoming better are qualities I genuinely admire.",
  },
  {
    name: "Tsola",
    role: "founder, bilplit",
    words: "Working with Lambert as a co-founder at Bilplit was one of the decisions I'm glad I made. He has a strong work ethic, takes responsibility seriously and is genuinely committed to the goals he sets. What stands out about him is his willingness to put in the work and his determination to see things move forward. He's someone who brings both enthusiasm and dedication to the table, and I value having worked with him.",
  },
  {
    name: "Destiny Iyoha",
    role: "founder, chachow",
    words: "I remember discussing an idea for my project with Lambert, and within about 30 minutes, he had already started working on it. I was genuinely impressed by how quickly he understood the idea and translated the conversation into something tangible. I've continued to be impressed by his approach to problem-solving, creativity and ability to turn ideas into actual products. He has a way of approaching challenges that makes you confident in his ability to deliver.",
  },
  {
    name: "Chibuemsydney",
    role: "coursemate",
    words: "Lambert is someone who is always eager to learn and explore new things. He's naturally curious, creative and constantly thinking about different possibilities. What I find particularly interesting is how he approaches ideas; he's always looking beyond what is immediately obvious and thinking about how things could be done differently. His willingness to learn and his curiosity are qualities that really stand out to me.",
  },
];

type P = { x: number; y: number };
// Where everybody hangs, in percent of the web, going round it. The middle is where the spider lives.
const HUB: P = { x: 49, y: 48 };
const SPOTS: P[] = [{ x: 23, y: 13 }, { x: 74, y: 17 }, { x: 87, y: 54 }, { x: 62, y: 88 }, { x: 21, y: 76 }];
const RINGS = [0.2, 0.37, 0.54, 0.72, 1];
const N = VOICES.length;

/** Everybody who said something, tied into one web. Pull one name and the others feel it; the spider goes to whoever is talking. */
export function Voices() {
  const [open, setOpen] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const lines = useRef<(SVGPathElement | null)[]>([]);
  const rings = useRef<(SVGPathElement | null)[]>([]);
  const names = useRef<(HTMLButtonElement | null)[]>([]);
  const spider = useRef<HTMLImageElement>(null);
  const now = useRef(0);
  const pull = useRef<(i: number, x: number, y: number) => void>(() => {});

  useEffect(() => {
    const el = box.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Each name is a weight on a spring, tied to its neighbours. Offsets are in percent of the web.
    const s = SPOTS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    const walk = { t: 0.3, i: 0 };
    let frame = 0, last = 0;
    const at = (i: number) => ({ x: SPOTS[i].x + s[i].x, y: SPOTS[i].y + s[i].y });
    const on = (i: number, t: number) => { const p = at(i); return { x: HUB.x + (p.x - HUB.x) * t, y: HUB.y + (p.y - HUB.y) * t }; };

    const draw = () => {
      for (let i = 0; i < N; i++) {
        const p = at(i), bend = { x: s[i].vx * 1.6, y: s[i].vy * 1.6 };
        lines.current[i]?.setAttribute("d", `M${HUB.x} ${HUB.y}Q${(HUB.x + p.x) / 2 + bend.x} ${(HUB.y + p.y) / 2 + bend.y} ${p.x} ${p.y}`);
        const w = el.clientWidth / 100, h = el.clientHeight / 100;
        names.current[i]!.style.transform = `translate(-50%, -50%) translate(${(s[i].x * w).toFixed(2)}px, ${(s[i].y * h).toFixed(2)}px)`;
        RINGS.forEach((r, k) => {
          const a = on(i, r), b = on((i + 1) % N, r), sag = r === 1 ? 0.12 : 0.2;
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          rings.current[k * N + i]?.setAttribute("d", `M${a.x} ${a.y}Q${mx + (HUB.x - mx) * sag} ${my + (HUB.y - my) * sag} ${b.x} ${b.y}`);
        });
      }
      const p = on(walk.i, walk.t), q = at(walk.i);
      const turn = Math.atan2((q.y - HUB.y) * el.clientHeight, (q.x - HUB.x) * el.clientWidth) + Math.PI / 2;
      if (spider.current) { spider.current.style.left = `${p.x}%`; spider.current.style.top = `${p.y}%`; spider.current.style.transform = `translate(-50%, -50%) rotate(${turn}rad)`; }
    };

    const step = (t: number) => {
      const dt = Math.min(2, (t - (last || t)) / 16.7) || 1;
      last = t;
      let moving = false;
      for (let i = 0; i < N; i++) {
        const a = s[(i + N - 1) % N], b = s[(i + 1) % N], me = s[i];
        me.vx = (me.vx + (-me.x * 0.055 + (a.x + b.x - me.x * 2) * 0.03) * dt) * 0.93 ** dt;
        me.vy = (me.vy + (-me.y * 0.055 + (a.y + b.y - me.y * 2) * 0.03) * dt) * 0.93 ** dt;
      }
      s.forEach((me) => { me.x += me.vx * dt; me.y += me.vy * dt; if (Math.abs(me.x) + Math.abs(me.y) + Math.abs(me.vx) + Math.abs(me.vy) > 0.02) moving = true; });
      // Back to the middle, then out along the next thread.
      if (walk.i !== now.current) {
        walk.t -= 0.034 * dt;
        if (walk.t <= 0.02) { walk.t = 0.02; walk.i = now.current; }
        moving = true;
      } else if (walk.t < 0.6) { walk.t = Math.min(0.6, walk.t + 0.022 * dt); moving = true; }
      if (still) { s.forEach((me) => Object.assign(me, { x: 0, y: 0, vx: 0, vy: 0 })); walk.i = now.current; walk.t = 0.6; moving = false; }
      draw();
      frame = moving ? requestAnimationFrame(step) : 0;
      if (!moving) last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(step); };
    pull.current = (i, x, y) => {
      s[i].vx += x; s[i].vy += y;
      wake();
    };
    draw();

    // The mouse brushes the web as it passes.
    const brush = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
      SPOTS.forEach((p, i) => {
        const near = Math.max(0, 1 - Math.hypot(p.x - x, p.y - y) / 38);
        if (near) { s[i].vx += Math.max(-1, Math.min(1, e.movementX * 0.02)) * near; s[i].vy += Math.max(-1, Math.min(1, e.movementY * 0.02)) * near; }
      });
      wake();
    };
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { s.forEach((me, i) => { me.vx += i % 2 ? 0.9 : -0.9; me.vy += i % 3 ? -0.7 : 0.8; }); wake(); } }, { threshold: 0.35 });
    seen.observe(el);
    el.addEventListener("pointermove", brush);
    window.addEventListener("resize", draw);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); el.removeEventListener("pointermove", brush); window.removeEventListener("resize", draw); };
  }, []);

  const listen = (i: number) => {
    now.current = i;
    setOpen(i);
    // Towards the middle and back, like a plucked thread.
    pull.current(i, (HUB.x - SPOTS[i].x) * 0.055, (HUB.y - SPOTS[i].y) * 0.055);
  };

  return (
    <section className="px-5 pt-28 sm:px-8 lg:px-12 lg:pt-44">
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr] lg:gap-y-10">
        <h2 className="display lg:col-start-2 lg:!text-[min(4.4vw,4.75rem)]">oh I think people wanna say sumn about me</h2>
        <div ref={box} className="voices lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center" role="group" aria-label="pick who's talking">
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
            {RINGS.map((r, k) => VOICES.map((v, i) => <path key={`${r}${v.name}`} ref={(el) => { rings.current[k * N + i] = el; }} className="voices-ring" />))}
            {VOICES.map((v, i) => <path key={v.name} ref={(el) => { lines.current[i] = el; }} data-on={i === open} />)}
          </svg>
          <img ref={spider} src="/spider-mark.webp" alt="" width={108} height={200} className="voices-spider" />
          {VOICES.map((v, i) => (
            <button key={v.name} ref={(el) => { names.current[i] = el; }} type="button" className="voices-name" style={{ left: `${SPOTS[i].x}%`, top: `${SPOTS[i].y}%` }} aria-pressed={i === open} aria-controls="voices-words" onClick={() => listen(i)}>{v.name}</button>
          ))}
        </div>
        <div id="voices-words" aria-live="polite" className="grid lg:col-start-2">
          {VOICES.map((v, i) => (
            <figure key={v.name} className="voices-words" data-on={i === open}>
              <blockquote>{v.words}</blockquote>
              <figcaption><b>{v.name}</b><span>{v.role}</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

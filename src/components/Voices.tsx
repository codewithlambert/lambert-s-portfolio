import { Fragment, useEffect, useRef, useState } from "react";
import { whenClear } from "@/lib/ready";

/** Their words, exactly as they sent them. `line` is cut from `words`, never rewritten. */
const VOICES = [
  {
    name: "Jessica C. Adiele",
    role: "co-founder, lynktern",
    line: "he puts in the work to turn them into something tangible",
    words: "Building Lynktern alongside Lambert has been a great experience. One thing I genuinely admire about him is how much thought and commitment he puts into the things he builds. He's ambitious, creative and constantly thinking about how to make things better. He doesn't just get excited about ideas; he puts in the work to turn them into something tangible. His drive to keep learning, building and pushing boundaries is something I really appreciate, and I'm glad to have him as a co-founder.",
  },
  {
    name: "Haliyah Oluwanifemi Isiaka",
    role: "personal reference",
    line: "He doesn't treat his projects casually",
    words: "I've known Lambert for quite some time, and one thing that has consistently stood out to me is his focus and ambition. He's someone who takes his work seriously and remains intentional about the goals he sets for himself. He doesn't treat his projects casually, and you can tell from the effort he puts into the things he's passionate about. His determination and commitment to becoming better are qualities I genuinely admire.",
  },
  {
    name: "Iibienaan Oruan",
    role: "student, uses lynktern",
    line: "this app is a lifesaver and makes IT so much easier",
    words: "From getting placement to sorting out your logbook, report and even defense preparation, this app is a lifesaver and makes IT so much easier. It saves time and reduces the stress involved in the whole IT process. Highly recommended!",
  },
  {
    name: "Tsola",
    role: "founder, bilplit",
    line: "one of the decisions I'm glad I made",
    words: "Working with Lambert as a co-founder at Bilplit was one of the decisions I'm glad I made. He has a strong work ethic, takes responsibility seriously and is genuinely committed to the goals he sets. What stands out about him is his willingness to put in the work and his determination to see things move forward. He's someone who brings both enthusiasm and dedication to the table, and I value having worked with him.",
  },
  {
    name: "Destiny Iyoha",
    role: "founder, chachow",
    line: "within about 30 minutes, he had already started working on it",
    words: "I remember discussing an idea for my project with Lambert, and within about 30 minutes, he had already started working on it. I was genuinely impressed by how quickly he understood the idea and translated the conversation into something tangible. I've continued to be impressed by his approach to problem-solving, creativity and ability to turn ideas into actual products. He has a way of approaching challenges that makes you confident in his ability to deliver.",
  },
  {
    name: "Chibuemsydney",
    role: "coursemate",
    line: "he's always looking beyond what is immediately obvious",
    words: "Lambert is someone who is always eager to learn and explore new things. He's naturally curious, creative and constantly thinking about different possibilities. What I find particularly interesting is how he approaches ideas; he's always looking beyond what is immediately obvious and thinking about how things could be done differently. His willingness to learn and his curiosity are qualities that really stand out to me.",
  },
];

const SPOKES = 22, RINGS = 15;
const spokes = Array.from({ length: SPOKES }, (_, i) => ({ a: ((i + Math.sin(i * 4.7) * 0.24) / SPOKES) * Math.PI * 2, k: 1 + Math.sin(i * 2.3) * 0.07 }));

/** A web as wide as the screen. The spider writes what somebody said into it, word by word, and the silk shakes while it works. */
export function Voices() {
  const [open, setOpen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spider = useRef<HTMLImageElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const write = useRef<() => void>(() => {});

  useEffect(() => {
    const box = stage.current!, el = canvas.current!, ctx = el.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, last = 0, age = 0, shake = 0, seen = false, W = 0, H = 0, mid = 0;
    let words: { el: HTMLElement; x: number; y: number; w: number; h: number; from: number; to: number }[] = [];
    let total = 1, end = 1;
    const tip = { x: 0, y: 0 };

    /** Where every word sits, and when the spider gets to it. */
    const measure = () => {
      W = box.clientWidth; H = box.clientHeight;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      el.width = Math.round(W * dpr); el.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const base = box.getBoundingClientRect();
      let run = 0, row = -1;
      words = [...text.current!.children].map((c) => {
        const node = c as HTMLElement, r = node.getBoundingClientRect(), y = r.top - base.top;
        // Getting back to the start of the next line takes it a moment.
        if (row >= 0 && Math.abs(y - row) > 4) run += 130;
        row = y;
        const from = run;
        run += r.width;
        return { el: node, x: r.left - base.left, y, w: r.width, h: r.height, from, to: run };
      });
      total = run || 1;
      // The web is centred on the words, wherever the title leaves them.
      const first = words[0], final = words[words.length - 1];
      mid = first ? (first.y + final.y + final.h) / 2 : H / 2;
      end = Math.min(3600, 1100 + total * 0.95);
    };

    const point = (s: number, r: number) => {
      const { a, k } = spokes[s % SPOKES], far = Math.hypot(W, H) * 0.6;
      const d = (r / RINGS) ** 1.18 * far * k;
      let x = W / 2 + Math.cos(a) * d, y = mid + Math.sin(a) * d * 0.86;
      if (shake > 0.01) {
        // Shakes hardest around the spider's feet.
        const near = Math.exp(-Math.hypot(x - tip.x, y - tip.y) / 260), wave = Math.sin(age / 24 - Math.hypot(x - tip.x, y - tip.y) / 22);
        x += wave * near * shake * 7; y += wave * near * shake * 9;
      }
      return { x, y };
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "#fff"; ctx.lineCap = "round";
      ctx.globalAlpha = 0.5; ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let s = 0; s < SPOKES; s++) for (let r = 0; r < RINGS; r++) {
        const a = point(s, r), b = point(s, r + 1);
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
      ctx.globalAlpha = 0.34; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let r = 1; r <= RINGS; r++) for (let s = 0; s < SPOKES; s++) {
        const a = point(s, r), b = point(s + 1, r), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(mx + (W / 2 - mx) * 0.07, my + (mid - my) * 0.07, b.x, b.y);
      }
      ctx.stroke();

      // The words. Black behind each, so the web never runs through a letter, and threads holding it up.
      const done = still ? total : Math.min(1, Math.max(0, (age - 420) / end)) * (total + 1);
      ctx.globalAlpha = 1;
      for (const w of words) {
        const p = Math.max(0, Math.min(1, (done - w.from) / (w.to - w.from)));
        w.el.style.clipPath = `inset(-20% ${(1 - p) * 100}% -20% -2%)`;
        if (!p) continue;
        ctx.fillStyle = "#000";
        ctx.fillRect(w.x - 7, w.y + w.h * 0.1, w.w * p + 14, w.h * 0.9);
      }
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const top = words[0]?.y, bottom = words[words.length - 1]?.y;
      words.forEach((w, i) => {
        const p = Math.max(0, Math.min(1, (done - w.from) / (w.to - w.from)));
        [0.12, 0.88].forEach((at, j) => {
          if (p < at) return;
          const x = w.x + w.w * at, up = Math.min(1, (p - at) * 6 + (p === 1 ? 1 : 0)), lean = Math.sin(i * 2.7 + j * 1.9) * 26, tall = w.h * (0.34 + 0.2 * Math.abs(Math.sin(i * 1.7 + j)));
          if (Math.abs(w.y - top) < 4) { ctx.moveTo(x, w.y + w.h * 0.2); ctx.lineTo(x + lean * up, w.y + w.h * 0.2 - tall * up); }
          if (Math.abs(w.y - bottom) < 4) { ctx.moveTo(x, w.y + w.h * 0.92); ctx.lineTo(x - lean * up, w.y + w.h * 0.92 + tall * 0.7 * up); }
        });
      });
      ctx.stroke();

      const on = words.find((w) => done < w.to) ?? words[words.length - 1];
      if (on && spider.current) {
        const p = Math.max(0, Math.min(1, (done - on.from) / (on.to - on.from))), over = done >= total, start = Math.min(1, age / 420);
        const gone = over ? Math.min(1, Math.max(0, (age - 420 - end) / 900)) : 0, out = gone * gone * (3 - 2 * gone);
        // In from the top, along the line it is writing, then off to rest beside the last word.
        const bob = over ? 0 : Math.sin(age / 38) * on.h * 0.05;
        const x = Math.min(W - 30, on.x + on.w * p + 16 + out * 50), y = on.y + on.h * (0.58 + out * 0.95) + bob;
        tip.x = x; tip.y = y;
        spider.current.style.opacity = "1";
        spider.current.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${(still ? y : y - (1 - start) ** 2 * (y + 200)).toFixed(1)}px) rotate(${over ? -90 + out * 90 : -90 + Math.sin(age / 60) * 9}deg)`;
      }
    };

    const step = (now: number) => {
      const took = last ? Math.min(60, now - last) : 0;
      last = now;
      age += took;
      const busy = age < 420 + end;
      shake += ((busy ? 1 : 0) - shake) * Math.min(1, took / 220);
      draw();
      frame = still || (!busy && shake < 0.01 && age > end + 1400) ? 0 : requestAnimationFrame(step);
    };
    const go = () => { last = 0; if (!frame) frame = requestAnimationFrame(step); };

    write.current = () => { measure(); age = still ? 1e6 : 0; if (seen) go(); else draw(); };
    const fit = () => { measure(); if (!frame) draw(); };
    document.fonts.ready.then(fit);
    measure(); draw();
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) whenClear().then(() => { seen = true; write.current(); }); }, { threshold: 0.45 });
    watch.observe(box);
    const size = new ResizeObserver(fit);
    size.observe(box);
    return () => { cancelAnimationFrame(frame); frame = 0; watch.disconnect(); size.disconnect(); };
  }, []);

  // New words are on the page: the spider starts again.
  const first = useRef(true);
  useEffect(() => { if (first.current) first.current = false; else write.current(); }, [open]);

  const now = VOICES[open];
  return (
    <section className="voices">
      <div ref={stage} className="voices-web">
        <canvas ref={canvas} aria-hidden="true" />
        <h2 className="voices-title">oh I think people wanna say sumn about me</h2>
        <p ref={text} key={open} className="voices-line" aria-hidden="true">{`“${now.line}”`.split(" ").map((w, i) => <Fragment key={i}><span>{w}</span> </Fragment>)}</p>
        <img ref={spider} src="/spider-mark.webp" alt="" width={108} height={200} className="voices-spider" />
        <div className="voices-who">
          <p><b>{now.name}</b><span>{now.role}</span></p>
          <button type="button" className="btn btn-solid" onClick={() => setOpen((open + 1) % VOICES.length)}>who's next?</button>
        </div>
      </div>
      <div className="grid gap-x-16 gap-y-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:px-12">
        <div role="group" aria-label="who's talking" className="voices-names">
          {VOICES.map((v, i) => <button key={v.name} type="button" aria-pressed={i === open} onClick={() => { setOpen(i); stage.current!.scrollIntoView({ block: "center", behavior: "smooth" }); }}>{v.name}<span>{v.role}</span></button>)}
        </div>
        <div aria-live="polite" className="grid">
          {VOICES.map((v, i) => (
            <figure key={v.name} className="voices-words" data-on={i === open}>
              <blockquote>{v.words}</blockquote>
              <figcaption className="sr-only">{v.name}, {v.role}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

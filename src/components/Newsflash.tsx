import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { Newspaper } from "@/components/Newspaper";
import { whenReady } from "@/lib/ready";
import { curve, HITS, makeSheet, type P } from "@/lib/sheet";

type Shot = { id: number; to: P; from: P; size: number; seed: number };

// The show, in ms: the page blows around in the wind, then four webs catch it one by one.
const FLY = 430; // silk in the air
const HOLD = 2600; // how long a strand stays after it lands
const PINS = [
  { x: 0.012, y: 0.004, hit: HITS[0] },
  { x: 1.0, y: 0.03, hit: HITS[1] },
  { x: 0.975, y: 1.0, hit: HITS[2] },
  { x: -0.025, y: 0.985, hit: HITS[3] },
];
const END = PINS[3].hit + 650;
// Where the wind takes it, as shares of the screen. It ends beside its place on the wall.
const ROUTE = [[-0.32, 0.5], [-0.06, 0.6], [0.16, 0.5], [0.3, 0.3], [0.46, 0.24], [0.52, 0.42], [0.42, 0.6], [0.5, 0.74], [0.68, 0.66], [0.8, 0.42]];

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const noise = (i: number, j: number) => {
  const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return v - Math.floor(v) - 0.5;
};

/** One splat of silk: uneven spokes, a few of them long, joined by sagging rings. */
function splat(size: number, seed: number) {
  const n = 12;
  const tips = Array.from({ length: n }, (_, i) => {
    const a = ((i + noise(i, seed) * 0.7) / n) * Math.PI * 2;
    const r = size * (i % 3 === 0 ? 1.45 : 0.95 + noise(i + 20, seed) * 0.4);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, k: size / r };
  });
  const f = (v: number) => v.toFixed(1);
  let d = tips.map((t) => `M0 0L${f(t.x)} ${f(t.y)}`).join("");
  for (const ring of [0.24, 0.46, 0.7, 0.92]) {
    tips.forEach((t, i) => {
      const u = tips[(i + 1) % n], a = ring * t.k, b = ring * u.k;
      d += `M${f(t.x * a)} ${f(t.y * a)}Q${f(((t.x * a + u.x * b) / 2) * 0.78)} ${f(((t.y * a + u.y * b) / 2) * 0.78)} ${f(u.x * b)} ${f(u.y * b)}`;
    });
  }
  return d;
}

/** A strand of silk: it travels, hits, rings like a string, holds, then lets go. */
function Strand({ from, to, size, seed }: Shot) {
  const group = useRef<SVGGElement>(null);
  const web = useRef<SVGGElement>(null);
  const d = splat(size, seed);

  useLayoutEffect(() => {
    const lines = group.current!.querySelectorAll("path");
    const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const nx = -(to.y - from.y) / len, ny = (to.x - from.x) / len;
    let frame = 0, start = 0;
    const draw = (now: number) => {
      start ||= now;
      const age = now - start, go = Math.min(1, age / FLY), stuck = Math.max(0, age - FLY) / 1000;
      const hx = from.x + (to.x - from.x) * go, hy = from.y + (to.y - from.y) * go;
      // Loose and wavy on the way out, tight and ringing once it lands.
      const wave = go < 1 ? Math.sin(go * 9) * 26 * (1 - go * 0.4) : Math.exp(-3.2 * stuck) * Math.cos(stuck * 38) * Math.min(46, len * 0.06);
      const path = `M${from.x} ${from.y}Q${(from.x + hx) / 2 + nx * wave * 2} ${(from.y + hy) / 2 + ny * wave * 2} ${hx} ${hy}`;
      lines.forEach((l) => l.setAttribute("d", path));
      const pop = stuck ? 1 - Math.exp(-11 * stuck) * Math.cos(stuck * 19) : 0;
      web.current!.setAttribute("transform", `translate(${to.x} ${to.y}) scale(${pop.toFixed(3)})`);
      const fade = Math.max(0, 1 - Math.max(0, age - FLY - HOLD) / 900);
      group.current!.style.opacity = String(fade);
      if (fade > 0) frame = requestAnimationFrame(draw);
    };
    if (calm()) {
      web.current!.setAttribute("transform", `translate(${to.x} ${to.y})`);
      group.current!.style.opacity = "0";
    } else frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
    // A shot never changes once it is fired.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <g ref={group}><path className="flash-edge" /><path className="flash-line" /></g>
      <g ref={web} transform="scale(0)">
        <path d={d} className="flash-edge" />
        <path d={d} />
        <circle r={size * 0.09} fill="#fff" stroke="none" />
      </g>
    </>
  );
}

/** A sheet of newspaper blows around the page until the spider in the header webs it to the wall. Click it to fire again. */
export function Newsflash() {
  const scene = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const wind = useRef<HTMLCanvasElement>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const count = useRef(0);

  const shoot = useCallback((x: number, y: number, size: number) => {
    const box = scene.current!.getBoundingClientRect();
    // The header spider if it's on screen, otherwise from above the page.
    const spider = [...document.querySelectorAll(".site-header img")].map((el) => el.getBoundingClientRect()).find((r) => r.width > 0 && r.bottom > 0);
    const from = spider ? { x: spider.left + spider.width / 2 - box.left, y: spider.top + spider.height / 2 - box.top } : { x: box.width / 2, y: -box.top - 30 };
    const id = ++count.current;
    setShots((s) => [...s.filter((o) => o.id <= PINS.length || o.id > id - 5), { id, to: { x, y }, from, size, seed: id * 7 }]);
  }, []);

  useLayoutEffect(() => {
    const el = scene.current!, page = paper.current!, canvas = wind.current!;
    const pin = (i: number) => shoot(PINS[i].x * el.offsetWidth, PINS[i].y * el.offsetHeight, Math.min(62, el.offsetWidth * 0.15));
    const reset = () => { count.current = 0; setShots([]); };
    if (calm()) {
      PINS.forEach((_, i) => pin(i));
      return reset;
    }
    page.style.visibility = "hidden";
    let frame = 0, gone = false;
    let sheet: ReturnType<typeof makeSheet> = null;
    const land = () => { page.style.visibility = ""; canvas.style.display = "none"; };

    const picture = new Image();
    picture.src = el.offsetWidth > 420 ? "/newsprint-wide.webp" : "/newsprint-narrow.webp";
    const ready = picture.decode().then(() => { sheet = makeSheet(canvas, picture); }).catch(() => {});

    const play = () => {
      if (gone) return;
      if (!sheet) { land(); PINS.forEach((_, i) => pin(i)); return; }
      const draw = sheet;
      const tilt = (parseFloat(getComputedStyle(page).getPropertyValue("--tilt")) || 0) * (Math.PI / 180);
      const w = el.offsetWidth, h = el.offsetHeight;
      const first = el.getBoundingClientRect();
      const home = { x: first.left + w / 2, y: first.top + h / 2 };
      const route = curve([...ROUTE.map(([x, y]) => ({ x: x * window.innerWidth, y: y * window.innerHeight })), { x: home.x + w * 0.05, y: Math.min(home.y, window.innerHeight * 0.56) }, { x: home.x + w * 0.03, y: home.y - h * 0.01 }], 300);
      let start = 0, last = 0, fired = 0, angle = tilt, spin = 0;
      canvas.style.display = "block";

      const tick = (now: number) => {
        start ||= now;
        const age = now - start, dt = Math.min(0.034, (now - (last || now)) / 1000);
        last = now;
        const box = el.getBoundingClientRect();
        const held = PINS.filter((p) => age >= p.hit).length;
        // Held by one corner it swings under it; the second web pulls it straight.
        const rest = held === 1 ? tilt + 0.42 : tilt;
        const pull = held === 0 ? 0 : held === 1 ? 46 : 240;
        spin += ((rest - angle) * pull - spin * (held === 1 ? 3.4 : 17)) * dt;
        if (held) angle += spin * dt;
        draw({ age, w, h, x: box.left + w / 2, y: box.top + h / 2, route, tilt, angle, held, scrolled: first.top - box.top });
        while (fired < PINS.length && age >= PINS[fired].hit - FLY) pin(fired++);
        if (age < END) frame = requestAnimationFrame(tick);
        else land();
      };
      frame = requestAnimationFrame(tick);
    };

    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      Promise.all([ready, whenReady]).then(play);
    }, { threshold: 0.3 });
    seen.observe(el);
    return () => {
      gone = true;
      seen.disconnect();
      cancelAnimationFrame(frame);
      land();
      reset();
    };
  }, [shoot]);

  const late = useRef(0);
  useEffect(() => () => clearTimeout(late.current), []);
  const onClick = (e: MouseEvent) => {
    if ((e.target as Element).closest("a")) return;
    const box = scene.current!.getBoundingClientRect();
    const [u, v] = [(e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5];
    shoot(e.clientX - box.left, e.clientY - box.top, 52);
    if (calm()) return;
    late.current = window.setTimeout(() => {
      const tip = (k: number) => `perspective(1400px) rotateX(${(v * -14 * k).toFixed(1)}deg) rotateY(${(u * 14 * k).toFixed(1)}deg) rotateZ(2.4deg)`;
      paper.current?.animate([{ transform: tip(0) }, { transform: tip(1), offset: 0.2 }, { transform: tip(-0.4), offset: 0.5 }, { transform: tip(0) }], { duration: 420, easing: "ease-out" });
    }, FLY);
  };

  return (
    <div ref={scene} className="flash" onClick={onClick}>
      <div ref={paper} className="flash-paper"><Newspaper /></div>
      <canvas ref={wind} aria-hidden="true" className="flash-wind" />
      <svg aria-hidden="true" className="flash-silk">
        {shots.map((s) => <Strand key={s.id} {...s} />)}
      </svg>
    </div>
  );
}

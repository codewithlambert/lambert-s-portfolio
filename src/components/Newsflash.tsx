import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { Newspaper } from "@/components/Newspaper";

type P = { x: number; y: number };
type Shot = { id: number; to: P; from: P; size: number; seed: number };

// The show, in ms: the jet flies in, opens into the page, the page slips, and four webs catch it one by one.
const JET = 2500;
const OPEN = 520;
const FLY = 430; // silk in the air
const HOLD = 2600; // how long a strand stays after it lands
const PINS = [
  { x: 0.012, y: 0.004, hit: JET + OPEN + 620 },
  { x: 1.0, y: 0.03, hit: JET + OPEN + 1240 },
  { x: 0.975, y: 1.0, hit: JET + OPEN + 1860 },
  { x: -0.025, y: 0.985, hit: JET + OPEN + 2360 },
];
// The jet's route as shares of the screen: in low from the left, up into a loop, over the top, then down onto the page.
const ROUTE = [[-0.3, 0.8], [-0.1, 0.78], [0.12, 0.73], [0.34, 0.66], [0.5, 0.5], [0.5, 0.3], [0.37, 0.2], [0.23, 0.29], [0.22, 0.48], [0.36, 0.62], [0.56, 0.58], [0.7, 0.36], [0.8, 0.22]];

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

/** A smooth curve through the points, sampled at even distances so the jet keeps its speed. */
function curve(points: P[], count: number) {
  const fine: P[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let s = 0; s < 40; s++) {
      const t = s / 40, t2 = t * t, t3 = t2 * t;
      const at = (k: "x" | "y") => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      fine.push({ x: at("x"), y: at("y") });
    }
  }
  fine.push(points[points.length - 1]);
  const along = [0];
  for (let i = 1; i < fine.length; i++) along.push(along[i - 1] + Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y));
  const total = along[along.length - 1];
  let j = 0;
  return Array.from({ length: count + 1 }, (_, i) => {
    const want = (i / count) * total;
    while (j < along.length - 2 && along[j + 1] < want) j++;
    const k = (want - along[j]) / (along[j + 1] - along[j] || 1);
    return { x: fine[j].x + (fine[j + 1].x - fine[j].x) * k, y: fine[j].y + (fine[j + 1].y - fine[j].y) * k };
  });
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

/** A newspaper folded into a jet flies in and opens; the spider in the header webs it to the wall. Click the page to fire again. */
export function Newsflash() {
  const scene = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const jet = useRef<HTMLDivElement>(null);
  const wake = useRef<SVGPathElement>(null);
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
    const el = scene.current!, page = paper.current!, plane = jet.current!;
    const pin = (i: number) => shoot(PINS[i].x * el.offsetWidth, PINS[i].y * el.offsetHeight, Math.min(62, el.offsetWidth * 0.15));
    const reset = () => { count.current = 0; setShots([]); };
    if (calm()) {
      PINS.forEach((_, i) => pin(i));
      return reset;
    }
    page.style.visibility = "hidden";
    let frame = 0, moves: Animation | undefined;

    const play = () => {
      const box = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
      const spot = { x: box.width / 2, y: Math.min(box.height / 2, H * 0.55 - box.top) };
      const N = 260;
      const route = curve([...ROUTE.map(([x, y]) => ({ x: x * W - box.left, y: y * H - box.top })), spot], N);
      const size = Math.max(0.62, Math.min(1, W / 1300));
      const tilt = getComputedStyle(page).getPropertyValue("--tilt") || "2.6deg";
      let start = 0, fired = 0, turn = 0, lean = 0, opened = false;

      const open = () => {
        opened = true;
        const cx = `${(spot.x / box.width) * 100}%`, cy = `${(spot.y / box.height) * 100}%`;
        const dart = "polygon(50% 18%, 50% 18%, 76% 78%, 50% 70%, 24% 78%)", sheet = "polygon(-12% -12%, 112% -12%, 112% 112%, 50% 112%, -12% 112%)";
        const total = PINS[3].hit + 420 - JET;
        const k = (ms: number, transform: string, more: Keyframe = {}): Keyframe => ({ offset: Math.min(1, ms / total), transform: `perspective(1400px) ${transform}`, easing: "ease-in-out", ...more });
        const [h1, h2, h3, h4] = PINS.map((p) => p.hit - JET);
        page.style.visibility = "";
        page.style.transformOrigin = `${cx} ${cy}`;
        moves = page.animate([
          k(0, `scale(0.34) rotateX(48deg) rotateZ(${(turn + 90).toFixed(0)}deg)`, { clipPath: dart }),
          k(OPEN * 0.45, "scale(0.7) rotateX(-34deg) rotateY(38deg) rotateZ(24deg)", { clipPath: "polygon(20% 0%, 80% 0%, 100% 80%, 50% 92%, 0% 80%)" }),
          k(OPEN, "scale(1.05) rotateX(9deg) rotateY(-12deg) rotateZ(-3deg)", { clipPath: sheet, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" }),
          // Nothing holds it yet, so it starts to slide down the wall.
          k(h1, "translateY(58px) rotateX(-8deg) rotateZ(9deg)", { clipPath: sheet, easing: "cubic-bezier(0.1, 0.9, 0.3, 1)" }),
          k(h1 + 130, "translateY(6px) rotateY(-12deg) rotateZ(7deg)", { clipPath: sheet }),
          k(h2, "translateY(10px) rotateY(-17deg) rotateX(3deg) rotateZ(6.5deg)", { clipPath: sheet, easing: "cubic-bezier(0.1, 0.9, 0.3, 1)" }),
          k(h2 + 130, "rotateX(-8deg) rotateY(4deg) rotateZ(1.2deg)", { clipPath: sheet }),
          k(h3, "rotateX(-14deg) rotateY(-3deg) rotateZ(3.6deg)", { clipPath: sheet, easing: "cubic-bezier(0.1, 0.9, 0.3, 1)" }),
          k(h3 + 130, "rotateX(-5deg) rotateY(7deg) rotateZ(1.8deg)", { clipPath: sheet }),
          k(h4, "rotateX(-7deg) rotateY(9deg) rotateZ(2deg)", { clipPath: sheet, easing: "cubic-bezier(0.1, 0.9, 0.3, 1)" }),
          k(h4 + 130, "rotateY(-3deg) rotateZ(3.2deg)", { clipPath: sheet }),
          k(total, `rotateZ(${tilt})`, { clipPath: sheet }),
        ], { duration: total });
      };

      const tick = (now: number) => {
        start ||= now;
        const age = now - start;
        const t = Math.min(1, age / JET);
        if (age < JET + 110) {
          // Slows a little as it climbs into the loop and picks up speed coming down.
          const go = t + Math.sin(t * Math.PI * 2) * 0.045;
          const i = Math.min(N - 1, Math.floor(go * N)), f = go * N - i;
          const a = route[i], b = route[i + 1], c = route[Math.min(N, i + 7)];
          const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
          let heading = (Math.atan2(c.y - a.y, c.x - a.x) * 180) / Math.PI;
          if (i >= N - 7) heading = turn;
          while (heading - turn > 180) heading -= 360;
          while (heading - turn < -180) heading += 360;
          const bend = heading - turn;
          turn = heading;
          lean += (Math.max(-46, Math.min(46, bend * 9)) - lean) * 0.12;
          const near = size * (1 + Math.sin(t * Math.PI) * 0.4) * (t > 0.9 ? 1 - (t - 0.9) * 2.4 : 1);
          plane.style.opacity = String(Math.max(0, 1 - Math.max(0, age - JET) / 110));
          plane.style.transform = `translate(${x}px, ${y}px) scale(${near.toFixed(3)}) rotateZ(${turn.toFixed(1)}deg) rotateX(${(48 + lean + Math.sin(age / 130) * 4).toFixed(1)}deg)`;
          const tail = route.slice(Math.max(0, i - 62), Math.max(1, i - 4));
          wake.current!.setAttribute("d", tail.length > 1 ? `M${tail.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}` : "");
          wake.current!.style.opacity = String(Math.min(1, (1 - t) * 5) * 0.5);
        } else {
          plane.style.opacity = "0";
          wake.current?.setAttribute("d", "");
        }
        if (!opened && age >= JET - 60) open();
        while (fired < PINS.length && age >= PINS[fired].hit - FLY) pin(fired++);
        if (fired < PINS.length) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      play();
    }, { threshold: 0.3 });
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      moves?.cancel();
      page.style.visibility = "";
      plane.style.opacity = "0";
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
      <svg aria-hidden="true" className="flash-silk">
        <path ref={wake} className="flash-wake" />
        {shots.map((s) => <Strand key={s.id} {...s} />)}
      </svg>
      <div ref={jet} aria-hidden="true" className="jet">
        <span className="jet-keel jet-keel-far" /><span className="jet-keel" />
        <span className="jet-wing jet-wing-far" /><span className="jet-wing" />
      </div>
    </div>
  );
}

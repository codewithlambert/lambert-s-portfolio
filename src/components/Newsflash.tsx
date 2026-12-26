import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { Newspaper } from "@/components/Newspaper";

type Shot = { id: number; x: number; y: number; from: { x: number; y: number }; size: number; seed: number };

// Where the webs pin the page, as shares of its box, and when each one lands (ms).
const PINS = [
  { x: 0.012, y: 0.004, at: 1500 },
  { x: 1.0, y: 0.03, at: 1760 },
  { x: 0.975, y: 1.0, at: 2060 },
  { x: -0.025, y: 0.985, at: 2240 },
];
const FLY = 170; // how long silk is in the air
const END = 2700;

const at = (ms: number, transform: string, easing = "ease-in-out") => ({ offset: ms / END, transform: `perspective(1400px) ${transform}`, easing });
const FLIGHT = [
  at(0, "translate3d(-82vw, 62vh, -500px) rotateX(70deg) rotateY(-60deg) rotateZ(-75deg)"),
  at(420, "translate3d(-46vw, 12vh, 0) rotateX(-48deg) rotateY(46deg) rotateZ(18deg)"),
  at(800, "translate3d(-19vw, -13vh, 90px) rotateX(38deg) rotateY(-44deg) rotateZ(-22deg)"),
  at(1160, "translate3d(5vw, 5vh, 140px) rotateX(-24deg) rotateY(32deg) rotateZ(15deg)"),
  at(1490, "translate3d(-1vw, -2vh, 120px) rotateX(16deg) rotateY(-16deg) rotateZ(-7deg)", "cubic-bezier(0.5, 0, 1, 1)"),
  // First web: the top left corner is stuck, the rest still swings.
  at(1560, "translate3d(0, 0, 0) rotateX(-5deg) rotateY(-13deg) rotateZ(7deg)", "ease-out"),
  at(1755, "translate3d(0, 0, 30px) rotateX(4deg) rotateY(-17deg) rotateZ(5deg)"),
  // Second: the top is flat, the bottom kicks out.
  at(1830, "translate3d(0, 0, 0) rotateX(-9deg) rotateY(3deg) rotateZ(1.4deg)", "ease-out"),
  at(2050, "translate3d(0, 0, 10px) rotateX(-15deg) rotateY(-3deg) rotateZ(3.6deg)"),
  at(2130, "translate3d(0, 0, 0) rotateX(2deg) rotateY(4deg) rotateZ(2deg)", "ease-out"),
  at(2310, "translate3d(0, 0, 0) rotateX(-1deg) rotateY(-1deg) rotateZ(3deg)", "ease-out"),
];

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

/** The newspaper blows in, and the spider in the header shoots it to the wall. Click the page and it shoots again. */
export function Newsflash() {
  const scene = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const count = useRef(0);

  const shoot = useCallback((x: number, y: number, size: number) => {
    const box = scene.current!.getBoundingClientRect();
    // The header spider if it's on screen, otherwise from above the page.
    const spider = [...document.querySelectorAll(".site-header img")].map((el) => el.getBoundingClientRect()).find((r) => r.width > 0 && r.bottom > 0);
    const from = spider ? { x: spider.left + spider.width / 2 - box.left, y: spider.top + spider.height / 2 - box.top } : { x: box.width / 2, y: -box.top - 30 };
    const id = ++count.current;
    setShots((s) => [...s.filter((o) => o.id <= PINS.length || o.id > id - 5), { id, x, y, from, size, seed: id * 7 }]);
  }, []);

  useLayoutEffect(() => {
    const el = scene.current!, page = paper.current!;
    const pin = (i: number) => shoot(PINS[i].x * el.offsetWidth, PINS[i].y * el.offsetHeight, Math.min(62, el.offsetWidth * 0.15));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      PINS.forEach((_, i) => pin(i));
      return () => { count.current = 0; setShots([]); };
    }
    page.style.visibility = "hidden";
    const timers: number[] = [];
    let flight: Animation | undefined;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      page.style.visibility = "";
      flight = page.animate(FLIGHT, { duration: END });
      PINS.forEach((p, i) => timers.push(window.setTimeout(() => pin(i), p.at - FLY)));
    }, { threshold: 0.2 });
    seen.observe(el);
    return () => {
      seen.disconnect();
      timers.forEach(clearTimeout);
      flight?.cancel();
      page.style.visibility = "";
      count.current = 0;
      setShots([]);
    };
  }, [shoot]);

  const onClick = (e: MouseEvent) => {
    if ((e.target as Element).closest("a")) return;
    const box = scene.current!.getBoundingClientRect();
    shoot(e.clientX - box.left, e.clientY - box.top, 52);
    window.setTimeout(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rest = "perspective(1400px)";
      const tip = (k: number) => `${rest} rotateX(${(((e.clientY - box.top) / box.height - 0.5) * -14 * k).toFixed(1)}deg) rotateY(${(((e.clientX - box.left) / box.width - 0.5) * 14 * k).toFixed(1)}deg) rotateZ(2.6deg)`;
      paper.current?.animate([{ transform: tip(0) }, { transform: tip(1), offset: 0.2 }, { transform: tip(-0.4), offset: 0.5 }, { transform: tip(0) }], { duration: 420, easing: "ease-out" });
    }, FLY);
  };

  return (
    <div ref={scene} className="flash" onClick={onClick}>
      <div ref={paper} className="flash-paper"><Newspaper /></div>
      <svg aria-hidden="true" className="flash-silk">
        {shots.map((s) => {
          const web = splat(s.size, s.seed);
          const line = `M${s.from.x} ${s.from.y}L${s.x} ${s.y}`;
          return (
            <g key={s.id}>
              <path d={line} pathLength={1} className="flash-line flash-edge" />
              <path d={line} pathLength={1} className="flash-line" />
              <g transform={`translate(${s.x} ${s.y})`}>
                <g className="flash-web">
                  <path d={web} className="flash-edge" />
                  <path d={web} />
                  <circle r={s.size * 0.09} fill="#fff" stroke="none" />
                </g>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

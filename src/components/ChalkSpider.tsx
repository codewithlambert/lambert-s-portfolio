import { useEffect, useRef, useState } from "react";

type P = [number, number];

// Each leg runs from the body outwards. The two sides differ on purpose, so it looks drawn, not mirrored.
const LEGS: P[][] = [
  [[214, 166], [258, 108], [288, 60], [268, 10]],
  [[186, 166], [140, 118], [120, 62], [148, 14]],
  [[222, 175], [288, 136], [338, 114], [384, 50]],
  [[178, 175], [112, 152], [62, 134], [18, 80]],
  [[223, 188], [288, 192], [334, 232], [380, 264]],
  [[177, 188], [114, 206], [74, 246], [24, 272]],
  [[215, 199], [266, 250], [288, 318], [328, 390]],
  [[185, 199], [136, 256], [114, 326], [70, 386]],
];

function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Quick overlapping strokes, the way chalk fills a shape. */
function sketch(seed: number) {
  const rnd = random(seed);
  const near = (v: number, by: number) => v + (rnd() - 0.5) * by;
  const f = (n: number) => n.toFixed(1);
  const strokes: { d: string; w: number }[] = [];

  const oval = (cx: number, cy: number, rx: number, ry: number, gap: number, rounds: number) => {
    for (let k = 0; k < rounds; k++) {
      let d = "";
      for (let i = 0; i <= 26; i++) {
        const t = -Math.PI / 2 + (i / 24) * Math.PI * 2;
        d += `${i ? "L" : "M"}${f(near(cx + Math.cos(t) * rx, 3))} ${f(near(cy + Math.sin(t) * ry, 3))}`;
      }
      strokes.push({ d, w: 2.4 });
    }
    // Zigzag shading along a slant, cut to the oval.
    const slant = 0.55;
    let d = "";
    let side = 1;
    for (let y = -ry * 1.5; y < ry * 1.5; y += near(gap, gap * 0.7)) {
      // Where the line (x, y - slant * x) meets the oval.
      const a = 1 / rx ** 2 + slant ** 2 / ry ** 2;
      const b = (-2 * slant * y) / ry ** 2;
      const c = y ** 2 / ry ** 2 - 1;
      const disc = b * b - 4 * a * c;
      if (disc <= 0) continue;
      const x = (-b + side * Math.sqrt(disc)) / (2 * a);
      d += `${d ? "L" : "M"}${f(near(cx + x * 0.96, 3))} ${f(near(cy + y - slant * x, 3))}`;
      side = -side;
    }
    strokes.push({ d, w: 2.6 });
  };

  oval(200, 262, 45, 60, 4.6, 2);
  oval(200, 181, 27, 27, 4.2, 2);

  for (const leg of LEGS) {
    for (let i = 0; i < 3; i++) {
      const [a, b] = [leg[i], leg[i + 1]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n: P = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
      const from = [5, 4.2, 2.6][i];
      const to = [3.4, 2.4, 0.3][i];
      const lines = [5, 4, 3][i];
      for (let k = 0; k < lines; k++) {
        const o = (k / (lines - 1)) * 2 - 1;
        const at = (p: P, half: number, over: number): P => [
          near(p[0] + n[0] * o * half + ((b[0] - a[0]) / len) * over, 1.8),
          near(p[1] + n[1] * o * half + ((b[1] - a[1]) / len) * over, 1.8),
        ];
        const s = at(a, from, -2);
        const e = at(b, to, i === 2 ? rnd() * -8 : 3);
        const m: P = [near((s[0] + e[0]) / 2, 5), near((s[1] + e[1]) / 2, 5)];
        strokes.push({ d: `M${f(s[0])} ${f(s[1])}Q${f(m[0])} ${f(m[1])} ${f(e[0])} ${f(e[1])}`, w: 2 });
      }
    }
  }
  for (const x of [-1, 1]) {
    for (let k = 0; k < 3; k++) strokes.push({ d: `M${f(near(200 + x * 9, 4))} 157Q${f(200 + x * 15)} 146 ${f(near(200 + x * 5, 3))} ${f(near(136, 3))}`, w: 2.2 });
  }
  return strokes;
}

// Three takes of the same drawing. Flicking between them gives the hand-drawn shimmer.
const TAKES = [11, 47, 83].map(sketch);

export function ChalkSpider({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setSeen(true);
      el.classList.toggle("is-near", entry.isIntersecting);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg ref={ref} viewBox="0 0 400 400" role="img" aria-label="chalk drawing of a spider" className={`chalk ${className}`} data-seen={seen}>
      <defs>
        <filter id="chalk-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -7 4.6" result="holes" />
          <feComposite in="SourceGraphic" in2="holes" operator="in" />
        </filter>
      </defs>
      <g filter="url(#chalk-grain)">
        {TAKES.map((strokes, t) => (
          <g key={t} className={`chalk-take chalk-take-${t}`}>
            {strokes.map((s, i) => (
              <path key={i} d={s.d} pathLength={1} strokeWidth={s.w} style={{ transitionDelay: `${(i / strokes.length) * 1.7}s` }} />
            ))}
          </g>
        ))}
        <g fill="#000">
          <circle cx="193" cy="167" r="3.4" /><circle cx="207" cy="167" r="3.4" />
          <circle cx="184" cy="172" r="2.2" /><circle cx="216" cy="172" r="2.2" />
        </g>
      </g>
    </svg>
  );
}

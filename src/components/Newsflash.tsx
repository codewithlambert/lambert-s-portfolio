import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { Newspaper } from "@/components/Newspaper";
import { justOpened, whenClear, whenReady } from "@/lib/ready";
import { curve, DONE, DRAG, HITS, makeCloth, makeSheet, type P } from "@/lib/sheet";

/** `aim`: where the thing it is chasing is right now. Without one it goes straight to `to`. */
type Shot = { id: number; to: P; from: P; size: number; seed: number; aim?: () => P };

// The show, in ms: the page is blowing past when a web snatches one corner and drags it to the wall. The rest keeps
// fighting the wind until the other three are caught too.
const FLY = 360; // silk in the air
const HOLD = 3000; // how long a strand stays after it lands
const PINS = [
  { x: 1.0, y: 0.03, hit: HITS[0] },
  { x: 0.012, y: 0.004, hit: HITS[1] },
  { x: -0.025, y: 0.985, hit: HITS[2] },
  { x: 0.975, y: 1.0, hit: HITS[3] },
];
// Where the wind takes it, as shares of the screen. The first web meets it in the open, still moving.
const ROUTE = [[-0.34, 0.42], [-0.04, 0.6], [0.26, 0.5], [0.54, 0.3], [0.74, 0.42], [0.64, 0.68], [0.46, 0.7], [0.38, 0.6]];

// A slow frame counts as at most this long, so a slow phone plays the show slower and never skips it.
const STEP = 100;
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
function Strand({ from, to, size, seed, aim }: Shot) {
  const group = useRef<SVGGElement>(null);
  const web = useRef<SVGGElement>(null);
  const d = splat(size, seed);

  useLayoutEffect(() => {
    const [edge, line, ...twists] = group.current!.querySelectorAll("path");
    let frame = 0, last = 0, age = 0;
    const draw = (now: number) => {
      if (last) age += Math.min(STEP, now - last);
      last = now;
      const go = Math.min(1, age / FLY), stuck = Math.max(0, age - FLY) / 1000;
      // It chases the corner through the air, stays on it while it's dragged, and ends on the wall.
      const home = aim ? Math.max(0, Math.min(1, (age - FLY - DRAG) / 120)) : 1;
      const live = home < 1 ? aim!() : to, tx = live.x + (to.x - live.x) * home, ty = live.y + (to.y - live.y) * home;
      const len = Math.hypot(tx - from.x, ty - from.y) || 1, nx = -(ty - from.y) / len, ny = (tx - from.x) / len;
      const reach = 1 - (1 - go) ** 1.6;
      const hx = from.x + (tx - from.x) * reach, hy = from.y + (ty - from.y) * reach;
      // Loose and wavy on the way out, tight and ringing once it lands.
      const wave = go < 1 ? Math.sin(go * 9) * 26 * (1 - go * 0.4) : Math.exp(-(aim ? 1.7 : 3.2) * stuck) * Math.cos(stuck * 38) * Math.min(46, len * 0.06);
      const bow = (k: number) => `M${from.x} ${from.y}Q${(from.x + hx) / 2 + nx * k} ${(from.y + hy) / 2 + ny * k} ${hx} ${hy}`;
      edge.setAttribute("d", bow(wave * 2));
      line.setAttribute("d", bow(wave * 2));
      // Two thinner threads spun around the main one. They pull in tight as it takes the weight.
      const open = go < 1 ? 60 * go : 60 * Math.exp(-5 * stuck) + 5;
      twists.forEach((t, i) => t.setAttribute("d", bow(wave * 2 + (i ? -open : open))));
      const heavy = go < 1 ? 1 : 1 + Math.exp(-1.6 * stuck);
      line.style.strokeWidth = String(3 * heavy);
      edge.style.strokeWidth = String(3 * heavy + 3);
      const pop = stuck ? 1 - Math.exp(-11 * stuck) * Math.cos(stuck * 19) : 0;
      web.current!.setAttribute("transform", `translate(${hx} ${hy}) scale(${pop.toFixed(3)})`);
      const fade = Math.max(0, 1 - Math.max(0, age - FLY - HOLD) / 900);
      group.current!.style.opacity = String(fade);
      if (fade > 0) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
    // A shot never changes once it is fired.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <g ref={group}><path className="flash-edge" /><path className="flash-line" /><path className="flash-twist" /><path className="flash-twist" /></g>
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

  const shoot = useCallback((x: number, y: number, size: number, aim?: () => P) => {
    const box = scene.current!.getBoundingClientRect();
    // The header spider if it's on screen, otherwise from above the page.
    const spider = [...document.querySelectorAll(".site-header img")].map((el) => el.getBoundingClientRect()).find((r) => r.width > 0 && r.bottom > 0);
    const from = spider ? { x: spider.left + spider.width / 2 - box.left, y: spider.top + spider.height / 2 - box.top } : { x: box.width / 2, y: -box.top - 30 };
    const id = ++count.current;
    setShots((s) => [...s.filter((o) => o.id <= PINS.length || o.id > id - 5), { id, to: { x, y }, from, size, seed: id * 7, aim }]);
  }, []);

  useLayoutEffect(() => {
    const el = scene.current!, page = paper.current!, canvas = wind.current!;
    const pin = (i: number, aim?: () => P) => shoot(PINS[i].x * el.offsetWidth, PINS[i].y * el.offsetHeight, Math.min(72, el.offsetWidth * 0.17), aim);
    const reset = () => { count.current = 0; setShots([]); };
    // Opening or refreshing the page always starts at the top, where the show is.
    const opened = justOpened() && !window.location.hash;
    page.style.visibility = "hidden";
    let frame = 0, gone = false;
    let sheet: ReturnType<typeof makeSheet> = null;
    const land = () => { page.style.visibility = ""; canvas.style.display = "none"; };

    const picture = new Image();
    picture.src = el.offsetWidth > 420 ? "/newsprint-wide.webp" : "/newsprint-narrow.webp";
    const ready = new Promise<void>((done) => {
      picture.onload = () => { try { sheet = makeSheet(canvas, picture); } catch { sheet = null; } done(); };
      picture.onerror = () => done();
    });
    const late: number[] = [];
    let blow: Animation | undefined;

    /** Without WebGL the real page does the flying, stiff but whole. */
    const playFlat = (home: P, tilt: number) => {
      land();
      const steps: Keyframe[] = ROUTE.map(([x, y], i) => ({ transform: `translate(${x * window.innerWidth - home.x}px, ${y * window.innerHeight - home.y}px) perspective(1200px) rotateX(${-360 + i * 40}deg) rotateY(${Math.sin(i * 1.7) * 40}deg) rotateZ(${Math.sin(i * 1.3) * 26}deg)` }));
      blow = page.animate([...steps, { transform: `translate(0, 0) perspective(1200px) rotateX(0deg) rotateY(0deg) rotateZ(${tilt}rad)` }], { duration: HITS[0], easing: "linear" });
      PINS.forEach((p, i) => late.push(window.setTimeout(() => pin(i), p.hit - FLY)));
    };

    const play = () => {
      if (gone) return;
      const tilt = (parseFloat(getComputedStyle(page).getPropertyValue("--tilt")) || 0) * (Math.PI / 180);
      const w = el.offsetWidth, h = el.offsetHeight;
      const first = el.getBoundingClientRect();
      const home = { x: first.left + w / 2, y: first.top + h / 2 };
      if (!sheet) return playFlat(home, tilt);
      const draw = sheet;
      const route = curve(ROUTE.map(([x, y]) => ({ x: x * window.innerWidth, y: y * window.innerHeight })), 300);
      const cloth = makeCloth(w, h, home, tilt, route);
      const aim = (i: number) => () => { const c = cloth.corner(i); return { x: c.x - first.left, y: c.y - first.top }; };
      let last = 0, age = 0, drawn = 0, sharp = 1.5, fired = 0;
      canvas.style.display = "block";

      const tick = (now: number) => {
        const took = last ? now - last : 0;
        last = now;
        age += Math.min(STEP, took);
        // If the first frames come slowly, draw fewer pixels for the rest.
        if (++drawn === 14 && age / 13 > 24) sharp = 1;
        cloth.to(age);
        draw(cloth.pos, first.top - el.getBoundingClientRect().top, sharp);
        while (fired < PINS.length && age >= PINS[fired].hit - FLY) { pin(fired, aim(fired)); fired++; }
        // Each corner slams into the wall.
        const slam = PINS.reduce((most, p) => { const t = age - p.hit - DRAG * 0.96; return t > 0 && t < 320 ? Math.max(most, 1 - t / 320) : most; }, 0);
        canvas.style.transform = slam ? `translate(${(Math.sin(age / 11) * 7 * slam).toFixed(1)}px, ${(Math.cos(age / 9) * 6 * slam).toFixed(1)}px)` : "";
        if (age < DONE) frame = requestAnimationFrame(tick);
        else land();
      };
      frame = requestAnimationFrame(tick);
    };

    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      Promise.all([ready, whenClear()]).then(() => { if (!gone) late.push(window.setTimeout(play, opened ? 280 : 0)); });
    }, { threshold: 0.2 });
    if (opened) whenReady.then(() => {
      if (gone) return;
      window.scrollTo({ top: 0, behavior: "instant" });
      seen.observe(el);
    });
    else seen.observe(el);
    return () => {
      gone = true;
      seen.disconnect();
      cancelAnimationFrame(frame);
      late.forEach(clearTimeout);
      blow?.cancel();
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

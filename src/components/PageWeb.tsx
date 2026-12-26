import { useEffect, useRef } from "react";
import { useRouter } from "@tanstack/react-router";
import { burst, webUp } from "@/lib/ready";

const COVER = 620, OPEN = 820; // ms
const SPOKES = 15, RINGS = 9;

/** Same uneven web every time, so covering and opening match. */
const spokes = Array.from({ length: SPOKES }, (_, i) => ({ a: ((i + Math.sin(i * 5.3) * 0.22) / SPOKES) * Math.PI * 2, k: 1 + Math.sin(i * 2.9) * 0.1 }));

/**
 * Between pages: a web bursts out of the spot you pressed and covers the screen, the next page loads behind it,
 * and the web tears open from the same spot.
 */
export function PageWeb() {
  const router = useRouter();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext("2d");
    if (!ctx) return;
    let busy = false, frame = 0;

    /** Ring `r` px out from the spot, sagging between spokes like silk. `tug` wobbles it. */
    const ring = (x: number, y: number, r: number, tug = 0) => {
      spokes.forEach((s, i) => {
        const n = spokes[(i + 1) % SPOKES], turn = i === SPOKES - 1 ? Math.PI * 2 : 0, mid = (s.a + n.a + turn) / 2;
        const from = r * s.k * (1 + Math.sin(i * 3.1) * tug), to = r * n.k * (1 + Math.sin(((i + 1) % SPOKES) * 3.1) * tug), sag = r * 0.86;
        if (!i) ctx.moveTo(x + Math.cos(s.a) * from, y + Math.sin(s.a) * from);
        ctx.quadraticCurveTo(x + Math.cos(mid) * sag, y + Math.sin(mid) * sag, x + Math.cos(n.a) * to, y + Math.sin(n.a) * to);
      });
      ctx.closePath();
    };

    const draw = (x: number, y: number, grown: number, torn: number) => {
      const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(1.5, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, W, H);
      const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.3, R = far * grown, hole = far * torn;
      ctx.fillStyle = "#000";
      ctx.beginPath(); ring(x, y, R); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineCap = "round";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      // As it tears, the silk bunches up and is pushed out with the edge.
      for (const s of spokes) {
        const c = Math.cos(s.a), q = Math.sin(s.a), reach = R * s.k * (grown < 1 ? 1.12 : 1);
        ctx.moveTo(x + c * hole * s.k, y + q * hole * s.k); ctx.lineTo(x + c * reach, y + q * reach);
      }
      ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 1; i <= RINGS; i++) {
        const at = (i / RINGS) ** 1.35 * far;
        const r = hole + at * (1 - torn * 0.72);
        if (at <= R && r < far) ring(x, y, r, torn * 0.05);
      }
      ctx.stroke();
      if (torn > 0) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath(); ring(x, y, hole, 0.06); ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = 3;
        ctx.beginPath(); ring(x, y, hole, 0.06); ctx.stroke();
      }
    };

    const run = (ms: number, paint: (t: number) => void) => new Promise<void>((done) => {
      let last = 0, age = 0;
      const step = (now: number) => {
        if (last) age += Math.min(60, now - last);
        last = now;
        paint(Math.min(1, age / ms));
        if (age < ms) frame = requestAnimationFrame(step); else done();
      };
      frame = requestAnimationFrame(step);
    });

    const travel = async (x: number, y: number, covered: () => Promise<unknown> | void, cover = COVER) => {
      busy = true;
      let clear = () => {};
      webUp(new Promise<void>((r) => { clear = r; }));
      canvas.style.display = "block";
      try {
        // Shoots out fast, then slows as it reaches the corners.
        await run(cover, (t) => draw(x, y, 1 - (1 - t) ** 2.4, 0));
        await Promise.race([covered(), new Promise((r) => setTimeout(r, 2500))]);
        await new Promise((r) => setTimeout(r, 140));
        // Strains for a moment, then goes.
        await run(OPEN, (t) => { if (t > 0.7) clear(); draw(x, y, 1, t < 0.22 ? (t / 0.22) * 0.05 : 0.05 + ((t - 0.22) / 0.78) ** 2.2 * 0.95); });
      } finally {
        clear();
        canvas.style.display = "none";
        busy = false;
      }
    };

    const visit = (href: string) => async () => {
      await router.navigate({ href });
      await new Promise((r) => setTimeout(r, 60));
      // The site scrolls smoothly, which would show the new page sliding into place as the web opens.
      const hash = href.split("#")[1];
      if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    };
    burst.run = (covered) => travel(window.innerWidth / 2, window.innerHeight / 2, covered, 460);

    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download")) return;
      const to = new URL(a.href);
      // Same page, another site or a plain file: leave it alone.
      if (to.origin !== location.origin || to.pathname === location.pathname || /\.\w+$/.test(to.pathname)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      if (busy) return;
      const box = a.getBoundingClientRect(), keyed = !e.clientX && !e.clientY;
      travel(keyed ? box.left + box.width / 2 : e.clientX, keyed ? box.top + box.height / 2 : e.clientY, visit(to.pathname + to.search + to.hash));
    };
    document.addEventListener("click", click, true);
    return () => { document.removeEventListener("click", click, true); cancelAnimationFrame(frame); };
  }, [router]);

  return <canvas ref={ref} aria-hidden="true" className="page-web no-print" />;
}

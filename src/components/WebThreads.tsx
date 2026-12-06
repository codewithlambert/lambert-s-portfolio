import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * The spider's dragline, carried down the page: one silk thread from the hero spider to each element marked
 * data-web="1", "2", … in order, drawn as the visitor scrolls. It runs behind the content (the parent needs
 * `relative isolate`), so it shows in the gaps between cards and disappears behind them.
 * Each anchor can set data-web-x (0 to 1, default 0.5): where along its width the thread lands and leaves.
 */
type Seg = { d: string; from: number; to: number; land: [number, number] };

export function WebThreads() {
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [segs, setSegs] = useState<Seg[]>([]);
  const [progress, setProgress] = useState<number[]>([]);
  const reduced = useReducedMotion();

  // Measure the anchors and build one sagging curve between each consecutive pair.
  useEffect(() => {
    const host = svg.current?.parentElement;
    if (!host) return;
    const measure = () => {
      const box = host.getBoundingClientRect();
      // Anchors that aren't on screen at this width (display: none) are skipped, so the thread goes straight past them.
      const anchors = [...host.querySelectorAll<HTMLElement>("[data-web]")]
        .filter((el) => el.getClientRects().length > 0)
        .sort((a, b) => Number(a.dataset.web) - Number(b.dataset.web));
      const pts = anchors.map((el) => {
        const r = el.getBoundingClientRect();
        const fx = Number(el.dataset.webX ?? 0.5);
        const x = r.left - box.left + r.width * fx;
        return { x, top: r.top - box.top, bottom: r.bottom - box.top };
      });
      const next: Seg[] = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const [x1, y1, x2, y2] = [a.x, a.bottom, b.x, b.top];
        const sag = Math.min(120, Math.abs(x2 - x1) * 0.25); // silk sags toward the lower anchor
        const d = `M ${x1} ${y1} C ${x1} ${y1 + (y2 - y1) * 0.55 + sag}, ${x2} ${y2 - (y2 - y1) * 0.35}, ${x2} ${y2}`;
        next.push({ d, from: y1, to: y2, land: [x2, y2] });
      }
      setSize({ w: box.width, h: box.height });
      setSegs(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    window.addEventListener("load", measure);
    return () => { ro.disconnect(); window.removeEventListener("load", measure); };
  }, []);

  // How much of each thread is drawn: it follows the bottom of the viewport down the page.
  useEffect(() => {
    if (!segs.length) return;
    if (reduced) { setProgress(segs.map(() => 1)); return; }
    let frame = 0;
    const update = () => {
      frame = 0;
      const host = svg.current?.parentElement;
      if (!host) return;
      const reach = window.innerHeight * 0.85 - host.getBoundingClientRect().top;
      setProgress(segs.map((s) => Math.max(0, Math.min(1, (reach - s.from) / Math.max(1, s.to - s.from)))));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, [segs, reduced]);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 -z-10 hidden md:block"
      width={size.w}
      height={size.h}
      viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}
      fill="none"
    >
      {segs.map((s, i) => (
        <g key={i}>
          <path d={s.d} pathLength={1} stroke="hsl(var(--web) / 0.28)" strokeWidth={1} strokeDasharray="1 1" strokeDashoffset={1 - (progress[i] ?? 0)} />
          {(progress[i] ?? 0) >= 0.999 && <circle cx={s.land[0]} cy={s.land[1]} r={2.5} fill="hsl(var(--web) / 0.55)" />}
        </g>
      ))}
    </svg>
  );
}

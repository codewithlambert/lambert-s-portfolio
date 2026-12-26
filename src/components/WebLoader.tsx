import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { setReady } from "@/lib/ready";

const SPOKES = 12;
const at = (i: number, r: number) => {
  const a = (i / SPOKES) * Math.PI * 2 + 0.13, k = r * (1 + Math.sin(i * 2.7) * 0.07);
  return `${(100 + Math.cos(a) * k).toFixed(1)} ${(100 + Math.sin(a) * k).toFixed(1)}`;
};
const spokes = Array.from({ length: SPOKES }, (_, i) => `M100 100L${at(i, 96)}`);
const rings = [20, 36, 52, 68, 84].map((r) => {
  const mid = (i: number) => at(i + 0.5, r * 0.86);
  return `M${at(0, r)}${Array.from({ length: SPOKES }, (_, i) => `Q${mid(i)} ${at(i + 1, r)}`).join("")}`;
});

function Web() {
  return (
    <div className="loader-web">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        {spokes.map((d, i) => <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * 18}ms` }} />)}
        {rings.map((d, i) => <path key={d} d={d} pathLength={1} style={{ animationDelay: `${200 + i * 110}ms`, animationDuration: "0.5s" }} />)}
      </svg>
      <img src="/spider-mark.webp" alt="" width={108} height={200} />
    </div>
  );
}

/** First visit: a web spins itself around a dropping spider while the page loads. Between pages: a quick curtain. */
export function WebLoader() {
  const path = useRouterState({ select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname });
  const [phase, setPhase] = useState<"spin" | "tear" | "off">("spin");
  const [turn, setTurn] = useState(0);
  const last = useRef(path);

  useEffect(() => {
    const started = performance.now();
    let gone = false;
    const timers: number[] = [];
    const loaded = new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })));
    const limit = new Promise<void>((r) => { timers.push(window.setTimeout(r, 2600)); });
    Promise.race([Promise.all([loaded, document.fonts.ready]), limit]).then(() => {
      timers.push(window.setTimeout(() => {
        if (gone) return;
        setPhase("tear");
        setReady();
        timers.push(window.setTimeout(() => setPhase("off"), 620));
      }, Math.max(0, 1150 - (performance.now() - started))));
    });
    return () => { gone = true; timers.forEach(clearTimeout); };
  }, []);

  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    setTurn((t) => t + 1);
  }, [path]);

  return (
    <>
      {phase !== "off" && <div className="loader no-print" data-phase={phase} role="status" aria-label="loading"><Web /></div>}
      {turn > 0 && <div key={turn} aria-hidden="true" className="curtain no-print"><img src="/spider-mark.webp" alt="" width={108} height={200} /></div>}
    </>
  );
}

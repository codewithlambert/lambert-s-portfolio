import { useEffect, useRef, useState } from "react";
import { PROJECTS } from "@/lib/projects";

type Check = { checked: number; sites: { url: string; up: boolean; ms: number }[] };

const HUB = { x: 50, y: 45 };
// Round the web in order, so each site is tied to its neighbours. Percent of the stage.
const SPOTS = [{ x: 24, y: 14 }, { x: 76, y: 14 }, { x: 82, y: 45 }, { x: 74, y: 76 }, { x: 26, y: 76 }, { x: 18, y: 45 }];
const SITES = PROJECTS.filter((p) => p.live).slice(0, SPOTS.length).map((p, i) => ({ name: p.title, url: p.live!, ...SPOTS[i] }));
const RINGS = [0.26, 0.46, 0.66];

const along = (s: { x: number; y: number }, t: number) => ({ x: HUB.x + (s.x - HUB.x) * t, y: HUB.y + (s.y - HUB.y) * t });

/** Each live site is a thread, checked for real by /api/tug. Slow sites hang slack, dead ones snap, and the spider goes to look. */
export function TugStage() {
  const box = useRef<HTMLDivElement>(null);
  const threads = useRef<(SVGPathElement | null)[]>([]);
  const shake = useRef(SITES.map(() => 0));
  const run = useRef<() => void>(() => {});
  const [near, setNear] = useState(false);
  const [data, setData] = useState<Check | "off" | null>(null);
  const [cut, setCut] = useState<number | null>(null);

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setNear(e.isIntersecting));
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let gone = false;
    const ask = () =>
      fetch("/api/tug")
        .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .then((d: Check) => { if (!gone) { // Nothing answering at all means the checker is offline, not that six sites died together.
          if (!d.sites?.some((s) => s.up)) throw new Error("no way out"); setData(d); } })
        .catch(() => { if (!gone) setData("off"); });
    ask();
    const again = window.setInterval(ask, 60_000);
    return () => { gone = true; clearInterval(again); };
  }, [near]);

  const known = data && data !== "off" ? data : null;
  const sites = SITES.map((s, i) => {
    const got = known?.sites.find((k) => k.url === s.url);
    return { ...s, got, broken: cut === i || got?.up === false, slack: got?.up ? Math.min(9, got.ms / 260) : 1.5 };
  });
  const latest = useRef(sites);
  latest.current = sites;

  useEffect(() => {
    let frame = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (t: number) => {
      let moving = false;
      latest.current.forEach((s, i) => {
        const a = shake.current[i] *= 0.955, mid = along(s, 0.5);
        if (a > 0.05) moving = true;
        threads.current[i]?.setAttribute("d", `M${HUB.x} ${HUB.y}Q${mid.x + Math.sin(t / 26) * a * 0.5} ${mid.y + s.slack + Math.cos(t / 26) * a} ${s.x} ${s.y}`);
      });
      frame = moving ? requestAnimationFrame(draw) : 0;
    };
    run.current = () => { if (still) shake.current.fill(0); if (!frame) frame = requestAnimationFrame(draw); };
    run.current();
    return () => cancelAnimationFrame(frame);
  }, []);

  // A fresh check tugs every thread once.
  useEffect(() => { shake.current = shake.current.map(() => 4); run.current(); }, [data, cut]);
  const pluck = (i: number) => { shake.current[i] = 7; run.current(); };

  const down = sites.filter((s) => s.got?.up === false).map((s) => s.name);
  const target = sites.find((_, i) => i === cut) ?? sites.find((s) => s.broken);
  const at = target ? along(target, 0.3) : HUB;
  const news = cut !== null
    ? `you cut ${SITES[cut].name}. the real one is fine, tap it to tie it back.`
    : data === null ? "feeling for all six."
    : data === "off" ? "the checker didn't answer, so this is only a drawing right now."
    : down.length ? `${down.join(" and ")} ${down.length > 1 ? "aren't" : "isn't"} answering.`
    : "all six are standing. I just checked.";

  return (
    <div ref={box} className="tug" data-play>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {RINGS.map((r) => sites.map((s, i) => {
          const n = sites[(i + 1) % sites.length];
          if (s.broken || n.broken) return null;
          const a = along(s, r), b = along(n, r);
          return <path key={`${r}${i}`} className="tug-ring" d={`M${a.x} ${a.y}Q${(a.x + b.x) / 2 * 0.82 + HUB.x * 0.18} ${(a.y + b.y) / 2 * 0.82 + HUB.y * 0.18} ${b.x} ${b.y}`} />;
        }))}
        {sites.map((s, i) => s.broken
          ? <g key={s.url} className="tug-snap"><path d={`M${s.x} ${s.y}q${s.x > 50 ? -3 : 3} 6 0 13`} /><path d={`M${HUB.x} ${HUB.y}q${(s.x - 50) * 0.12} 9 ${(s.x - 50) * 0.05} 14`} /></g>
          : <path key={s.url} ref={(el) => { threads.current[i] = el; }} d={`M${HUB.x} ${HUB.y}L${s.x} ${s.y}`} />)}
      </svg>
      <img src="/spider-mark.webp" alt="" width={108} height={200} className="tug-spider" style={{ left: `${at.x}%`, top: `${at.y}%` }} />
      {sites.map((s, i) => (
        <button key={s.url} type="button" className="tug-site" data-broken={s.broken} aria-pressed={cut === i} aria-label={`${cut === i ? "tie back" : "cut"} ${s.name}`} style={{ left: `${s.x}%`, top: `${s.y}%` }} onPointerEnter={() => pluck(i)} onClick={() => setCut(cut === i ? null : i)}>
          <b>{s.name}</b>
          <span>{cut === i ? "cut" : !s.got ? "..." : s.got.up ? `${(s.got.ms / 1000).toFixed(1)}s` : "down"}</span>
        </button>
      ))}
      <p className="tug-news" aria-live="polite">{news}</p>
    </div>
  );
}

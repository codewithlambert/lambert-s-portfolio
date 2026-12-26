import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { whenClear } from "@/lib/ready";

export type Scene = {
  bg: string;
  ink: string;
  title: ReactNode;
  text?: ReactNode;
  /** Mounted when the scene comes on, so its animation starts with it. */
  art?: ReactNode;
  /** side: words left, picture right. top: words above a wide picture. over: words on a picture that fills the screen. */
  place?: "side" | "top" | "over";
  /** Title set as large as the screen allows, for covers. */
  big?: boolean;
  /** Milliseconds before it moves on by itself. */
  hold?: number;
};
export type StoryData = { name: string; font?: string; scenes: Scene[] };

function Words({ scene, first }: { scene: Scene; first: boolean }) {
  const Title = first ? "h1" : "h2";
  return (
    <div className="scene-words">
      <Title className="scene-title">{scene.title}</Title>
      {scene.text && <div className="scene-text">{scene.text}</div>}
    </div>
  );
}

const look = (scene: Scene, font?: string) => ({ background: scene.bg, color: scene.ink, "--paper": scene.bg, "--ink": scene.ink, ...(font ? { "--display": font } : {}) }) as CSSProperties;

/** Full screen, one scene at a time. The spider walks the thread at the top as the story moves. */
export function StoryPlayer({ story, onPage }: { story: StoryData; onPage: () => void }) {
  const { scenes, name, font } = story;
  const [now, setNow] = useState({ i: 0, from: -1, back: false });
  const [paused, setPaused] = useState(false);
  const held = useRef(false);
  const spider = useRef<HTMLSpanElement>(null);
  const done = useRef<HTMLSpanElement>(null);
  const down = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback((to: number) => setNow((s) => (to < 0 || to >= scenes.length || to === s.i ? s : { i: to, from: s.i, back: to < s.i })), [scenes.length]);

  // The page underneath can't scroll or be tabbed into while the story is open.
  useLayoutEffect(() => {
    const root = document.getElementById("root"), before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (root) root.inert = true;
    return () => { document.body.style.overflow = before; if (root) root.inert = false; };
  }, []);

  useEffect(() => {
    held.current = false;
    const hold = scenes[now.i].hold ?? 8000, n = scenes.length;
    let frame = 0, last = 0, spent = 0, gone = false;
    const tick = (t: number) => {
      if (last && !paused && !held.current && !document.hidden) spent += Math.min(60, t - last);
      last = t;
      const part = Math.min(1, spent / hold), way = ((now.i + part) / n) * 100;
      if (spider.current) spider.current.style.left = `${way}%`;
      if (done.current) done.current.style.width = `${way}%`;
      if (part >= 1) { if (now.i < n - 1) go(now.i + 1); return; }
      frame = requestAnimationFrame(tick);
    };
    whenClear().then(() => { if (!gone) frame = requestAnimationFrame(tick); });
    return () => { gone = true; cancelAnimationFrame(frame); };
  }, [now.i, paused, scenes, go]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as Element).closest?.("input, textarea")) return;
      if (e.key === "ArrowRight") go(now.i + 1);
      else if (e.key === "ArrowLeft") go(now.i - 1);
      else if (e.key === " " && !(e.target as Element).closest?.("button, a")) { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [now.i, go]);

  const press = (e: PointerEvent) => {
    const busy = (e.target as Element).closest("button, a, input, [data-play]");
    if (busy) { held.current = true; down.current = null; } else down.current = { x: e.clientX, y: e.clientY };
  };
  const lift = (e: PointerEvent) => {
    if (!down.current) return;
    const dx = e.clientX - down.current.x, dy = e.clientY - down.current.y;
    down.current = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) return go(now.i + (dx < 0 ? 1 : -1));
    if (Math.hypot(dx, dy) < 12) go(now.i + (e.clientX < window.innerWidth * 0.28 ? -1 : 1));
  };

  const scene = scenes[now.i], under = scenes[now.from];
  return createPortal(
    <div className="story" role="region" aria-roledescription="story" aria-label={name} style={{ color: scene.ink }} onPointerDown={press} onPointerUp={lift}>
      {under && <div key={`u${now.from}`} aria-hidden="true" className="scene" style={{ background: under.bg }} />}
      <section key={now.i} className={`scene scene-${scene.place ?? "side"} ${scene.big ? "scene-big" : ""} ${under ? (now.back ? "scene-back" : "scene-in") : ""}`} style={look(scene, font)} aria-label={`${now.i + 1} of ${scenes.length}`}>
        <Words scene={scene} first={now.i === 0} />
        {scene.art && <div className="scene-art">{scene.art}</div>}
      </section>

      <div className="story-bar">
        <div className="story-thread">
          <span ref={done} className="story-done" />
          {scenes.map((_, i) => <button key={i} type="button" style={{ left: `${(i / scenes.length) * 100}%`, width: `${100 / scenes.length}%` }} aria-label={`scene ${i + 1}`} aria-current={i === now.i} onClick={() => go(i)} />)}
          <span ref={spider} aria-hidden="true" className="story-spider"><img src="/spider-mark.webp" alt="" width={108} height={200} /></span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <Link to="/work" className="flex items-center gap-3 py-2 font-semibold">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 2L14 14M14 2L2 14" /></svg>
            <span className="sr-only">close </span>{name}
          </Link>
          <div className="flex items-center gap-5">
            <button type="button" className="whitespace-nowrap py-2 font-semibold underline decoration-2 underline-offset-4" onClick={onPage}>read as a page</button>
            <button type="button" className="p-2" aria-label={paused ? "play" : "pause"} onClick={() => setPaused((p) => !p)}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor">{paused ? <path d="M3 1.500L14 8L3 14.500Z" /> : <path d="M3 1.500H6.500V14.500H3ZM9.500 1.500H13V14.500H9.500Z" />}</svg>
            </button>
          </div>
        </div>
      </div>

      <div className="story-steps">
        {now.i > 0 && <button type="button" aria-label="back" onClick={() => go(now.i - 1)}><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M12.500 3.500L6 10L12.500 16.500" /></svg></button>}
        {now.i < scenes.length - 1 && <button type="button" aria-label="next" onClick={() => go(now.i + 1)}><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M7.500 3.500L14 10L7.500 16.500" /></svg></button>}
      </div>
    </div>,
    document.body,
  );
}

/** One scene in the page version. Its picture waits until you reach it. */
function PageScene({ scene, first, font }: { scene: Scene; first: boolean; font?: string }) {
  const box = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); seen.disconnect(); } }, { threshold: 0.3 });
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);
  return (
    <section ref={box} className={`scene scene-still scene-${scene.place ?? "side"} ${scene.big ? "scene-big" : ""}`} style={look(scene, font)}>
      <Words scene={scene} first={first} />
      {scene.art && <div className="scene-art">{near && scene.art}</div>}
    </section>
  );
}

export const StoryPage = ({ story }: { story: StoryData }) => (
  <div className="px-2 sm:px-4">{story.scenes.map((s, i) => <PageScene key={i} scene={s} first={i === 0} font={story.font} />)}</div>
);

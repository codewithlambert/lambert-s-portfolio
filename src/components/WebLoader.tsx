import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { setReady } from "@/lib/ready";

// The opening web is in index.html, so it shows before any of this code arrives.
const boot = typeof document === "undefined" ? null : document.getElementById("boot");
const web = boot?.innerHTML ?? "";

/** Opens the page once it has loaded and the web is finished, then spins a quick web between pages. */
export function WebLoader() {
  const path = useRouterState({ select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname });
  const [turn, setTurn] = useState(0);
  const last = useRef(path);

  useEffect(() => {
    if (!boot?.isConnected) return setReady();
    let gone = false;
    const timers: number[] = [];
    const after = (ms: number) => new Promise<void>((r) => { timers.push(window.setTimeout(r, ms)); });
    const loaded = new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })));
    // Wait for the web itself, however slowly this device draws it.
    const spun = Promise.allSettled(boot.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => after(260));
    Promise.all([spun, Promise.race([Promise.all([loaded, document.fonts.ready]), after(4000)])]).then(async () => {
      if (gone) return;
      boot.classList.add("boot-open");
      setReady();
      await after(650);
      boot.remove();
    });
    return () => { gone = true; timers.forEach(clearTimeout); };
  }, []);

  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    setTurn((t) => t + 1);
  }, [path]);

  return turn > 0 ? <div key={turn} aria-hidden="true" className="boot boot-page no-print" dangerouslySetInnerHTML={{ __html: web }} /> : null;
}

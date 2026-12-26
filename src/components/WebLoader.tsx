import { useEffect } from "react";
import { burst, setReady } from "@/lib/ready";

/** The opening web is written in index.html, so it shows before any of this code arrives. This lets the page in once the web is done. */
export function WebLoader() {
  useEffect(() => {
    const boot = document.getElementById("boot");
    if (!boot) return setReady();
    let gone = false;
    const timers: number[] = [];
    const after = (ms: number) => new Promise<void>((r) => { timers.push(window.setTimeout(r, ms)); });
    const loaded = new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })));
    // Wait for the web itself, however slowly this device draws it.
    const spun = Promise.allSettled(boot.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => after(120));
    Promise.all([spun, Promise.race([Promise.all([loaded, document.fonts.ready]), after(4000)])]).then(() => {
      if (gone) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const open = () => { boot.remove(); setReady(); };
      // The little web grows until it fills the screen, then tears open like it does between pages.
      if (burst.run && !still) burst.run(open); else open();
    });
    return () => { gone = true; timers.forEach(clearTimeout); };
  }, []);
  return null;
}

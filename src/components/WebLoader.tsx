import { useEffect } from "react";
import { setReady } from "@/lib/ready";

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
    Promise.all([spun, Promise.race([Promise.all([loaded, document.fonts.ready]), after(4000)])]).then(async () => {
      if (gone) return;
      boot.classList.add("boot-open");
      setReady();
      await after(900);
      boot.remove();
    });
    return () => { gone = true; timers.forEach(clearTimeout); };
  }, []);
  return null;
}

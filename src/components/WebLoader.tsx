import { useEffect } from "react";
import { burst, setReady } from "@/lib/ready";

/** index.html starts out black, before any code arrives. Once the page is ready a web grows over the black and tears open. */
export function WebLoader() {
  useEffect(() => {
    const boot = document.getElementById("boot");
    if (!boot) return setReady();
    let gone = false, limit = 0;
    const loaded = new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })));
    const enough = new Promise<void>((r) => { limit = window.setTimeout(r, 4000); });
    Promise.race([Promise.all([loaded, document.fonts.ready]), enough]).then(() => {
      if (gone) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const open = () => { boot.remove(); setReady(); };
      if (burst.run && !still) burst.run(open); else open();
    });
    return () => { gone = true; clearTimeout(limit); };
  }, []);
  return null;
}

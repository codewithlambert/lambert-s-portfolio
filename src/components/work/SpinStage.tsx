import { useEffect, useRef, useState } from "react";

const REELS = [
  ["party jollof", "fried rice", "pounded yam", "ofada rice", "amala", "eba"],
  ["dodo", "moi moi", "egusi", "coleslaw", "ayamase", "okro"],
  ["zobo", "chapman", "cold malt", "kunu", "water", "palm wine"],
];
const NAMES = ["main", "side", "drink"];

/** Cha chow's "can't decide" spinner, in small. */
export function SpinStage() {
  const [at, setAt] = useState([0, 0, 0]);
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const spin = () => {
    if (busy) return;
    const next = at.map((a, r) => a + 12 + Math.floor(Math.random() * REELS[r].length));
    setBusy(true);
    setAt(next);
    timers.current.push(window.setTimeout(() => {
      // Back to the same dishes near the start of the strip, without moving anything on screen.
      setBusy(false);
      setAt(next.map((n, r) => n % REELS[r].length));
    }, 2300));
  };

  return (
    <div className="absolute inset-0 text-white">
      <img src="/shot-chachow.webp" alt="cha chow home page with a dish of party jollof" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-left-top" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,#7d1408_18%,transparent_70%)]" />
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 lg:p-9">
        <p className="sr-only" aria-live="polite">{busy ? "choosing" : REELS.map((dishes, r) => `${NAMES[r]}: ${dishes[at[r] % dishes.length]}`).join(", ")}</p>
        <div className="flex flex-col gap-1" aria-hidden="true">
          {REELS.map((dishes, r) => (
            <div key={NAMES[r]} className="spin-window">
              <div className="spin-strip" style={{ transform: `translateY(${-at[r] * 1.15}em)`, transition: busy ? `transform ${1.4 + r * 0.4}s cubic-bezier(0.15, 0.8, 0.2, 1)` : "none" }}>
                {Array.from({ length: 24 }, (_, i) => <span key={i} data-text={dishes[i % dishes.length]} className="drawn" />)}
              </div>
            </div>
          ))}
        </div>
        <button type="button" onClick={spin} disabled={busy} className="btn btn-solid">{busy ? "choosing" : "I can't decide"}</button>
      </div>
    </div>
  );
}

import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import "@fontsource/reenie-beanie/latin-400.css";

/** A torn edge as a clip-path: small uneven steps around the box, `inset` px in from the sides. */
function torn(seed: number, inset: number) {
  const bite = (i: number) => {
    const v = Math.sin(i * 91.7 + seed * 47.3) * 43758.5453;
    const slow = Math.sin(i * 0.55 + seed) * 1.6;
    return (inset + (v - Math.floor(v)) * 3.4 + slow + 1.6).toFixed(1);
  };
  const N = 46;
  const steps = Array.from({ length: N }, (_, i) => +((i / N) * 100).toFixed(2));
  return `polygon(${[
    ...steps.map((p, i) => `${p}% ${bite(i)}px`),
    ...steps.map((p, i) => `calc(100% - ${bite(i + 100)}px) ${p}%`),
    ...steps.map((p, i) => `${100 - p}% calc(100% - ${bite(i + 200)}px)`),
    ...steps.map((p, i) => `${bite(i + 300)}px ${100 - p}%`),
  ].join(",")})`;
}
const PAPER = torn(1, 0), PHOTO = torn(2, 5);

const DESK = [["lynktern", "live"], ["ada atelier", "live"], ["cha chow", "live"]];

/** The picture torn out of a page, with a slip taped over it: his work, then an empty row for yours. */
export function OpenSlip({ children }: { children: ReactNode }) {
  return (
    <div className="slip-scene">
      <div className="slip-photo" style={{ clipPath: PAPER }}>
        <div style={{ clipPath: PHOTO }}>{children}</div>
      </div>
      <Link to="/contact" className="slip" aria-label="on my desk: lynktern, ada atelier and cha chow are live. your project: space is open. get in touch">
        <span aria-hidden="true" className="slip-tape left-[-1.6rem] top-[-0.35rem] -rotate-[38deg]" />
        <span aria-hidden="true" className="slip-tape right-[-1.6rem] top-[-0.35rem] rotate-[38deg]" />
        <span className="slip-row !border-0 text-[0.95rem] font-medium text-black/65"><span>on my desk</span><span>status</span></span>
        {DESK.map(([name, status]) => <span key={name} className="slip-row"><span>{name}</span><span>{status}</span></span>)}
        <span className="slip-row slip-yours">
          <span>yours</span>
          <span className="slip-hand">
            <svg viewBox="0 0 44 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M42 7C30 10 17 9 3 8M9 2.5C7 4.500 5 6.500 2.500 8C5 9.500 7.500 11.500 9.500 14" /></svg>
            space dey
          </span>
          <span>open</span>
        </span>
      </Link>
    </div>
  );
}

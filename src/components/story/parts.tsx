import { useState, type ReactNode } from "react";
import "@fontsource/reenie-beanie/latin-400.css";

const wait = (i: number, step = 0.6, first = 0.4) => ({ animationDelay: `${first + i * step}s` });

/** A chat. Lines starting with ">" are the person's own. */
export const Chat = ({ lines, step = 0.9 }: { lines: string[]; step?: number }) => (
  <div className="chat">{lines.map((l, i) => <p key={i} className={l.startsWith(">") ? "chat-me" : ""} style={wait(i, step)}>{l.replace(/^>/, "")}</p>)}</div>
);

/** Loose paper notes, scattered. */
export const Notes = ({ notes }: { notes: [string, string][] }) => (
  <div className="notes">{notes.map(([text, tone], i) => <p key={text} className="hand" style={{ ...wait(i, 0.35), background: tone, rotate: `${[-5, 4, 2, -3, 6, -2][i % 6]}deg` }}>{text}</p>)}</div>
);

/** One big line per row, arriving in order. */
export const Rows = ({ rows, step = 0.35 }: { rows: ReactNode[]; step?: number }) => (
  <ul className="rows">{rows.map((r, i) => <li key={i} style={wait(i, step)}>{r}</li>)}</ul>
);

/** A thing with a before and an after. */
export function Press({ children, go, back }: { children: (on: boolean) => ReactNode; go: string; back: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="flex h-full flex-col justify-center gap-6">
      <div aria-live="polite">{children(on)}</div>
      <button type="button" className="scene-go w-fit" onClick={() => setOn(!on)}>{on ? back : go}</button>
    </div>
  );
}

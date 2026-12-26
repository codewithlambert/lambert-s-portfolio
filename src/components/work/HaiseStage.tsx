import { useState } from "react";

// Four of haise's six moods. The lines are written for this page.
const MOODS = [
  { name: "playful", turn: 0, line: "you again? fine. what did you break this time?" },
  { name: "frustrated", turn: 185, line: "okay. tell me what broke. one thing at a time." },
  { name: "curious", turn: 105, line: "wait, go back. why that one?" },
  { name: "vulnerable", turn: 225, line: "no jokes now. I'm listening." },
];

export function HaiseStage() {
  const [mood, setMood] = useState(0);
  const now = MOODS[mood];
  return (
    <div className="absolute inset-0 text-white">
      <img src="/shot-haise.webp" alt="haise's glowing holographic avatar" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_18%] transition-[filter] duration-700" style={{ filter: `hue-rotate(${now.turn}deg)` }} />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.9),transparent_62%)]" />
      <div className="absolute inset-x-0 bottom-0 p-5 lg:p-9">
        <p aria-live="polite" className="max-w-[20ch] text-[1.7rem] font-bold leading-[1.05] tracking-[-0.04em] lg:text-[2.6rem]">{now.line}</p>
        <div role="group" aria-label="how you sound" className="mt-5 flex flex-wrap gap-2 [--ink:#fff] [--paper:#111]">
          {MOODS.map((m, i) => <button key={m.name} type="button" className="choice" aria-pressed={i === mood} onClick={() => setMood(i)}>{m.name}</button>)}
        </div>
      </div>
    </div>
  );
}

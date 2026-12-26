import { useState } from "react";

// Real outputs of Qwen3 1.7B from github.com/codewithlambert/naija-pidgin-lm (results/baseline and results/trained). Don't edit them.
const LINES = [
  { en: "People know him very well because he uses Yoruba language and proverbs to sing well.", before: `Ndey e ${"kwe ".repeat(34)}`, after: "Pipo sabi am well well because im dey use Yoruba language and proverbs to sing well.", note: "before training it started like this and never stopped." },
  { en: "9ice's father got five wives and 9 children", before: "9ice's father got five wives and 9 children.", after: "9ice papa get five wives and 9 children", note: "before training it just gave the english back." },
  { en: "Rimi works with big companies like UAC, NTC an G.B.", before: "Rimi works with big companies like UAC, NTC an G.B.", after: "Rimi dey work wit big companies like UAC, NTC and G.B", note: "same again: english in, english out." },
];

export function PidginStage() {
  const [line, setLine] = useState(0);
  const [trained, setTrained] = useState(false);
  const now = LINES[line];
  return (
    <div className="flex h-full flex-col gap-6 p-5 text-white lg:p-9">
      <p className="text-lg leading-snug text-white/70 lg:text-xl">"{now.en}"</p>
      <p aria-live="polite" className="max-h-[11.5rem] overflow-hidden text-[1.7rem] font-bold leading-[1.08] tracking-[-0.04em] lg:max-h-none lg:text-[clamp(1.9rem,3vw,3.1rem)]">{trained || line ? (trained ? now.after : now.before) : <><span className="sr-only">Ndey e kwe kwe kwe, and it keeps repeating kwe.</span><span aria-hidden="true" data-text={now.before} className="drawn" /></>}</p>
      <div className="mt-auto">
        <p className="mb-4 text-white/70">{trained ? "after under an hour of training on a free gpu." : now.note}</p>
        <div className="flex flex-wrap gap-2 [--ink:#fff] [--paper:#101010]">
          <button type="button" className="choice" aria-pressed={!trained} onClick={() => setTrained(false)}>before</button>
          <button type="button" className="choice" aria-pressed={trained} onClick={() => setTrained(true)}>after training</button>
          <button type="button" className="px-3 py-2 font-semibold underline decoration-2 underline-offset-4" onClick={() => { setLine((line + 1) % LINES.length); setTrained(false); }}>next sentence</button>
        </div>
      </div>
    </div>
  );
}

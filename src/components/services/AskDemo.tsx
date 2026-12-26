import { useLayoutEffect, useRef, useState } from "react";

const PAPER = [
  "8 inch cake feeds 12. ₦25,000.",
  "10 inch cake feeds 20. ₦38,000.",
  "half the money books your date.",
  "cancel 3 days before and the deposit comes back. after that, it doesn't.",
  "we deliver inside port harcourt, monday to saturday.",
  "a birthday message on the cake is free, up to 25 letters.",
];
const ASKS: { q: string; a: string; line: number | null }[] = [
  { q: "cake for 20 people, how much?", a: "₦38,000. that's the 10 inch.", line: 1 },
  { q: "can you bring it on sunday?", a: "no. delivery is monday to saturday.", line: 4 },
  { q: "I cancelled yesterday, where's my deposit?", a: "it comes back if you cancelled 3 days before the date.", line: 3 },
  { q: "do you do sugar-free?", a: "the price list doesn't say, so I won't guess. let me get someone from the shop.", line: null },
];

/** Ask a sample shop's price list. A thread runs from the answer to the line it came from. */
export function AskDemo() {
  const [ask, setAsk] = useState(0);
  const [thread, setThread] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const lines = useRef<(HTMLLIElement | null)[]>([]);
  const { a, line } = ASKS[ask];

  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      const row = line === null ? null : lines.current[line];
      if (!row) return setThread("");
      const o = el.getBoundingClientRect(), f = answer.current!.getBoundingClientRect(), t = row.getBoundingClientRect();
      const beside = t.left > f.right - 4;
      const x1 = beside ? f.right - o.left : f.right - o.left - 28, y1 = beside ? f.top - o.top + f.height / 2 : f.bottom - o.top;
      const x2 = beside ? t.left - o.left : t.right - o.left - 12, y2 = t.top - o.top + (beside ? t.height / 2 : 6);
      setThread(`M${x1} ${y1}Q${(x1 + x2) / 2 + (beside ? 0 : 14)} ${Math.max(y1, y2) + (beside ? 34 : -20)} ${x2} ${y2}`);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [line, ask]);

  return (
    <div>
      <div role="group" aria-label="questions to ask" className="flex flex-wrap gap-2">
        {ASKS.map((x, i) => (
          <button key={x.q} type="button" className="choice" aria-pressed={i === ask} onClick={() => setAsk(i)}>{x.q}</button>
        ))}
      </div>
      <div ref={box} className="relative mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-20">
        <div ref={answer} aria-live="polite" className="self-center rounded-3xl bg-[var(--ink)] p-6 text-white lg:p-8">
          <p className="text-2xl font-semibold leading-tight tracking-[-0.03em] lg:text-[2rem]">{a}</p>
          <p className="mt-4 text-white/70">{line === null ? "nothing in the document, so no thread." : `from line ${line + 1} of the price list.`}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 text-black lg:p-7">
          <p className="font-bold">sample cake shop, price list</p>
          <ol className="mt-3 text-[1.05rem] leading-snug">
            {PAPER.map((text, i) => (
              <li key={text} ref={(el) => { lines.current[i] = el; }} className={`-mx-2 flex gap-3 rounded-lg px-2 py-2 transition-colors duration-300 ${i === line ? "bg-[var(--paper)] font-semibold" : ""}`}>
                <span className="w-4 shrink-0 tabular-nums opacity-60">{i + 1}</span>{text}
              </li>
            ))}
          </ol>
        </div>
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          {thread && <path key={`${ask}`} d={thread} pathLength={1} className="thread-draw" />}
        </svg>
      </div>
      <p className="mt-5 text-sm opacity-75">made-up shop, answers written in advance. a real one reads your documents.</p>
    </div>
  );
}

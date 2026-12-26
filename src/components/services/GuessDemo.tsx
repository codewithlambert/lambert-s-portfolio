import { useState } from "react";

const BEFORE = 65.8, COPY = 71.4, AFTER = 83.4;

/** Guess where the Pidgin model landed after training. The numbers are the published ones. */
export function GuessDemo() {
  const [guess, setGuess] = useState(50);
  const [shown, setShown] = useState(false);
  const off = Math.abs(guess - AFTER);
  const said = off < 2 ? "you're good at this." : guess < AFTER ? "better than you expected." : "you had more faith in it than I did.";

  const mark = (at: number, label: string, tone: string) => (
    <div className="absolute bottom-0 top-0" style={{ left: `${at}%` }}>
      <span className={`absolute inset-y-0 w-0.5 ${tone}`} />
      <span className="sr-only">{label}</span>
    </div>
  );

  return (
    <div className="text-white">
      <p className="max-w-[32ch] text-2xl font-semibold leading-tight tracking-[-0.03em] lg:text-[2rem]">
        a small ai scored {BEFORE} at writing pidgin. under an hour of training later, where did it land?
      </p>
      <p className="mt-6 text-[clamp(5rem,13vw,12rem)] font-bold leading-[0.85] tracking-[-0.06em] tabular-nums" aria-live="polite">
        {shown ? AFTER : guess}
      </p>
      <div className="mt-6">
        <div className="relative h-14 overflow-hidden rounded-2xl bg-white/10 lg:h-20" aria-hidden="true">
          <div className="absolute inset-y-0 left-0 rounded-2xl bg-white transition-[width] duration-700 ease-out" style={{ width: `${shown ? AFTER : BEFORE}%` }} />
          {mark(COPY, `copying the english: ${COPY}`, "bg-[#ff5a4f]")}
          {shown && mark(guess, `your guess: ${guess}`, "bg-[#7c7c7c]")}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-7 gap-y-1 text-white/75">
          <span><b className="text-white">{shown ? AFTER : BEFORE}</b> {shown ? "after training" : "before training"}</span>
          <span><b className="text-[#ff8b83]">{COPY}</b> just copying the english</span>
          {shown && <span><b className="text-white">{guess}</b> your guess</span>}
        </div>
      </div>
      {shown ? (
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
          <p className="text-xl font-semibold">{said}</p>
          <button type="button" className="choice" onClick={() => setShown(false)}>guess again</button>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
          <input type="range" min={0} max={100} value={guess} onChange={(e) => setGuess(Number(e.target.value))} aria-label="your guess, out of 100" className="guess" />
          <button type="button" className="btn btn-solid shrink-0 self-start" onClick={() => setShown(true)}>show me</button>
        </div>
      )}
    </div>
  );
}

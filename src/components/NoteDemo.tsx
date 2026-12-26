import { useState } from "react";

/** The same handwritten note read two ways: by an AI that fills gaps, and by one that admits them. */
export function NoteDemo() {
  const [honest, setHonest] = useState(false);
  return (
    <div>
      <div role="group" aria-label="who reads the note" className="flex flex-wrap gap-2">
        <button type="button" className="choice" aria-pressed={!honest} onClick={() => setHonest(false)}>an ai that guesses</button>
        <button type="button" className="choice" aria-pressed={honest} onClick={() => setHonest(true)}>mine</button>
      </div>
      <p className="mt-7 max-w-[20ch] text-[clamp(1.9rem,3.6vw,3.5rem)] font-bold leading-[1.16] tracking-[-0.045em]" aria-live="polite">
        tuesday. changed the{" "}
        {honest
          ? <mark className="rounded-lg bg-[var(--ink)] px-2 text-[var(--paper)]">[illegible]</mark>
          : <mark className="bg-transparent text-inherit underline decoration-wavy decoration-2 underline-offset-8">generator</mark>}{" "}
        on the second floor.
      </p>
      <p className="mt-6 max-w-[44ch] text-lg leading-relaxed">
        {honest
          ? "it couldn't read the word, so it says so. you know what you wrote, and you fix one word."
          : "it couldn't read the word, so it made one up. now your logbook says you did something you didn't."}
      </p>
    </div>
  );
}

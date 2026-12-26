import { useRef, useState, type PointerEvent } from "react";

const FACES = {
  black: "Lambert's card, black side: a silver spider hanging beside its web. Your friendly neighbourhood engineer.",
  white: "Lambert's card, white side: Dorborobari Samuel Lambert. AI and Full-Stack Engineer. Founder and CEO, Lynktern. AI, web apps, websites and launch films. +234 916 478 6698, igweajurijosph@gmail.com.",
};

/** The printed business card, hanging on silk. Tap to turn it over; with a mouse it leans towards the pointer. */
export function BusinessCard() {
  const [turned, setTurned] = useState(false);
  const card = useRef<HTMLButtonElement>(null);

  const lean = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || !card.current) return;
    const box = e.currentTarget.getBoundingClientRect();
    card.current.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * 12}deg`);
    card.current.style.setProperty("--rx", `${(0.5 - (e.clientY - box.top) / box.height) * 9}deg`);
  };
  const rest = () => {
    card.current?.style.removeProperty("--ry");
    card.current?.style.removeProperty("--rx");
  };

  return (
    <div>
      <div className="bcard-hang" data-turned={turned}>
        <button ref={card} type="button" className="bcard" aria-pressed={turned} aria-label={`${turned ? FACES.white : FACES.black} Turn it over.`} onClick={() => setTurned((t) => !t)} onPointerMove={lean} onPointerLeave={rest}>
          <span className="bcard-body">
            <img src="/card-black.webp" alt="" width={1500} height={973} loading="lazy" decoding="async" draggable={false} />
            <img src="/card-white.webp" alt="" width={1500} height={973} loading="lazy" decoding="async" draggable={false} />
          </span>
        </button>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a href="/lambert.vcf" download="lambert.vcf" className="btn btn-solid">save my contact</a>
        <button type="button" className="deck-link min-h-11 text-lg" onClick={() => setTurned((t) => !t)}>turn it over</button>
      </div>
    </div>
  );
}

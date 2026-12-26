import { useEffect, useRef, useState, type PointerEvent } from "react";

const FACES = {
  black: "Lambert's card, black side: a silver spider hanging beside its web. Your friendly neighbourhood engineer.",
  white: "Lambert's card, white side: Dorborobari Samuel Lambert. AI and Full-Stack Engineer. Founder and CEO, Lynktern. AI, web apps, websites and launch films. +234 916 478 6698, igweajurijosph@gmail.com.",
};

/** iPhones open the contact itself when the file isn't marked as a download. Android always downloads it first. */
function usePhone() {
  const [phone, setPhone] = useState<"iphone" | "android" | "none">("none");
  useEffect(() => {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) setPhone("iphone");
    else if (/Android/.test(ua)) setPhone("android");
  }, []);
  return phone;
}

/** The printed business card, hanging on silk. Tap to turn it over; with a mouse it leans towards the pointer. */
export function BusinessCard() {
  const [turned, setTurned] = useState(false);
  const [saved, setSaved] = useState(false);
  const phone = usePhone();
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
      <p role="status" className="mt-6 min-h-7 text-lg text-muted-foreground">{saved && phone === "android" && "now open the download, and your phone will offer to save me."}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a href="/lambert.vcf" download={phone === "iphone" ? undefined : "lambert.vcf"} className="btn btn-solid" onClick={() => setSaved(true)}>save my contact</a>
        <a href="tel:+2349164786698" className="btn btn-line">call me</a>
        <button type="button" className="deck-link min-h-11 text-lg" onClick={() => setTurned((t) => !t)}>turn it over</button>
      </div>
    </div>
  );
}

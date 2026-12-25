import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import type { MotionPiece } from "@/lib/motion";

/** Video card: muted preview plays on hover (always on touch), click opens a full player with sound. */
export function MotionCard({ piece, large = false }: { piece: MotionPiece; large?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);

  const play = () => ref.current?.play().catch(() => {});
  const stop = () => {
    if (!ref.current) return;
    ref.current.pause();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={play}
        onMouseLeave={stop}
        onFocus={play}
        onBlur={stop}
        aria-label={`play ${piece.title}`}
        className="group block w-full text-left"
      >
        <div className={`relative overflow-hidden rounded-[1.25rem] bg-black ${large ? "aspect-[16/9] lg:aspect-[21/9]" : "aspect-[16/9]"}`}>
          <video
            ref={ref}
            src={piece.video}
            poster={piece.poster}
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
          <span className="absolute bottom-4 left-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:scale-110 sm:h-14 sm:w-14">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-6">
          <h3 className={`font-semibold tracking-tight ${large ? "text-2xl lg:text-3xl" : "text-xl lg:text-2xl"}`}>{piece.title}</h3>
          <p className="shrink-0 text-muted-foreground">{piece.client}, {piece.duration}</p>
        </div>
      </button>
      {open && <MotionPlayer piece={piece} onClose={() => setOpen(false)} />}
    </>
  );
}

function MotionPlayer({ piece, onClose }: { piece: MotionPiece; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={piece.title}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4 backdrop-blur-xl animate-fade-in sm:p-10"
    >
      <button
        onClick={onClose}
        aria-label="close"
        className="absolute right-5 top-5 rounded-full border border-white/15 p-2 text-white/80 hover:text-white"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <video
          src={piece.video}
          poster={piece.poster}
          controls
          autoPlay
          playsInline
          className="aspect-video w-full rounded-xl border border-white/10 bg-black"
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
          <div>
            <h3 className="text-xl font-semibold text-white sm:text-2xl">{piece.title}</h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/60">{piece.desc}</p>
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/50 sm:text-right">
            {piece.client} · {piece.format}
          </p>
        </div>
      </div>
    </div>
  );
}

import {
  forwardRef, useCallback, useEffect, useImperativeHandle, useRef,
  type FormEvent, type InputHTMLAttributes, type PointerEvent, type RefObject,
} from "react";

export type SilkHandle = { pluck: (at: number, force?: number) => void };

/** One straight thread. `pluck(0.5, 1)` pulls it at the middle; it rings, then goes still. */
export const Silk = forwardRef<SilkHandle, { className?: string }>(function Silk({ className = "" }, ref) {
  const path = useRef<SVGPathElement>(null);
  const state = useRef({ x: 500, y: 0, v: 0, frame: 0 });

  const pluck = useCallback((at: number, force = 0.5) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const s = state.current;
    s.x = Math.max(40, Math.min(960, at * 1000));
    s.v += (s.v >= 0 ? 1 : -1) * force * 13;
    if (s.frame) return;
    const tick = () => {
      s.v = (s.v - s.y * 0.42) * 0.93;
      s.y += s.v;
      const done = Math.abs(s.v) < 0.04 && Math.abs(s.y) < 0.04;
      if (done) s.y = s.v = 0;
      s.frame = done ? 0 : requestAnimationFrame(tick);
      path.current?.setAttribute("d", `M0 20Q${s.x.toFixed(1)} ${(20 + s.y).toFixed(2)} 1000 20`);
    };
    s.frame = requestAnimationFrame(tick);
  }, []);
  useImperativeHandle(ref, () => ({ pluck }), [pluck]);
  useEffect(() => {
    const s = state.current;
    return () => { cancelAnimationFrame(s.frame); s.frame = 0; };
  }, []);

  return (
    <svg aria-hidden="true" viewBox="0 0 1000 40" preserveAspectRatio="none" className={`silk ${className}`}>
      <path ref={path} d="M0 20Q500 20 1000 20" />
    </svg>
  );
});

/** Rings a thread where the pointer crosses the row that holds it. */
export const strum = (silk: RefObject<SilkHandle>) => (e: PointerEvent<HTMLElement>) => {
  const box = e.currentTarget.getBoundingClientRect();
  silk.current?.pluck((e.clientX - box.left) / box.width, 0.6);
};

type FieldProps = { label: string; long?: boolean; inline?: boolean } & InputHTMLAttributes<HTMLInputElement>;

/** A form field written on a thread: every key shakes it under the letter you just typed. */
export function SilkField({ label, long, inline, ...rest }: FieldProps) {
  const silk = useRef<SilkHandle>(null);
  const onInput = (e: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const line = el.value.slice(el.value.lastIndexOf("\n") + 1);
    const letter = parseFloat(getComputedStyle(el).fontSize) * 0.48;
    silk.current?.pluck(((line.length * letter) % el.clientWidth) / el.clientWidth, 0.45);
    if (el instanceof HTMLTextAreaElement && !CSS.supports("field-sizing", "content")) {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }
  };
  return (
    <label className={`silk-field ${inline ? "silk-inline" : ""}`}>
      <span>{label}</span>
      {long ? (
        <textarea name={rest.name} rows={1} required placeholder={rest.placeholder} onInput={onInput} />
      ) : (
        <input required {...rest} onInput={onInput} />
      )}
      <Silk ref={silk} />
    </label>
  );
}

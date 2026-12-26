import { useEffect, useState } from "react";

const clock = (now: Date, timeZone?: string) =>
  now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone }).replace(/\s/g, " ").toLowerCase();

/** What to say at each hour in Port Harcourt. */
function mood(hour: number) {
  if (hour < 5) return "the spider is awake. I'll answer when I wake up.";
  if (hour < 9) return "you're early. yours will be the first message I read.";
  if (hour < 17) return "good time to write me.";
  if (hour < 22) return "still on. write me.";
  return "it's late, but send it. I'll see it in the morning.";
}

/** The real time where Lambert is, and where the visitor is if that's somewhere else. */
export function LagosClock({ className = "" }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer = 0;
    // Wakes up just as each minute turns, so the clock is never behind.
    const tick = () => {
      setNow(new Date());
      timer = window.setTimeout(tick, 60_050 - (Date.now() % 60_000));
    };
    const back = () => { if (!document.hidden) { clearTimeout(timer); tick(); } };
    tick();
    document.addEventListener("visibilitychange", back);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", back); };
  }, []);

  if (!now) return <p className={className}>&nbsp;</p>;
  const here = clock(now, "Africa/Lagos"), there = clock(now);
  const hour = (now.getUTCHours() + 1) % 24;
  return (
    <p className={className}>
      <span className="flex items-baseline gap-3"><span aria-hidden="true" className="open-dot" /><span>it's <time className="font-bold tabular-nums text-foreground">{here}</time> in port harcourt{here === there ? ", same as yours" : <>, <span className="tabular-nums">{there}</span> where you are</>}. {mood(hour)}</span></span>
    </p>
  );
}

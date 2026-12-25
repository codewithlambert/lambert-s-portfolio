import { useEffect, useState } from "react";

const USER = "codewithlambert";
// Public contribution counts, read from the GitHub profile page. No key needed.
const API = `https://github-contributions-api.jogruber.de/v4/${USER}?y=last`;

type Day = { date: string; count: number; level: number };

const SHADE = ["bg-white/[0.06]", "bg-white/25", "bg-white/45", "bg-white/70", "bg-white"];

/** The last year of GitHub activity. Shows nothing until the data arrives, or if it can't be read. */
export function GithubGraph() {
  const [days, setDays] = useState<Day[]>([]);

  useEffect(() => {
    const stop = new AbortController();
    fetch(API, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => setDays(Array.isArray(d?.contributions) ? d.contributions : []))
      .catch(() => {});
    return () => stop.abort();
  }, []);

  if (days.length === 0) return null;

  const total = days.reduce((sum, d) => sum + d.count, 0).toLocaleString("en");
  // Each column is a week starting on Sunday, so the first one may need blanks before it.
  const blanks = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();

  return (
    <section className="mb-16">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-eyebrow">github, last 12 months</p>
        <a
          href={`https://github.com/${USER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {total} contributions
        </a>
      </div>
      {/* Right-to-left scroller, so a phone opens on the latest weeks. */}
      <div className="overflow-x-auto pb-2" dir="rtl">
        <div
          dir="ltr"
          role="img"
          aria-label={`${total} github contributions in the last 12 months`}
          className="grid w-full min-w-[680px] grid-flow-col grid-rows-7 gap-[3px]"
        >
          {Array.from({ length: blanks }, (_, i) => (
            <span key={`blank-${i}`} />
          ))}
          {days.map((d) => (
            <span
              key={d.date}
              title={`${d.count} on ${d.date}`}
              className={`aspect-square rounded-[2px] ${SHADE[d.level] ?? SHADE[0]}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

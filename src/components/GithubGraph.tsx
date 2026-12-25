import { useEffect, useState } from "react";

const USER = "codewithlambert";
// Public contribution counts, read from the GitHub profile page. No key needed.
const API = `https://github-contributions-api.jogruber.de/v4/${USER}?y=last`;

type Day = { date: string; count: number };

const STEPS = [
  { min: 0, label: "none", shade: "bg-white/[0.07]" },
  { min: 1, label: "1 to 5", shade: "bg-white/30" },
  { min: 6, label: "6 to 15", shade: "bg-white/50" },
  { min: 16, label: "16 to 30", shade: "bg-white/75" },
  { min: 31, label: "31 or more", shade: "bg-white" },
];
const shade = (count: number) => [...STEPS].reverse().find((s) => count >= s.min)!.shade;

const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const show = (date: string, options: Intl.DateTimeFormatOptions) =>
  utc(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" }).toLowerCase();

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
  const active = days.filter((d) => d.count > 0).length;
  const best = days.reduce((a, b) => (b.count > a.count ? b : a));

  // Each column is a week starting on Sunday; column 1 holds the weekday names.
  const offset = utc(days[0].date).getUTCDay();
  const weeks = Math.ceil((offset + days.length) / 7);
  const place = (i: number) => ({ gridColumn: Math.floor((offset + i) / 7) + 2, gridRow: ((offset + i) % 7) + 2 });

  // A month is named above the week holding its 1st, if there is room before the edge.
  const months = days
    .map((d, i) => ({ date: d.date, column: place(i).gridColumn }))
    .filter((m) => m.date.endsWith("-01") && m.column <= weeks);

  return (
    <section className="mb-16">
      <p className="text-eyebrow mb-6">github, last 12 months</p>

      <div className="mb-8 flex flex-wrap gap-x-12 gap-y-5">
        {[
          [total, "contributions"],
          [active, "active days"],
          [best.count, `best day, ${show(best.date, { day: "numeric", month: "short" })}`],
        ].map(([value, label]) => (
          <div key={label}>
            <p className="text-3xl font-bold sm:text-4xl">{value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Right-to-left scroller, so a phone opens on the latest weeks. */}
      <div className="overflow-x-auto pb-2" dir="rtl">
        <div
          dir="ltr"
          role="img"
          aria-label={`${total} github contributions on ${active} days in the last 12 months`}
          className="grid w-full min-w-[820px] gap-[3px] text-xs text-muted-foreground"
          style={{ gridTemplateColumns: `2rem repeat(${weeks}, minmax(0, 1fr))` }}
        >
          {months.map((m) => (
            <span key={m.date} className="mb-1.5 whitespace-nowrap" style={{ gridColumn: `${m.column} / span 3`, gridRow: 1 }}>
              {show(m.date, { month: "short" })}
            </span>
          ))}
          {["mon", "wed", "fri"].map((name, i) => (
            <span key={name} className="self-center leading-none" style={{ gridColumn: 1, gridRow: i * 2 + 3 }}>
              {name}
            </span>
          ))}
          {days.map((d, i) => (
            <span
              key={d.date}
              title={`${d.count} on ${show(d.date, { day: "numeric", month: "short", year: "numeric" })}`}
              className={`aspect-square rounded-[3px] hover:outline hover:outline-1 hover:outline-foreground ${shade(d.count)}`}
              style={place(i)}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
          <span className="mr-1">a day:</span>
          {STEPS.map((s) => (
            <span key={s.label} className="mr-2 inline-flex items-center gap-2 whitespace-nowrap">
              <span className={`h-3 w-3 rounded-[3px] ${s.shade}`} />
              {s.label}
            </span>
          ))}
        </div>
        <a
          href={`https://github.com/${USER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-foreground/90 underline underline-offset-4 hover:text-foreground"
        >
          see my github
        </a>
      </div>
    </section>
  );
}

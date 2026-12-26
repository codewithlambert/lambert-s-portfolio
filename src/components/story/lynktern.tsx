import { useEffect, useState } from "react";
import "@fontsource/reenie-beanie/latin-400.css";
import type { StoryData } from "./Story";

const DAYS = [["monday", "fixed computer"], ["tuesday", "fixed computer"], ["wednesday", "fixed computer (again)"], ["thursday", "???"], ["friday", "went to market for oga"]];

function Logbook() {
  return (
    <div className="lb">
      <p className="lb-head">siwes logbook, week 9</p>
      {DAYS.map(([day, work], i) => (
        <p key={day} className="lb-row"><span>{day}</span><span className="lb-ink" style={{ animationDelay: `${0.5 + i * 0.55}s` }}>{work}</span></p>
      ))}
    </div>
  );
}

function Rewrite() {
  const [done, setDone] = useState(false);
  return (
    <div className="flex h-full flex-col justify-center gap-6">
      <div className="max-w-[36rem] rounded-[1.75rem] bg-white p-6 text-black lg:p-9" aria-live="polite">
        <p className="text-black/60">{done ? "what goes in the logbook" : "what the student typed"}</p>
        <p className={done ? "mt-3 text-2xl font-semibold leading-[1.18] tracking-[-0.03em] lg:text-[2.1rem]" : "mt-1 hand text-[3.1rem] leading-[0.95] lg:text-[4.2rem]"}>
          {done ? "I repaired three desktop computers. A fourth did not power on, so I left it for further checks." : "fixed 3 pcs. 1 no gree on, left am"}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="rounded-full bg-[var(--ink)] px-7 py-4 text-lg font-semibold text-[var(--paper)]" onClick={() => setDone(!done)}>{done ? "back to the rough note" : "write it properly"}</button>
        <p>nothing gets added that wasn't in the note. this one is an example.</p>
      </div>
    </div>
  );
}

function Cited() {
  return (
    <div className="cite">
      <div className="cite-ask"><p>what's a primary key again?</p></div>
      <div className="cite-say"><p>the column that makes each row unique. it's on page 12 of your note.</p></div>
      <span aria-hidden="true" className="cite-line" />
      <div className="cite-page">
        <p className="font-bold">CSC 305, page 12</p>
        <p>a table is a set of rows.</p>
        <p className="cite-hit">primary key: the column that makes each row unique.</p>
        <p>no two rows can share one.</p>
      </div>
    </div>
  );
}

const LOAD = ["timetable", "courses", "your notes", "past papers", "mock tests", "gpa", "internship", "the report", "final-year project"];
function Pack() {
  return (
    <div className="pack">
      {LOAD.map((word, i) => <span key={word} style={{ left: `${[2, 52, 22, 64, 6, 40, 58, 14, 34][i]}%`, animationDelay: `${0.4 + i * 0.42}s` }}>{word}</span>)}
      <img src="/lynktern-logo.svg" alt="lynktern's backpack" width={480} height={480} />
    </div>
  );
}

function Count({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let frame = 0, start = 0;
    const tick = (t: number) => {
      start ||= t;
      const k = Math.min(1, (t - start) / 1900);
      setN(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <p className="huge"><span className="sr-only">{to}</span><span aria-hidden="true">{n}</span></p>;
}

export const lynktern: StoryData = {
  name: "lynktern",
  scenes: [
    { bg: "#0b4633", ink: "#e9fff5", title: "lynktern", big: true, text: "it started with a logbook nobody wanted to write.", art: <img src="/lynktern-logo.svg" alt="lynktern logo, a smiling green backpack" width={480} height={480} className="pop-in m-auto h-auto w-[min(88%,58vh)]" /> },
    { bg: "#f2c14e", ink: "#1f1500", title: "week 9. every page says the same thing.", text: "siwes happened to everyone around me. logbooks written by hand, reports nobody was taught to write, and most of it done the night before.", art: <Logbook /> },
    { bg: "#12c98f", ink: "#00231a", title: "so I let students write the way they talk.", text: "type what happened, however it comes out. it writes the entry your school wants.", art: <Rewrite />, hold: 13000 },
    { bg: "#0a1f18", ink: "#d8fbec", title: "then it had to stop guessing.", text: "a tutor that makes things up is worse than no tutor. this one answers from your own notes and points at the page.", art: <Cited />, hold: 10000 },
    { bg: "#f2c14e", ink: "#1f1500", title: "the logbook was one pocket.", text: "a student carries a lot more than siwes. so lynktern grew until the whole degree fit inside.", art: <Pack />, hold: 9500 },
    { bg: "#12c98f", ink: "#00231a", title: "students signed up.", text: "I started it alone. jessica joined later and did so much she became my co-founder. I still write the code, so when it breaks the night before an exam, my phone is the one that rings.", art: <Count to={445} />, place: "top" },
    { bg: "#0b4633", ink: "#e9fff5", title: "your whole degree. one bag.", text: "next.js, supabase, and an ai tutor that shows you the page.", art: <img src="/lynktern-logo.svg" alt="" width={480} height={480} className="m-auto h-auto w-[min(70%,46vh)]" /> },
  ],
};

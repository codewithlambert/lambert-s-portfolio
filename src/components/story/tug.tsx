import { TugStage } from "@/components/work/TugStage";
import type { StoryData } from "./Story";

const Line = ({ slack, label }: { slack: number; label: string }) => (
  <div className="tight">
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d={`M0 4Q50 ${4 + slack * 2} 100 4`} /></svg>
    <p>{label}</p>
  </div>
);

export const tug: StoryData = {
  name: "tug",
  scenes: [
    { bg: "#0a0a0a", ink: "#ffffff", title: "I was bored, so I built my sites a web.", text: "it's called tug.", art: <div className="hung" aria-hidden="true"><img src="/spider-mark.webp" alt="" width={108} height={200} /></div> },
    { bg: "#e6ff3f", ink: "#141a00", title: "a website never tells you it's down.", text: "the customer sees it first. then the owner. the person who built it hears last.", art: <ol className="stops stops-ink">{["the customer", "the owner", "me"].map((s, i) => <li key={s} style={{ animationDelay: `${0.5 + i * 1.1}s` }}>{s}</li>)}</ol> },
    { bg: "#0a0a0a", ink: "#ffffff", title: "a spider doesn't go round checking.", text: "it sits in the middle and feels. so I tied every live site to one. this is real, and it checks while you watch. tap a site to cut it.", art: <TugStage />, hold: 24000 },
    { bg: "#e6ff3f", ink: "#141a00", title: "slow is a warning too.", text: "a quick site pulls its thread tight. a slow one hangs. I can see it from across the room.", art: <div className="flex h-full flex-col justify-center gap-10"><Line slack={1} label="quick" /><Line slack={17} label="slow" /></div> },
    { bg: "#0a0a0a", ink: "#ffffff", title: "it isn't finished.", text: "one serverless function, react, and a spider. today it checks when somebody opens it. next, it should shake my phone.", art: <div className="hung" aria-hidden="true"><img src="/spider-mark.webp" alt="" width={108} height={200} /></div> },
  ],
};

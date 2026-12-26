import { useState } from "react";
import { SpinStage } from "@/components/work/SpinStage";
import { Chat } from "./parts";
import type { StoryData } from "./Story";

const Dish = ({ className = "" }: { className?: string }) => <img src="/story/dish.webp" alt="party jollof with two sticks of peppered chicken" width={620} height={620} className={`dish ${className}`} />;

const STEPS = [
  ["you", "ordered", "being cooked", "on the way", "at your gate"],
  ["kitchen", "new order", "cooking", "handed over", "done"],
  ["rider", "waiting", "waiting", "riding", "delivered"],
];
function Slip() {
  const [step, setStep] = useState(1);
  return (
    <div className="flex h-full flex-col justify-center gap-6">
      <div className="slip" aria-live="polite">{STEPS.map((s) => <div key={s[0]}><span>{s[0]}</span><b key={s[step]}>{s[step]}</b></div>)}</div>
      <button type="button" className="scene-go w-fit" onClick={() => setStep(step === 4 ? 1 : step + 1)}>{step === 4 ? "order again" : ["", "kitchen, start cooking", "rider, pick it up", "deliver it"][step]}</button>
    </div>
  );
}

// A small town in blocks: column, row, height. The rider's road runs between them.
const BLOCKS = [[0, 0, 34], [1, 0, 52], [3, 0, 28], [4, 0, 44], [0, 1, 26], [1, 1, 38], [3, 1, 60], [4, 1, 30], [0, 3, 46], [1, 3, 30], [3, 3, 36], [4, 3, 22], [0, 4, 24], [1, 4, 40], [3, 4, 26], [4, 4, 34]];
const iso = (c: number, r: number) => [200 + (c - r) * 38, 96 + (c + r) * 22];
const ROAD = [iso(2.4, -0.6), iso(2.4, 2.4), iso(5.6, 2.4)].map((p) => p.join(" "));
function Town() {
  return (
    <svg viewBox="0 0 400 340" role="img" aria-label="drawing of a small town with a rider moving along the road" className="m-auto max-h-full w-full">
      <path d={`M${ROAD.join("L")}`} fill="none" stroke="#ffcf8f" strokeWidth="13" strokeLinejoin="round" />
      <path d={`M${iso(2.4, 2.4).join(" ")}L${iso(-0.6, 2.4).join(" ")}M${iso(2.4, 2.4).join(" ")}L${iso(2.4, 5.6).join(" ")}`} fill="none" stroke="#a83a25" strokeWidth="13" />
      {[...BLOCKS].sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(([c, r, h], i) => {
        const [x, y] = iso(c, r);
        return (
          <g key={i} className="rise" style={{ animationDelay: `${0.2 + i * 0.05}s` }}>
            <path d={`M${x - 30} ${y - h + 17}L${x} ${y - h + 34}V${y + 34}L${x - 30} ${y + 17}Z`} fill="#8f2412" />
            <path d={`M${x + 30} ${y - h + 17}L${x} ${y - h + 34}V${y + 34}L${x + 30} ${y + 17}Z`} fill="#6d1408" />
            <path d={`M${x} ${y - h}L${x + 30} ${y - h + 17}L${x} ${y - h + 34}L${x - 30} ${y - h + 17}Z`} fill="#e4532f" />
          </g>
        );
      })}
      <g><circle r="9" fill="#fff" /><circle r="4.500" fill="#c22f17" /><animateMotion dur="5s" repeatCount="indefinite" path={`M${ROAD.join("L")}`} /></g>
    </svg>
  );
}

export const chachow: StoryData = {
  name: "cha chow",
  scenes: [
    { bg: "#c22f17", ink: "#fff3e0", title: "cha chow", big: true, text: "one plate of jollof, from the kitchen to your gate.", art: <Dish className="pop-in" /> },
    { bg: "#ffcf8f", ink: "#3a0d04", title: "“I'm almost there.”", text: "ordering food here used to mean calls, a screenshot of the menu, and a rider who was almost there for an hour.", art: <Chat lines={[">how far?", "I'm almost there", ">how far now?", "almost there boss", ">you still dey come?", "come outside I'm almost there"]} step={0.75} />, hold: 9500 },
    { bg: "#c22f17", ink: "#fff3e0", title: "so three people got one order.", text: "you, the kitchen and the rider look at the same slip. when one moves it, all three see it.", art: <Slip />, hold: 13000 },
    { bg: "#3a0d04", ink: "#ffcf8f", title: "then I drew port harcourt.", text: "real street data, built into a 3d town in your browser. no paid map service. this one is a small drawing of the idea.", art: <Town />, hold: 10000 },
    { bg: "#c22f17", ink: "#fff3e0", title: "some people just can't decide.", text: "so it picks a main, a side and a drink. go on.", art: <div className="relative my-auto h-[min(36rem,100%)] min-h-[20rem] overflow-hidden rounded-[1.75rem]"><SpinStage /></div>, hold: 14000 },
    { bg: "#ffcf8f", ink: "#3a0d04", title: "the person cooking keeps 90%.", text: "students can apply to sell food or to ride. nobody gets in until they're approved.", art: <div className="cut-plate"><Dish /><span className="grow-cut" aria-hidden="true" /></div> },
    { bg: "#c22f17", ink: "#fff3e0", title: "follow it to the gate.", text: "react, supabase, and a town drawn in three.js. it speaks small pidgin too.", art: <Dish /> },
  ],
};

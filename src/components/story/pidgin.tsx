import { PidginStage } from "@/components/work/PidginStage";
import type { StoryData } from "./Story";

const Hello = () => (
  <div className="flex h-full flex-col justify-center gap-5">
    <p className="bubble bubble-me">how far?</p>
    <p className="bubble bubble-it" style={{ animationDelay: "1s" }}><span className="typing" aria-label="typing"><i /><i /><i /></span></p>
  </div>
);

const Kwe = () => <><p className="sr-only">Ndey e kwe kwe kwe, repeated until it was cut off.</p><p aria-hidden="true" className="kwe">{Array.from({ length: 170 }, (_, i) => <span key={i} data-text={i ? "kwe " : "Ndey e "} className="drawn" style={{ animationDelay: `${0.4 + i * 0.022}s` }}></span>)}</p></>;

function Bars() {
  return (
    <div className="flex h-full flex-col justify-center gap-7">
      {[["copying the english, word for word", 71.4, "#ff5a4f"], ["the actual ai", 65.8, "#ffffff"]].map(([name, score, tone], i) => (
        <div key={name}>
          <div className="mb-2 flex items-baseline justify-between gap-4 text-lg lg:text-2xl"><span>{name}</span><b className="text-4xl tracking-[-0.05em] lg:text-7xl">{score}</b></div>
          <div className="h-10 rounded-full bg-white/10 lg:h-16"><div className="grow-x h-full rounded-full" style={{ width: `${score}%`, background: String(tone), animationDelay: `${0.4 + i * 0.7}s` }} /></div>
        </div>
      ))}
    </div>
  );
}

/** 500 test sentences. 312 came back as plain English before training, 5 after. */
const Dots = () => (
  <div className="flex h-full flex-col justify-center">
    <div aria-hidden="true" className="dots500">{Array.from({ length: 500 }, (_, i) => <i key={i} className={i < 5 ? "stuck" : i < 312 ? "turns" : ""} style={{ animationDelay: `${1.3 + ((i * 37) % 312) * 0.007}s` }} />)}</div>
    <p className="mt-5 text-lg lg:text-xl">each dot is one test sentence. red means it just handed the english back.</p>
  </div>
);

const Leftover = () => (
  <div className="flex h-full flex-col justify-center">
    <p className="text-lg opacity-80 lg:text-xl">it was asked for english. it said:</p>
    <p className="relative mt-4 max-w-[14ch] text-[clamp(2.5rem,6vw,6.25rem)] font-bold leading-[0.95] tracking-[-0.055em]">
      Adesua and Banky bon boy pikin
      <svg aria-hidden="true" viewBox="0 0 200 60" preserveAspectRatio="none" className="ring-round"><path pathLength={1} d="M18 32C20 8 90 3 140 7S196 26 178 42S70 60 28 50S8 24 60 9" /></svg>
    </p>
  </div>
);

export const pidgin: StoryData = {
  name: "naija-pidgin-lm",
  scenes: [
    { bg: "#0c0c0c", ink: "#ffffff", title: "can a small ai speak pidgin?", text: "tens of millions of people do. I wanted to know, so I asked one.", art: <Hello /> },
    { bg: "#ff5a4f", ink: "#210300", title: "this is what it said.", text: "a real answer from qwen3 1.7b. it never stopped.", art: <Kwe />, place: "over" },
    { bg: "#0c0c0c", ink: "#ffffff", title: "doing nothing was beating it.", text: "I scored it on 500 sentences. then I scored a copy of the english, with no translation at all. the copy won.", art: <Bars />, hold: 9500 },
    { bg: "#ffd43b", ink: "#1a1400", title: "so I took two of them to class.", text: "under an hour each, on a free gpu. press it and read the difference yourself.", art: <div className="my-auto h-[min(34rem,100%)] min-h-[24rem] overflow-hidden rounded-[1.75rem] bg-[#101010]"><PidginStage /></div>, hold: 15000 },
    { bg: "#0c0c0c", ink: "#ffffff", title: "312 lazy answers became 5.", text: "both models now beat the copy on every test.", art: <Dots />, hold: 9500 },
    { bg: "#ff5a4f", ink: "#210300", title: "then the good score hid something.", text: "going back to english, it leaves pidgin inside. the score went up anyway. I only caught it because I read the answers.", art: <Leftover />, hold: 9500 },
    { bg: "#0c0c0c", ink: "#ffffff", title: "so I published the failures too.", text: "pytorch, lora, one free gpu. the code, the scores and every wrong answer are on github.", art: <p className="huge m-auto !text-[clamp(7rem,24vw,24rem)]">83.4</p> },
  ],
};

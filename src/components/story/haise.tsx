import { HaiseStage } from "@/components/work/HaiseStage";
import { Chat, Rows } from "./parts";
import type { StoryData } from "./Story";

const Recall = () => (
  <div className="recall">
    <p style={{ animationDelay: "0.3s" }}>can my laptop train models?</p>
    <span aria-hidden="true" className="cite-line" />
    <p className="recall-fact" style={{ animationDelay: "1.7s" }}>he has 8gb of ram.</p>
  </div>
);

/** 60 questions, 35% of them answered: 21 dots. */
const Sixty = () => (
  <div className="flex h-full flex-col justify-center">
    <div aria-hidden="true" className="sixty">{Array.from({ length: 60 }, (_, i) => <i key={i} className={(i * 7) % 60 < 21 ? "hit" : ""} style={{ animationDelay: `${0.3 + i * 0.02}s` }} />)}</div>
    <p className="mt-5 text-lg lg:text-xl">60 questions. the lit ones found the right fact.</p>
  </div>
);

export const haise: StoryData = {
  name: "haise",
  scenes: [
    { bg: "#1d0800", ink: "#ffd9c0", title: "haise", big: true, text: "an ai with a mouth on it. it remembers me.", art: <img src="/shot-haise.webp" alt="haise's glowing orange holographic avatar" width={880} height={1168} className="pop-in m-auto h-full max-h-[78vh] w-auto rounded-[1.75rem] object-cover" /> },
    { bg: "#ff7a2f", ink: "#1d0800", title: "every assistant I used met me for the first time. every time.", text: "and it answered a joke and a breakdown in the same polite voice.", art: <Chat lines={[">it's me again", "hello! how can I help you today?", ">my whole week scattered", "hello! how can I help you today?"]} /> },
    { bg: "#1d0800", ink: "#ffd9c0", title: "nobody said the word ram.", text: "so haise searches its memory by meaning. ask about training models and it finds the fact about the laptop.", art: <Recall /> },
    { bg: "#ffd9c0", ink: "#1d0800", title: "I tested my first version. it was right 35% of the time.", text: "23% when I asked the same thing in other words. that's when I threw keyword search away.", art: <Sixty />, hold: 9500 },
    { bg: "#ff7a2f", ink: "#1d0800", title: "then it learned to hear how I said it.", text: "six moods, from a classifier I trained. it scores 0.60 where guessing gets 0.17. try four of them. these replies were written for this page.", art: <div className="relative my-auto h-[min(38rem,100%)] min-h-[20rem] overflow-hidden rounded-[1.75rem]"><HaiseStage /></div>, hold: 15000 },
    { bg: "#1d0800", ink: "#ffd9c0", title: "the hard part was teaching it to forget.", text: "jokes, insults and what-ifs stay out. nobody wants to be reminded of banter in march.", art: <Rows step={0.7} rows={["he has 8gb of ram", <s>he's going to fight his laptop</s>, "he's building lynktern", <s>he said I'm useless</s>]} /> },
    { bg: "#ff7a2f", ink: "#1d0800", title: "it roasts me. it's still on my side.", text: "flask, pgvector, and a tone classifier I trained. it isn't public yet.", art: <Chat lines={[">you dey?", "always. unlike your sleep schedule."]} /> },
  ],
};

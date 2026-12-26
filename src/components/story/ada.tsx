import { useState } from "react";
import { Notes, Press } from "./parts";
import type { StoryData } from "./Story";

const Bag = () => <img src="/story/bag.webp" alt="black leather tote from the ada atelier store" width={960} height={800} className="bag" />;

function Shelf() {
  const [sold, setSold] = useState(0);
  const left = 6 - sold;
  return (
    <div className="flex h-full flex-col justify-center gap-6">
      <div className="desk" aria-live="polite">
        <div><span>on the shelf</span><b key={left}>{left}</b></div>
        <div><span>orders today</span><b key={sold}>{sold}</b></div>
        <div className="desk-wide"><span>staff see</span><b key={`n${sold}`}>{left === 0 ? "sold out. nobody can sell a seventh." : left < 3 ? "running low, order more." : "plenty left."}</b></div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="scene-go" onClick={() => setSold(left ? sold + 1 : 0)}>{left ? "sell one" : "restock"}</button>
        <p>six bags I made up, for you to sell.</p>
      </div>
    </div>
  );
}

const SECTIONS = ["overview", "orders", "products", "customers", "analytics", "marketing", "discounts", "online store", "point of sale"];

export const ada: StoryData = {
  name: "ada atelier",
  scenes: [
    { bg: "#d8d2cb", ink: "#161412", title: "this story is about what you can't see.", text: "ada atelier sells bags. I built the room behind the shop.", art: <Bag /> },
    { bg: "#161412", ink: "#eee9e1", title: "the business lived in chats, sheets and memory.", text: "nobody had one view of what sold, what shipped or what was running low.", art: <Notes notes={[["2 black totes, she paid??", "#ffe37a"], ["how many brown left", "#ffb8a8"], ["who shipped the abuja one", "#bfe3ff"], ["discount till friday (which?)", "#d4f0b5"], ["ask the shop if they sold it", "#ffe37a"]]} /> },
    { bg: "#d8d2cb", ink: "#161412", title: "sell one. watch the room notice.", text: "the website and the shop counter count from the same shelf.", art: <Shelf />, hold: 14000 },
    { bg: "#7b2d26", ink: "#ffe9df", title: "you mark it shipped. the email leaves by itself.", art: <Press go="mark as shipped" back="take it back">{(on) => <div className="mail" data-sent={on}><div><b>to: the customer</b><p>your bag is on its way.</p></div><p>{on ? "sent. nobody had to remember." : "order packed, waiting."}</p></div>}</Press>, hold: 11000 },
    { bg: "#d8d2cb", ink: "#161412", title: "nine sections. none of them shouting.", text: "people sit in front of this all day. keeping it calm was harder than keeping it full.", art: <div className="nine">{SECTIONS.map((s, i) => <span key={s} style={{ animationDelay: `${0.3 + i * 0.12}s` }}>{s}</span>)}</div> },
    { bg: "#161412", ink: "#eee9e1", title: "one brand. one screen.", text: "react, supabase, and staff roles locked in the database, so the wrong login can't open the right door.", art: <img src="/shot-adaatelier.webp" alt="ada atelier's store" width={1440} height={900} className="m-auto h-auto w-full rounded-[1.25rem]" /> },
  ],
};

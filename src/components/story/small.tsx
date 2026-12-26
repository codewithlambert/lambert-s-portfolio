import { useState } from "react";
import { Chat, Press, Rows } from "./parts";
import type { StoryData } from "./Story";

const Shot = ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} className="m-auto h-auto max-h-full w-full rounded-[1.25rem] object-contain" />;

export function Lamps() {
  const [out, setOut] = useState(0);
  const names = ["first ai", "second ai", "third ai", "this one"];
  return (
    <div className="flex h-full flex-col justify-center gap-7">
      <div className="lamps">{names.map((n, i) => <div key={n} data-lit={i === out}><i aria-hidden="true" /><span>{n}</span></div>)}</div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="scene-go" onClick={() => setOut(out === 3 ? 0 : out + 1)}>{out === 3 ? "bring them back" : "take one down"}</button>
        <p aria-live="polite">{out === 3 ? "still writing." : `${names[out]} is writing the logbook.`}</p>
      </div>
    </div>
  );
}

export const logbook: StoryData = {
  name: "logbook ai",
  scenes: [
    { bg: "#101a3a", ink: "#e6ebff", title: "the last one awake.", text: "lynktern writes logbooks with ai. sometimes every ai is down on the same night. this is for that night.", art: <Lamps />, hold: 14000 },
    { bg: "#e6ebff", ink: "#101a3a", title: "it doesn't trust itself either.", text: "every answer gets checked for the right shape. an empty or broken one never reaches the student.", art: <Rows step={0.7} rows={["an entry and a summary: goes out", <s>only half an entry</s>, <s>nothing at all</s>]} /> },
    { bg: "#101a3a", ink: "#e6ebff", title: "it remembers nothing, on purpose.", text: "python, fastapi, mistral. no database, no sessions. a note goes in, a logbook entry comes out.", art: <Shot src="/shot-logbookai.webp" alt="a real response from the service, with a formal logbook entry" /> },
  ],
};

export const aesthura: StoryData = {
  name: "aesthura",
  scenes: [
    { bg: "#20261f", ink: "#eef0e8", title: "aesthura", big: true, text: "see the rooms, then book the designer.", art: <Shot src="/shot-aesthura.webp" alt="aesthura home page, a dark living room facing a forest" /> },
    { bg: "#c9cdb8", ink: "#1b2119", title: "the work was on instagram. the booking was in whatsapp.", text: "someone could love a room and still not know how to ask for one.", art: <Chat lines={[">love this room, how much?", "which room?", ">the green one", "please send the picture"]} /> },
    { bg: "#20261f", ink: "#eef0e8", title: "so the room got a door.", text: "look at the finished work, pick a service, send a booking. next.js and tailwind, and the photos do the talking.", art: <Press go="open it" back="close it">{(open) => <div className="door" data-open={open}><img src="/shot-aesthura.webp" alt="" width={1384} height={868} /><i aria-hidden="true" /></div>}</Press>, hold: 11000 },
  ],
};

const STOPS = ["packed", "picked up", "at the sorting centre", "out for delivery", "delivered"];
export const shipixa: StoryData = {
  name: "shipixa",
  scenes: [
    { bg: "#c99a62", ink: "#241303", title: "where's my parcel?", text: "nobody should have to call to find out.", art: <div className="parcel pop-in"><p className="hand">handle am well</p></div> },
    { bg: "#1f3fbf", ink: "#eef2ff", title: "one code. the whole journey.", text: "the sender posts an update. it joins the timeline, and an email goes to the person waiting.", art: <ol className="stops">{STOPS.map((s, i) => <li key={s} style={{ animationDelay: `${0.4 + i * 0.7}s` }}>{s}</li>)}</ol>, hold: 9000 },
    { bg: "#c99a62", ink: "#241303", title: "this one is still in the warehouse.", text: "next.js, supabase, resend for the emails. a side project, paused for now. I'd rather say that than pretend.", art: <div className="parcel"><p className="hand">paused</p></div> },
  ],
};

export const classiq: StoryData = {
  name: "classiq store",
  scenes: [
    { bg: "#c3cad9", ink: "#141a2b", title: "a shop with somebody in it.", text: "classiq sells women's shoes and bags. I put a stylist inside.", art: <Shot src="/shot-classiq.webp" alt="classiq store home page" /> },
    { bg: "#141a2b", ink: "#e8edfa", title: "you tell her your budget.", text: "nova answers from what's really in the store. this chat is an example.", art: <Chat lines={[">I have a wedding and small money", "what's small? give me a number and I'll stay under it.", ">ok, and it must match a blue bag", "soft neutrals then. let me show you."]} step={1.1} />, hold: 9500 },
    { bg: "#c3cad9", ink: "#141a2b", title: "then it ends where people already buy.", text: "next.js, supabase, groq. the bag you filled goes to whatsapp as one message.", art: <Chat lines={[">hello classiq, I'd like: 1 bag, 1 pair of heels", "seen."]} /> },
  ],
};

/** A knitted patch: every stitch is a V, laid down row by row. */
const Knit = () => (
  <svg viewBox="0 0 320 260" aria-hidden="true" className="knit m-auto max-h-full w-full">
    {Array.from({ length: 13 * 16 }, (_, i) => {
      const x = (i % 16) * 20, y = Math.floor(i / 16) * 20, flower = Math.hypot(x - 230, y - 130);
      return <path key={i} d={`M${x + 1} ${y}Q${x + 3} ${y + 14} ${x + 10} ${y + 21}Q${x + 17} ${y + 14} ${x + 19} ${y}`} stroke={flower < 18 ? "#f3c544" : flower < 52 ? "#fbf6e8" : "#6f8f74"} style={{ animationDelay: `${0.2 + i * 0.014}s` }} />;
    })}
  </svg>
);
export const nxlstchz: StoryData = {
  name: "nxlstchz",
  scenes: [
    { bg: "#33463a", ink: "#f1efe2", title: "nxlstchz", big: true, text: "crochet streetwear. every piece is made by a hand.", art: <Knit /> },
    { bg: "#f1efe2", ink: "#2a3a30", title: "it only existed inside somebody else's app.", text: "a feed decides who sees you. a site is yours.", art: <Rows rows={["one feed, a thousand other posts", "one bio, one link", "one place that's actually theirs"]} step={0.6} /> },
    { bg: "#33463a", ink: "#f1efe2", title: "so it got a home you can almost touch.", text: "next.js, tailwind, and a lot of yarn. it isn't public yet.", art: <Shot src="/shot-nxlstchz.webp" alt="nxlstchz home page over a close-up of green crochet" /> },
  ],
};

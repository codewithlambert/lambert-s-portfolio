import { Press } from "./parts";
import type { StoryData } from "./Story";

const FAKES = [["the team", "not real"], ["the projects", "not real"], ["prices in dollars", "nobody agreed"], ["the contact form", "couldn't send"]];

/** Drawn like a site drawing: a crane, then its measurements. */
const Crane = () => (
  <svg viewBox="0 0 420 340" role="img" aria-label="line drawing of a tower crane with dimension lines" className="crane m-auto max-h-full w-full">
    <path pathLength={1} d="M120 320V60M150 320V60M120 320L150 290L120 260L150 230L120 200L150 170L120 140L150 110L120 80M95 320H175" />
    <path pathLength={1} style={{ animationDelay: "0.8s" }} d="M40 60H390L370 42H120L135 14L150 42M40 60L120 42M160 60L175 42L190 60L205 42L220 60L235 42L250 60L265 42L280 60L295 42L310 60L325 42L340 60L355 42L370 60M135 14L330 42M135 14L50 58M42 60V84H76V60" />
    <path pathLength={1} style={{ animationDelay: "1.6s" }} d="M318 60V205M300 205H336V240H300Z" />
    <path pathLength={1} className="crane-size" style={{ animationDelay: "2.2s" }} d="M210 320V60M203 320H217M203 66H217M228 262H390M228 255V269M390 255V269" />
  </svg>
);

export const bahdel: StoryData = {
  name: "bahdel",
  scenes: [
    { bg: "#f0581a", ink: "#160800", title: "bahdel", big: true, text: "a contracting company in port harcourt. they build real things.", art: <img src="/story/concrete.webp" alt="black and white photo of a concrete building" width={800} height={310} className="slab" /> },
    { bg: "#e4e2dc", ink: "#160800", title: "their old website was full of people who don't exist.", text: "it was a template. nobody had changed the parts that lie.", art: <ul className="fakes">{FAKES.map(([f, why], i) => <li key={f}><span>{f}</span><b style={{ animationDelay: `${0.9 + i * 0.6}s` }}>{why}</b></li>)}</ul>, hold: 9500 },
    { bg: "#160800", ink: "#ffd9c4", title: "so I made one rule.", text: "if the company didn't confirm it, it doesn't go up. empty is better than fake.", art: <div className="tape"><p>no proof, no post</p></div> },
    { bg: "#f0581a", ink: "#160800", title: "the crane was already in their logo.", text: "so the whole site got drawn like a site drawing: measured lines, numbered sheets, one orange.", art: <Crane /> },
    { bg: "#e4e2dc", ink: "#160800", title: "even the form can't lie.", text: "if it can't send, it says so and hands your words to whatsapp or email.", art: <Press go="break the connection" back="fix it">{(off) => <div className="formy" data-off={off}><p>“we need a fence round a yard.”</p><b>{off ? "that didn't send. open it in whatsapp, your words are already in." : "sent."}</b></div>}</Press>, hold: 11000 },
    { bg: "#160800", ink: "#ffd9c4", title: "nothing on it is made up.", text: "next.js, tailwind, and a client who had to say yes to every number.", art: <img src="/shot-bahdel.webp" alt="bahdel's new home page" width={1440} height={900} className="slab" /> },
  ],
};

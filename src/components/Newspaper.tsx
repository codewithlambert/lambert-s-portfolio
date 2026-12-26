import { Link } from "@tanstack/react-router";
import { FlatSpider } from "@/components/FlatSpider";
import "@fontsource/reenie-beanie/latin-400.css";
import "@fontsource/old-standard-tt/latin-400.css";
import "@fontsource/old-standard-tt/latin-700.css";
import "@fontsource/unifrakturcook/latin-700.css";

/** A torn edge as a clip-path: small uneven steps around the box. */
function torn(seed: number) {
  const bite = (i: number) => {
    const v = Math.sin(i * 91.7 + seed * 47.3) * 43758.5453;
    return (3 + (v - Math.floor(v)) * 4 + Math.sin(i * 0.31 + seed) * 3).toFixed(1);
  };
  const steps = Array.from({ length: 60 }, (_, i) => +((i / 60) * 100).toFixed(2));
  return `polygon(${[
    ...steps.map((p, i) => `${p}% ${bite(i)}px`),
    ...steps.map((p, i) => `calc(100% - ${bite(i + 100)}px) ${p}%`),
    ...steps.map((p, i) => `${100 - p}% calc(100% - ${bite(i + 200)}px)`),
    ...steps.map((p, i) => `${bite(i + 300)}px ${100 - p}%`),
  ].join(",")})`;
}
const FRONT = torn(1), BACK = torn(5);

const GRADES = [["Your competitor", "A"], ["The shop opposite you", "B"], ["Site still says coming soon", "E"]];

/** A cutting from a paper that doesn't exist. "You" gets a carryover: a failed course you have to sit again. */
export function Newspaper({ className = "" }: { className?: string }) {
  const today = new Date();
  const date = today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return (
    <aside aria-label="a made-up newspaper cutting" className={`news ${className}`}>
      {/* Bends the print slightly, the way creased paper does. */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="creased" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.008" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div aria-hidden="true" className="news-back" style={{ clipPath: BACK }} />
      <div className="news-page" style={{ clipPath: FRONT }}>
        <p className="news-name">The Daily Carryover</p>
        <p className="news-date"><span>Port Harcourt</span><span>{date}</span><span className="hidden sm:inline">Free</span></p>
        <h2 className="news-head">Nobody cares who you are until they can see you</h2>
        <div className="news-story">
          <figure>
            <div role="img" aria-label="a search for your business with 0 results and a spider hanging from the search box" className="news-photo">
              <svg aria-hidden="true" viewBox="0 0 120 120" className="news-web"><path d="M120 0L20 6M120 0L38 44M120 0L74 84M120 0L112 104M86 2Q88 10 92 14.700Q98 24 101 34.700Q108 38 117.500 36M58 3.700Q60 20 68 28Q80 48 89 56Q100 66 115 68M34 5Q36 28 46 39.700Q62 62 79 75Q94 90 112.800 94" /></svg>
              <span className="news-lurker"><FlatSpider /></span>
              <span className="news-search"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M7 2a5 5 0 1 0 0 10A5 5 0 0 0 7 2ZM10.800 10.800L14.500 14.500" /></svg>your business</span>
              <span className="news-zero">0 results</span>
            </div>
            <figcaption>What customers found. The spider has moved in.</figcaption>
          </figure>
          <p><b>A business</b> failed this session after customers searched for it and found nothing. Its competitor, who can be found, got an A.</p>
          <p>It will sit the course again next year. Lambert, who builds websites, apps and AI, says he is <b>open for jobs and client work</b>.</p>
        </div>
        <div className="news-results">
          <p className="news-row !border-0 !font-normal"><span>Business results</span><span>Grade</span></p>
          {GRADES.map(([name, grade]) => <p key={name} className="news-row"><span>{name}</span><span>{grade}</span></p>)}
          <p className="news-row news-you">
            <span>You</span>
            <span className="news-hand">
              <svg aria-hidden="true" viewBox="0 0 44 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M42 7C30 10 17 9 3 8M9 2.500C7 4.500 5 6.500 2.500 8C5 9.500 7.500 11.500 9.500 14" /></svg>
              carryover
            </span>
            <span>F</span>
          </p>
        </div>
        <Link to="/contact" className="news-ad"><b>WANTED:</b> businesses that want to pass. <u>Apply here</u></Link>
        <div aria-hidden="true" className="news-creases" />
      </div>
    </aside>
  );
}

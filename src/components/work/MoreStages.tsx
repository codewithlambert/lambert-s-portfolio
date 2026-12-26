import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

/* Aesthura: the rooms are dark until you bring the light. */
const ROOMS = [
  { src: "/story/room-ikoyi.webp", name: "the ikoyi reception", at: "center" },
  { src: "/story/room-gra.webp", name: "the old gra residence", at: "60% center" },
];
export function RoomStage() {
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  const [lit, setLit] = useState(false);
  const move = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    box.current!.style.setProperty("--lx", `${e.clientX - r.left}px`);
    box.current!.style.setProperty("--ly", `${e.clientY - r.top}px`);
  };
  return (
    <div ref={box} onPointerMove={move} className="room absolute inset-0 text-white" data-lit={lit}>
      {ROOMS.map((r, i) => (
        <div key={r.src} className="room-shot" data-on={i === room} style={{ "--at": r.at } as CSSProperties}>
          <img src={r.src} alt={i === room ? `${r.name}, a room on the aesthura site` : ""} loading="lazy" className="room-dark" />
          <img src={r.src} alt="" loading="lazy" className="room-light" />
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 bg-[linear-gradient(transparent,rgb(0_0_0/0.75))] p-5 pt-24 lg:p-9 lg:pt-28">
        <p aria-live="polite" className="text-[clamp(1.7rem,3vw,3rem)] font-bold leading-none tracking-[-0.045em]">{ROOMS[room].name}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-solid" aria-pressed={lit} onClick={() => setLit(!lit)}>{lit ? "lights off" : "lights on"}</button>
          <button type="button" className="btn btn-line" onClick={() => setRoom((room + 1) % ROOMS.length)}>next room</button>
        </div>
      </div>
    </div>
  );
}

/* Classiq: what a budget buys. Names and prices are the ones on the live shop. */
const PIECES: [string, number][] = [
  ["evening clutch", 38000], ["pointed toe mules", 38500], ["elegant kitten heels", 42000], ["classic black heels", 45000], ["mini bucket bag", 46000], ["ankle strap block heels", 48000],
  ["strappy evening sandals", 52000], ["crossbody chain bag", 54000], ["metallic platform heels", 56000], ["hobo shoulder bag", 62000], ["classic leather tote", 68000], ["structured shoulder bag", 72000],
];
const naira = (n: number) => `₦${n.toLocaleString("en-US")}`;
export function BudgetStage() {
  const [money, setMoney] = useState(50000);
  const fits = PIECES.filter(([, price]) => price <= money);
  return (
    <div className="absolute inset-0 text-[#101a2b]">
      <img src="/shot-classiq.webp" alt="classiq store home page with a pale blue leather bag" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
      <div className="absolute inset-x-3 bottom-3 rounded-[1.5rem] bg-[#f6f9ff] p-5 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:w-[min(27rem,62%)] lg:p-7">
        <label htmlFor="budget" className="block text-lg">I have</label>
        <p className="text-[clamp(2.2rem,3.6vw,3.4rem)] font-bold leading-none tracking-[-0.055em]">{naira(money)}</p>
        <input id="budget" type="range" min={35000} max={75000} step={500} value={money} onChange={(e) => setMoney(+e.target.value)} className="budget" style={{ "--v": `${(money - 35000) / 400}%` } as CSSProperties} />
        <p aria-live="polite" className="font-semibold">{fits.length ? `${fits.length} of ${PIECES.length} pieces fit. the closest:` : "nothing yet. try a little more."}</p>
        <ul className="mt-2 h-[6.6rem] text-lg">{fits.slice(-3).reverse().map(([name, price]) => <li key={name} className="flex justify-between gap-4 border-t border-[#101a2b]/15 py-1.5"><span>{name}</span><span>{naira(price)}</span></li>)}</ul>
      </div>
    </div>
  );
}

/* Nxlstchz: a sheet of stitches you can knit into. */
const YARN = ["#fbf6e8", "#f3c544", "#e0673a", "#1c2a20"];
export function KnitStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const yarn = useRef(YARN[0]);
  const api = useRef<{ paint: (x: number, y: number) => void; frog: () => void } | null>(null);
  const [pick, setPick] = useState(0);
  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d")!, S = 22;
    let cols = 0, rows = 0, cells: string[] = [], frame = 0, timers: number[] = [];
    const base = (i: number) => (((i % cols) + Math.floor(i / cols)) % 2 ? "#6f8f74" : "#698a6f");
    const stitch = (i: number, c: string) => {
      cells[i] = c;
      const x = (i % cols) * S, y = Math.floor(i / cols) * S;
      ctx.save(); ctx.translate(x, y); ctx.lineCap = "round"; ctx.lineWidth = S * 0.42;
      for (const side of [0, 1]) {
        ctx.beginPath();
        if (side) { ctx.moveTo(S * 0.79, S * 0.02); ctx.quadraticCurveTo(S * 0.76, S * 0.55, S * 0.5, S * 0.92); } else { ctx.moveTo(S * 0.21, S * 0.02); ctx.quadraticCurveTo(S * 0.24, S * 0.55, S * 0.5, S * 0.92); }
        ctx.strokeStyle = "rgb(12 24 16 / 0.42)"; ctx.lineWidth = S * 0.5; ctx.stroke();
        ctx.strokeStyle = c; ctx.lineWidth = S * 0.36; ctx.stroke();
        ctx.strokeStyle = "rgb(255 255 255 / 0.16)"; ctx.lineWidth = S * 0.08; ctx.stroke();
      }
      ctx.restore();
    };
    // Flowers worked into the cloth, row by row.
    const flower = (i: number) => {
      const x = i % cols, y = Math.floor(i / cols);
      for (const [fx, fy, r] of [[0.22, 0.3, 5.6], [0.72, 0.42, 7.4], [0.4, 0.78, 4.6]]) {
        const dx = x - cols * fx, dy = y - rows * fy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        if (d < r * 0.3) return YARN[1];
        if (d < r * (0.72 + 0.28 * Math.cos(a * 5))) return YARN[0];
      }
      return null;
    };
    const knit = () => {
      let row = 0; cancelAnimationFrame(frame);
      const step = () => { for (let x = 0; x < cols; x++) { const i = row * cols + x, c = flower(i); if (c) stitch(i, c); } if (++row < rows) frame = requestAnimationFrame(() => { frame = requestAnimationFrame(step); }); };
      step();
    };
    const size = () => {
      const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      if (!r.width) return;
      el.width = r.width * d; el.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      cols = Math.ceil(r.width / S); rows = Math.ceil(r.height / S); cells = [];
      ctx.fillStyle = "#33463a"; ctx.fillRect(0, 0, r.width, r.height);
      for (let i = 0; i < cols * rows; i++) stitch(i, base(i));
      if (seenOnce) knit();
    };
    let seenOnce = false;
    const watch = new ResizeObserver(size); watch.observe(el);
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seenOnce) { seenOnce = true; knit(); } }, { threshold: 0.3 }); seen.observe(el);
    api.current = {
      paint: (px, py) => { const x = Math.floor(px / S), y = Math.floor(py / S); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) { const cx = x + dx, cy = y + dy; if (cx >= 0 && cy >= 0 && cx < cols && cy < rows) stitch(cy * cols + cx, yarn.current); } },
      // To frog it is to pull the yarn and undo the rows.
      frog: () => { cancelAnimationFrame(frame); timers.forEach(clearTimeout); timers = []; for (let y = 0; y < rows; y++) timers.push(window.setTimeout(() => { for (let x = 0; x < cols; x++) { const i = (rows - 1 - y) * cols + x; if (cells[i] !== base(i)) stitch(i, base(i)); } }, y * 22)); },
    };
    return () => { watch.disconnect(); seen.disconnect(); cancelAnimationFrame(frame); timers.forEach(clearTimeout); };
  }, []);
  const move = (e: PointerEvent) => { const r = canvas.current!.getBoundingClientRect(); api.current?.paint(e.clientX - r.left, e.clientY - r.top); };
  return (
    <div className="absolute inset-0">
      <canvas ref={canvas} onPointerMove={move} onPointerDown={move} role="img" aria-label="a knitted sheet with flowers; moving over it knits in new stitches" className="absolute inset-0 h-full w-full cursor-crosshair touch-pan-y" />
      <div className="absolute bottom-4 left-4 flex items-center gap-1 rounded-full bg-[#f1efe2] p-1.5 pr-5 text-[#1c2a20] lg:bottom-8 lg:left-8">
        {YARN.map((c, i) => <button key={c} type="button" aria-label={["cream", "yellow", "orange", "dark green"][i] + " yarn"} aria-pressed={pick === i} onClick={() => { yarn.current = c; setPick(i); }} className="yarn" style={{ "--c": c } as CSSProperties} />)}
        <button type="button" className="ml-2 min-h-11 font-semibold underline decoration-2 underline-offset-4" onClick={() => api.current?.frog()}>unravel it</button>
      </div>
    </div>
  );
}

/* Shipixa: move the parcel, and the person waiting finds out. */
const STOPS = ["packed", "picked up", "sorting centre", "out for delivery", "delivered"];
const MAILS = ["your parcel is packed.", "your parcel has been picked up.", "your parcel is at the sorting centre.", "your parcel is out for delivery today.", "your parcel has arrived."];
export function ParcelStage() {
  const [at, setAt] = useState(1);
  const last = at === STOPS.length - 1;
  return (
    <div className="absolute inset-0 flex flex-col p-5 text-[#eef2ff] lg:p-9">
      <div className="mail" key={at}><p className="opacity-70">to the person waiting</p><p className="mt-1 text-[clamp(1.5rem,2.5vw,2.4rem)] font-bold leading-[1.05] tracking-[-0.04em]">{MAILS[at]}</p></div>
      <div className="route" style={{ "--p": at / (STOPS.length - 1) } as CSSProperties}>
        <i aria-hidden="true" className="route-line" />
        <svg aria-hidden="true" viewBox="0 0 64 56" className="route-box"><path d="M4 14 32 3l28 11v28L32 53 4 42z" fill="#d9a566" /><path d="M32 25v28L4 42V14z" fill="#b98246" /><path d="M4 14 32 3l28 11-28 11z" fill="#ecc48c" /><path d="m17 9 28 11v9l-6 2v-8L11 12z" fill="#f7efe0" /></svg>
        <ol>{STOPS.map((s, i) => <li key={s} data-done={i <= at} aria-current={i === at ? "step" : undefined}>{s}</li>)}</ol>
      </div>
      <button type="button" className="btn btn-solid self-start" onClick={() => setAt(last ? 0 : at + 1)}>{last ? "send another one" : "move the parcel"}</button>
    </div>
  );
}

/* Ada atelier: one press in the back office, and the email goes by itself. */
export function OrderStage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="absolute inset-0 text-[#161412]">
      <img src="/shot-adaatelier.webp" alt="ada atelier's store with a black leather bag" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
      <div className="absolute inset-x-3 bottom-3 grid gap-2 lg:inset-x-6 lg:bottom-6 lg:grid-cols-2">
        <div className="rounded-[1.5rem] bg-white p-5 lg:p-6">
          <p className="text-black/60">an example order</p>
          <p className="mt-1 text-2xl font-bold tracking-[-0.04em] lg:text-3xl">eko tote, onyx</p>
          <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" className="min-h-11 rounded-full bg-[#161412] px-5 font-semibold text-white" onClick={() => setSent(!sent)}>{sent ? "undo" : "mark as shipped"}</button><p aria-live="polite">{sent ? "shipped" : "paid"}</p></div>
        </div>
        <div className="sent rounded-[1.5rem] bg-[#161412] p-5 text-white lg:p-6" data-on={sent} aria-hidden={!sent}>
          <p className="text-white/60">email to the customer</p>
          <p className="mt-1 text-2xl font-bold leading-tight tracking-[-0.04em] lg:text-3xl">your bag is on its way.</p>
          <p className="mt-2 text-white/75">nobody had to type it.</p>
        </div>
      </div>
    </div>
  );
}

/* Bahdel: what the old site claimed, crossed out. */
const FAKES = ["a team that doesn't exist", "placeholder projects", "prices nobody agreed to", "a form that couldn't send"];
export function FactsStage() {
  const [clean, setClean] = useState(false);
  return (
    <div className="absolute inset-0 text-white">
      <img src="/shot-bahdel.webp" alt="bahdel contracting services home page" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,#120700_22%,rgb(18_7_0/0.86)_58%,transparent_92%)]" />
      <div className="absolute inset-x-0 bottom-0 p-5 lg:p-9">
        <p className="mb-3 text-lg text-white/75">{clean ? "gone. every figure left is one they confirmed." : "what the old site had on it:"}</p>
        <ul className="struck" data-clean={clean}>{FAKES.map((f, i) => <li key={f} style={{ "--i": i } as CSSProperties}><span>{f}</span></li>)}</ul>
        <button type="button" className="btn btn-solid mt-6" onClick={() => setClean(!clean)}>{clean ? "put them back" : "take them out"}</button>
      </div>
    </div>
  );
}

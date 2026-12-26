import { useEffect, useRef, useState } from "react";
import { BACK, EYES, HEAD, LEGS, NAME } from "@/lib/hideout";

/**
 * A spider on its web in the dark, lit by the pointer.
 *
 * public/spider-light.webp holds four maps side by side: the spider's own tone, its outline, and the x and y of
 * the direction each point of its surface faces. The shader shades it with Lambert's cosine law plus a highlight,
 * so only what the lamp reaches is visible. The web is a small spring simulation: the pointer pushes strands,
 * and a click makes the spider shoot silk at that spot.
 *
 * Every few seconds the lamp goes out and comes back on a different scene (see SCENES). Two of them turn the page
 * white. The pieces of the one that hides behind the name are in lib/hideout.ts. One spider at a time. It changes by itself; a button that only shows for the keyboard stops it.
 *
 * Renders two layers into the nearest positioned parent: the web (behind the text) and the spider (in front).
 */
const MAP = { src: "/spider-light.webp", w: 644, h: 1170, hubX: 0.499, hubY: 0.43, abdomenTop: 0.222 };

/** On its web, its face up close, hiding behind the name, with the lights on, catching the name in silk, and only a shadow. */
const SCENES = 6, [WEB, FACE, HIDE, LIT, CAUGHT, SHADE] = [0, 1, 2, 3, 4, 5];
/** Where silk pins the name, on the same 1440 x 900 page as lib/hideout.ts, and the angle it comes in from. */
const PINS = [[84, 424, -128], [1258, 442, -38], [690, 426, -100], [72, 672, 172], [1342, 668, 18]];
const HOLD = 8; // seconds each scene stays lit

const VERT = `
attribute vec2 a;
uniform highp vec2 res, hub, size, anchor; uniform highp float rot;
varying vec2 p, px;
void main(){
  p = (a - anchor) * size;
  float c = cos(rot), s = sin(rot);
  px = hub + vec2(p.x*c - p.y*s, p.x*s + p.y*c);
  gl_Position = vec4(px.x/res.x*2.-1., 1.-px.y/res.y*2., 0., 1.);
}`;

const FRAG = `
precision highp float;
varying vec2 p, px;
uniform sampler2D map; uniform vec2 size, anchor, res; uniform vec3 lamp;
uniform float time, shiver, power, rot, gait, fog, mode, alpha;
float tile(vec2 uv, float i){ return texture2D(map, vec2((clamp(uv.x,.002,.998)+i)*.25, uv.y)).r; }
void main(){
  float r = length(p)/size.y, a = atan(p.y, p.x);
  float flex = smoothstep(.12,.55,r) * (
    gait*(sin(a*3.+time*.8)*.6 + sin(a*5.-time*1.15)*.4) + shiver*.03*sin(time*34.+a*6.));
  float c = cos(flex), s = sin(flex);
  vec2 uv = anchor + vec2(p.x*c - p.y*s, p.x*s + p.y*c)/size;
  if(mode>2.5){
    // Only a shadow: soft, and softer the further it falls.
    float soft = mix(.005,.02,clamp(px.x/res.x*.6+px.y/res.y*.6,0.,1.)), sum = 0.;
    float grain = fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))*6.2832;
    for(int i=0;i<40;i++){
      float k = float(i)+.5, th = k*2.39996+grain, q = sqrt(k/40.)*soft;
      vec2 at = uv + vec2(cos(th)*q*size.y/size.x, sin(th)*q);
      sum += smoothstep(.1,.9,tile(at,1.))*step(0.,at.x)*step(at.x,1.)*step(.2,at.y)*step(at.y,1.);
    }
    float words = 1.-.45*smoothstep(.74,.84,px.y/res.y);
    gl_FragColor = vec4(0.,0.,0.,sum/40.*alpha*words); return;
  }
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) discard;
  float mask = smoothstep(.32,.68,tile(uv,1.));
  if(mask<.004) discard;
  if(mode>1.5){ gl_FragColor = vec4(0.,0.,0.,mask*alpha); return; }
  float tone = tile(uv,0.);
  vec2 n2 = vec2(tile(uv,2.), tile(uv,3.))*2.-1.;
  float cr = cos(rot), sr = sin(rot);
  n2 = vec2(n2.x*cr - n2.y*sr, n2.x*sr + n2.y*cr);
  vec3 n = vec3(n2, sqrt(max(.05, 1.-dot(n2,n2))));
  vec3 l = vec3(lamp.xy-px, lamp.z);
  float d = length(l); l /= d;
  float reach = 1./(1.+pow(d/(size.y*.36),2.6));
  float lambert = max(dot(n,l),0.);
  float shine = pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),26.);
  float edge = pow(1.-n.z,2.)*max(-n.y*.8+.35,0.);
  float v = tone*(.035 + 2.5*lambert*reach*power) + shine*reach*power*(.15+tone*.9) + edge*.13;
  v = (1.-exp(-1.5*v))*fog;
  if(mode>.5) v = clamp(tone*tone*(.1+1.15*lambert) + shine*.5, 0., 1.)*(.35+.65*power);
  gl_FragColor = vec4(vec3(v)*mask, mask);
}`;

type Node = { x: number; y: number; ox: number; oy: number; vx: number; vy: number };

export function SpiderHero() {
  const webRef = useRef<HTMLCanvasElement>(null);
  const bodyRef = useRef<HTMLCanvasElement>(null);
  const silkRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const [scene, setScene] = useState(WEB);
  const [paused, setPaused] = useState(false);
  const control = useRef({ paused: false });
  control.current.paused = paused;

  useEffect(() => {
    const web = webRef.current!, body = bodyRef.current!, silk = silkRef.current!;
    const stage = web.parentElement!;
    const ctx = web.getContext("2d"), fx = silk.getContext("2d");
    const gl = body.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!ctx || !fx || !gl) return setFailed(true);

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setFailed(true);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const U = { res: u("res"), hub: u("hub"), size: u("size"), anchor: u("anchor"), rot: u("rot"), lamp: u("lamp"), time: u("time"), shiver: u("shiver"), power: u("power"), gait: u("gait"), fog: u("fog"), mode: u("mode"), alpha: u("alpha") };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SPOKES = 22, RINGS = 13;
    let W = 0, H = 0, S = 0, dpr = 1;
    let hub = { x: 0, y: 0 };
    let nodes: Node[] = [];
    let loaded = false, visible = true, frame = 0, last = 0;
    let now = WEB, next = -1, power = 0, held = 0, since = 0, first = true;
    let sheet: HTMLImageElement | null = null, face: HTMLImageElement | null = null;
    let shiver = 0, turn = 0, warned = false;
    // Silk in the air or stuck to the page. `from` is where the spider's spinnerets were in the last frame.
    let shots: { x: number; y: number; at: number; seed: number; landed: boolean }[] = [];
    const from = { x: 0, y: 0 }, kick = { x: 0, y: 0 };
    const FLY = 0.17, STICK = 2.8, FADE = 0.9;
    const title = stage.querySelector("h1");
    const name = { x: 0, y: 0, k: 1 }, jolt = { x: 0, y: 0 };
    const raise = LEGS.map(() => 0);
    let peek = 0, pinned = 0;
    const lamp = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0, dx: 0, dy: 0, on: false };

    // Same irregular web on every visit.
    const jitter = (i: number, j: number) => {
      const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
      return v - Math.floor(v) - 0.5;
    };

    const layout = () => {
      const box = stage.getBoundingClientRect();
      W = box.width; H = box.height;
      dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 2 : 1.75);
      for (const c of [web, body, silk]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      const wide = W >= 1024;
      S = wide ? H * 0.94 : Math.min(H * 0.64, W * 1.55);
      hub = { x: wide ? Math.min(W * 0.565, W - 640) : W * 0.5, y: (wide ? H * 0.005 : H * 0.03) + S * MAP.hubY };
      const far = Math.hypot(Math.max(hub.x, W - hub.x), Math.max(hub.y, H - hub.y)) * 1.05;
      nodes = [];
      for (let i = 0; i < SPOKES; i++) {
        const angle = ((i + jitter(i, 0) * 0.5) / SPOKES) * Math.PI * 2;
        for (let j = 0; j < RINGS; j++) {
          const r = far * Math.pow((j + 1.3 + jitter(i, j + 1) * 0.28) / (RINGS + 0.3), 1.25);
          nodes.push({ x: hub.x + Math.cos(angle) * r, y: hub.y + Math.sin(angle) * r, ox: 0, oy: 0, vx: 0, vy: 0 });
        }
      }
      if (title) {
        const at = title.getBoundingClientRect();
        name.k = parseFloat(getComputedStyle(title).fontSize) / NAME.size;
        name.x = at.left - box.left - jolt.x; name.y = at.top - box.top - jolt.y;
      }
      if (!lamp.x) { lamp.x = hub.x + S * 0.16; lamp.y = hub.y - S * 0.1; }
      if (still) draw(0);
    };

    const simulate = () => {
      for (let i = 0; i < SPOKES; i++) {
        for (let j = 0; j < RINGS; j++) {
          const n = nodes[i * RINGS + j];
          const a = nodes[((i + 1) % SPOKES) * RINGS + j], b = nodes[((i + SPOKES - 1) % SPOKES) * RINGS + j];
          const c = j ? nodes[i * RINGS + j - 1] : n, d = j < RINGS - 1 ? nodes[i * RINGS + j + 1] : n;
          n.vx += (a.ox + b.ox + c.ox + d.ox - 4 * n.ox) * 0.09 - n.ox * 0.022;
          n.vy += (a.oy + b.oy + c.oy + d.oy - 4 * n.oy) * 0.09 - n.oy * 0.022;
          if (pointer.on) {
            const dx = n.x + n.ox - pointer.x, dy = n.y + n.oy - pointer.y, dist = Math.hypot(dx, dy);
            if (dist < 150) {
              const f = (1 - dist / 150) ** 2;
              n.vx += (dx / (dist + 8)) * f * 1.5 + pointer.dx * f * 0.09;
              n.vy += (dy / (dist + 8)) * f * 1.5 + pointer.dy * f * 0.09;
            }
          }
          n.vx *= 0.93; n.vy *= 0.93;
        }
      }
      for (const n of nodes) { n.ox += n.vx; n.oy += n.vy; }
      pointer.dx *= 0.6; pointer.dy *= 0.6;
    };

    type Pose = { x: number; y: number; size: number; rot?: number; gait?: number; fog?: number; mode?: number; alpha?: number };
    const spider = (o: Pose, time: number, ease: number) => {
      gl.uniform2f(U.hub, o.x, o.y);
      gl.uniform2f(U.size, (o.size * MAP.w) / MAP.h, o.size);
      gl.uniform1f(U.rot, o.rot ?? 0);
      gl.uniform3f(U.lamp, lamp.x, lamp.y, S * 0.17);
      gl.uniform1f(U.time, time % 1000);
      gl.uniform1f(U.shiver, shiver);
      gl.uniform1f(U.power, ease);
      gl.uniform1f(U.gait, still ? 0 : o.gait ?? 0.016);
      gl.uniform1f(U.fog, o.fog ?? 1);
      gl.uniform1f(U.mode, o.mode ?? 0);
      gl.uniform1f(U.alpha, o.alpha ?? 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    // Falls into place on its thread, with a little bounce.
    const settle = (t: number) => (still ? 1 : t <= 0 ? 0 : 1 - Math.exp(-3.2 * t) * Math.cos(5 * t));
    const thread = (x: number, top: number, bottom: number, light: number) => {
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = `rgba(255,255,255,${light})`;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    };

    const drawWeb = (at: { x: number; y: number }, lift: number, ease: number, tone: string, strength: number) => {
      const strand = (x1: number, y1: number, x2: number, y2: number, sag: number, k: number) => {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const near = 1 / (1 + Math.pow(Math.hypot(mx - lamp.x, my - lamp.y) / (S * 0.24), 2.4));
        ctx.strokeStyle = `rgba(${tone},${(0.05 + 0.6 * near * ease) * k * strength})`;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(mx + (hub.x - mx) * sag, my + (hub.y - my) * sag, x2, y2);
        ctx.stroke();
      };
      ctx.lineWidth = 0.9;
      for (let i = 0; i < SPOKES; i++) {
        for (let j = 0; j < RINGS; j++) {
          const n = nodes[i * RINGS + j], beside = nodes[((i + 1) % SPOKES) * RINGS + j];
          const inX = j ? nodes[i * RINGS + j - 1].x + nodes[i * RINGS + j - 1].ox : at.x;
          const inY = j ? nodes[i * RINGS + j - 1].y + nodes[i * RINGS + j - 1].oy : hub.y + (at.y + lift - hub.y);
          strand(inX, inY, n.x + n.ox, n.y + n.oy, 0, 1);
          strand(n.x + n.ox, n.y + n.oy, beside.x + beside.ox, beside.y + beside.oy, 0.05, 0.85);
        }
      }
    };

    // A patch of silk where a shot lands: uneven spokes, joined by sagging rings. Leaves the path ready to stroke.
    const splat = (x: number, y: number, wide: number, seed: number, stuck: number) => {
      const pop = 1 - Math.exp(-13 * stuck) * Math.cos(stuck * 20);
      const size = wide * pop, spokes = 11;
      const tips = Array.from({ length: spokes }, (_, i) => {
        const a = ((i + jitter(i, seed) * 0.7) / spokes) * Math.PI * 2;
        const r = size * (0.95 + jitter(i + 20, seed) * 0.6);
        return { c: Math.cos(a) * r, s: Math.sin(a) * r };
      });
      fx.lineWidth = Math.max(1, Math.min(1.5, wide / 34));
      fx.beginPath();
      for (const t of tips) { fx.moveTo(x, y); fx.lineTo(x + t.c, y + t.s); }
      for (const ring of [0.3, 0.55, 0.8]) {
        tips.forEach((t, i) => {
          const n = tips[(i + 1) % spokes];
          fx.moveTo(x + t.c * ring, y + t.s * ring);
          fx.quadraticCurveTo(x + ((t.c + n.c) / 2) * ring * 0.72, y + ((t.s + n.s) / 2) * ring * 0.72, x + n.c * ring, y + n.s * ring);
        });
      }
    };

    const drawSilk = (time: number) => {
      shots = shots.filter((s) => time - s.at < FLY + STICK + FADE);
      const dark = now === LIT || now === SHADE;
      fx.lineCap = "round";
      for (const s of shots) {
        const age = time - s.at, go = Math.min(1, age / FLY), stuck = Math.max(0, age - FLY);
        const show = 1 - Math.max(0, (stuck - STICK) / FADE);
        const tone = (a: number) => (dark ? `rgba(20,20,20,${a * show})` : `rgba(255,255,255,${a * show})`);
        // A dark edge keeps white silk readable across the white letters.
        fx.shadowColor = dark ? `rgba(255,255,255,${0.7 * show})` : `rgba(0,0,0,${0.9 * show})`;
        fx.shadowBlur = 3 * dpr;
        const hx = from.x + (s.x - from.x) * go, hy = from.y + (s.y - from.y) * go;
        const len = Math.hypot(s.x - from.x, s.y - from.y) || 1;
        const shake = Math.exp(-4.5 * stuck) * Math.sin(stuck * 46) * Math.min(38, len * 0.07) * (go < 1 ? 0 : 1);
        const nx = -(s.y - from.y) / len, ny = (s.x - from.x) / len;
        const sag = Math.min(1, stuck * 1.5) * len * 0.035;
        fx.lineWidth = 2;
        fx.strokeStyle = tone(0.95);
        fx.beginPath();
        fx.moveTo(from.x, from.y);
        fx.quadraticCurveTo((from.x + hx) / 2 + nx * shake * 2, (from.y + hy) / 2 + ny * shake * 2 + sag, hx, hy);
        fx.stroke();
        if (go < 1) continue;

        splat(s.x, s.y, Math.min(76, Math.max(46, W * 0.05)), s.seed, stuck);
        fx.strokeStyle = tone(0.85);
        fx.stroke();
      }
      fx.shadowBlur = 0;
    };

    // From the 1440 x 900 page the pieces were drawn on to wherever the name is now.
    const px = (x: number) => name.x + (x - NAME.x) * name.k, py = (y: number) => name.y + (y - NAME.y) * name.k;
    const piece = (c: CanvasRenderingContext2D, at: number[], dx = 0, dy = 0) => {
      const [x, y, w, h, X, Y, WW, HH] = at;
      c.drawImage(sheet!, x, y, w, h, dx + X * name.k, dy + Y * name.k, WW * name.k, HH * name.k);
    };

    /** Hiding behind the name: head and thighs behind the letters, the rest of each leg over the top of them. */
    const drawHide = (ease: number, time: number, age: number) => {
      if (!sheet?.complete || !sheet.naturalWidth) return;
      const k = name.k, ox = name.x - NAME.x * k, oy = name.y - NAME.y * k;
      const cx = px(790), cy = py(470);
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 620 * k);
      glow.addColorStop(0, `rgba(255,255,255,${0.12 * ease})`);
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // A phone has a lot of dark above the name, so it gets a faint web there.
      if (W < 1024) drawWeb(hub, 0, ease, "255,255,255", 0.55);

      const arrive = (i: number) => Math.max(0, Math.min(1, (age - 0.5 - i * 0.11) / 0.45));
      ctx.globalAlpha = ease * arrive(4);
      piece(ctx, BACK, ox, oy);
      // The head comes up last, and ducks when the pointer gets close.
      const down = 48 * k * (1 - peek);
      ctx.globalAlpha = ease * Math.min(1, peek * 2);
      piece(ctx, HEAD, ox, oy + down);
      const look = Math.atan2(lamp.y - cy, lamp.x - cx), far = Math.min(1, Math.hypot(lamp.x - cx, lamp.y - cy) / (200 * k));
      ctx.fillStyle = "#fff";
      for (const [x, y, r] of EYES) {
        ctx.beginPath();
        ctx.arc(px(x) + Math.cos(look) * far * r * 0.5 * k, py(y) + down + Math.sin(look) * far * r * 0.5 * k, r * 0.24 * k, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      LEGS.forEach((leg, i) => {
        const p = arrive(Math.abs(i - 3.5) * 1.6), grip = p * p * (3 - 2 * p);
        // Now and then it drums its legs on the letters, left to right.
        const beat = still ? 0 : ((time - i * 0.085) % 5.5) / 0.26;
        const tap = beat > 0 && beat < 1 && age > 3 ? Math.sin(beat * Math.PI) * 0.075 : 0;
        const kx = px(leg.knee[0]), ky = py(leg.knee[1]);
        fx.save();
        fx.globalAlpha = ease * grip;
        fx.translate(kx, ky);
        fx.rotate(-leg.side * ((1 - grip) * 0.55 + tap + raise[i] * 0.16));
        piece(fx, leg.at, ox - kx, oy - ky);
        fx.restore();
      });
    };

    /** Silk flies in from the edges and pins the letters, one patch at a time. */
    const drawPins = (ease: number, age: number, at: { x: number; y: number }) => {
      // The web's shadow. On black it can't be seen, so it only marks the letters.
      fx.save();
      fx.translate(at.x - hub.x + 5, at.y - hub.y + 7);
      fx.strokeStyle = `rgba(0,0,0,${0.12 * ease})`;
      fx.lineWidth = Math.max(1.5, 3.2 * name.k);
      fx.beginPath();
      for (let i = 0; i < SPOKES; i++) {
        for (let j = 0; j < RINGS; j++) {
          const n = nodes[i * RINGS + j], b = nodes[((i + 1) % SPOKES) * RINGS + j], a = j ? nodes[i * RINGS + j - 1] : hub;
          fx.moveTo(a.x, a.y);
          fx.lineTo(n.x + n.ox, n.y + n.oy);
          fx.lineTo(b.x + b.ox, b.y + b.oy);
        }
      }
      fx.stroke();
      fx.restore();
      fx.lineCap = "round";
      PINS.forEach(([x, y, deg], i) => {
        const t = age - pinAt(i);
        if (t <= 0) return;
        const go = Math.min(1, t / FLY), stuck = Math.max(0, t - FLY), X = px(x) + jolt.x, Y = py(y) + jolt.y;
        fx.shadowColor = `rgba(0,0,0,${0.9 * ease})`;
        fx.shadowBlur = 4 * dpr;
        fx.strokeStyle = `rgba(255,255,255,${0.92 * ease})`;
        for (let s = 0; s < 4; s++) {
          const a = ((deg + (s - 1.5) * 6) * Math.PI) / 180, reach = Math.max(W, H) * 1.2;
          const shake = Math.exp(-5 * stuck) * Math.sin(stuck * 46 + s) * 10 * (go < 1 ? 0 : 1);
          const fxx = X + Math.cos(a) * reach, fy = Y + Math.sin(a) * reach;
          fx.lineWidth = Math.max(0.9, (1.3 + jitter(s, i + 40)) * Math.min(1, name.k * 1.4));
          fx.beginPath();
          fx.moveTo(fxx, fy);
          const hx = fxx + (X - fxx) * go, hy = fy + (Y - fy) * go;
          fx.quadraticCurveTo((fxx + hx) / 2 - Math.sin(a) * shake, (fy + hy) / 2 + Math.cos(a) * shake, hx, hy);
          fx.stroke();
        }
        if (go < 1) return;
        splat(X, Y, Math.max(24, 62 * name.k), i * 7 + 3, stuck);
        fx.stroke();
      });
      fx.shadowBlur = 0;
    };
    const pinAt = (i: number) => (still ? -9 : 1 + i * 0.42);

    const drawFace = (ease: number, lift: number) => {
      if (!face?.complete || !face.naturalWidth) return;
      const wide = W >= 1024;
      const fx = W * (wide ? 0.64 : 0.52), fy = H * (wide ? 0.35 : 0.3) - lift;
      const h = Math.max(H * (wide ? 1.3 : 0.82), (W * (wide ? 0.38 : 0.5)) / 0.275 / 1.705), w = h * 1.705;
      const dx = (lamp.x - W / 2) * -0.018, dy = (lamp.y - H / 2) * -0.018;
      const x = fx - w * 0.725 + dx, y = fy - h * 0.54 + dy;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(face, x, y, w, h);
      ctx.globalCompositeOperation = "multiply";
      const lit = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, Math.max(H * 0.85, W * 0.45));
      const g = (v: number) => { const c = Math.round(255 * v); return `rgb(${c},${c},${c})`; };
      lit.addColorStop(0, g(ease));
      lit.addColorStop(0.35, g(0.72 * ease));
      lit.addColorStop(1, g(0.16 * ease));
      ctx.fillStyle = lit;
      ctx.fillRect(0, 0, W, H);
      // A second, brighter pass right under the lamp, so the metal flares where you point.
      ctx.globalCompositeOperation = "color-dodge";
      const flare = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, H * 0.42);
      flare.addColorStop(0, `rgba(150,150,150,${ease})`);
      flare.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = flare;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      // Melt the photo's lower edge into the page.
      const end = Math.min(H, y + h);
      const melt = ctx.createLinearGradient(0, end - H * 0.3, 0, end);
      melt.addColorStop(0, "rgba(0,0,0,0)");
      melt.addColorStop(1, "#000");
      ctx.fillStyle = melt;
      ctx.fillRect(0, end - H * 0.3, W, H);
    };

    // The spinnerets sit at the tip of the abdomen.
    const aim = (x: number, y: number, size: number, rot: number) => {
      const reach = (MAP.hubY - MAP.abdomenTop) * size * 0.96;
      from.x = x + Math.sin(rot) * reach;
      from.y = y - Math.cos(rot) * reach;
    };

    const draw = (t: number) => {
      const time = t / 1000;
      const ease = power * power * (3 - 2 * power);
      const age = still ? 99 : time - since;
      const lift = still ? 0 : Math.max(0, -stage.getBoundingClientRect().top) * 0.32;
      const sway = still ? 0 : Math.sin(time * 0.7) * 0.012;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      gl.viewport(0, 0, body.width, body.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.res, W, H);
      gl.uniform2f(U.anchor, MAP.hubX, MAP.hubY);

      if (now === WEB || now === CAUGHT) {
        const glow = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, S * 0.62);
        glow.addColorStop(0, `rgba(255,255,255,${0.1 * ease})`);
        glow.addColorStop(0.45, `rgba(255,255,255,${0.03 * ease})`);
        glow.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
      }

      fx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fx.clearRect(0, 0, W, H);

      let sx = 0, sy = 0;
      for (let i = 0; i < SPOKES; i++) { sx += nodes[i * RINGS].ox; sy += nodes[i * RINGS].oy; }
      sx = (sx / SPOKES) * 1.6; sy = (sy / SPOKES) * 1.6;
      const want = Math.max(-0.1, Math.min(0.1, (-(lamp.x - hub.x) / W) * 0.24));
      turn += still ? 0 : (want - turn) * 0.05;

      if (now === WEB) {
        const fall = first ? (1 - settle(age - 0.1)) * -H : 0;
        const at = { x: hub.x + sx + kick.x, y: hub.y + sy - lift + fall + kick.y };
        aim(at.x, at.y, S, turn + sway);
        drawWeb({ x: hub.x + sx, y: hub.y + sy }, 0, ease, "255,255,255", 1);
        thread(hub.x, 0, at.y - (MAP.hubY - MAP.abdomenTop) * S + 4, 0.25 * Math.min(1, ease * 3) + 0.4 * ease);
        if (loaded) spider({ x: at.x, y: at.y, size: S, rot: turn + sway }, time, ease);
      } else if (now === HIDE) {
        drawHide(ease, time, age);
        from.x = px(790); from.y = py(450);
      } else if (now === CAUGHT) {
        const size = Math.max(400 * name.k, Math.min(S * 0.36, 230));
        const at = { x: px(1010) + sx + kick.x, y: py(478) - size * 0.36 + sy + kick.y };
        aim(at.x, at.y, size, turn + sway);
        ctx.save();
        ctx.translate(at.x - hub.x, at.y - hub.y);
        drawWeb(hub, 0, ease, "255,255,255", W < 1024 ? 0.6 : 1.15);
        ctx.restore();
        drawPins(ease, age, at);
        if (loaded) spider({ x: at.x, y: at.y, size, rot: turn + sway }, time, ease);
      } else if (now === FACE) {
        drawFace(ease, lift);
        from.x = W * (W >= 1024 ? 0.625 : 0.5); from.y = H * (W >= 1024 ? 0.43 : 0.335) - lift;
      } else if (now === LIT) {
        const wide = W >= 1024;
        const size = wide ? Math.min(H * 1.3, W * 0.72) : Math.min(H * 0.68, W * 1.5);
        const creep = still ? 1 : Math.min(1, age / (HOLD + 2));
        const x = Math.min(W * 0.49, W - 720 > 0 && wide ? W - 720 : W) + (creep - 1) * size * 0.1, y = H * (wide ? 0.27 : 0.21) + creep * size * 0.09 - lift;
        const pose = { x: x + sx + kick.x, y: y + sy + kick.y, size, rot: -0.72 + turn * 0.5, gait: 0.034 };
        aim(pose.x, pose.y, size, pose.rot);
        drawWeb({ x: hub.x, y: hub.y }, 0, ease, "0,0,0", 0.42);
        if (loaded) {
          // The shadow falls away from the lamp, softened by drawing it a few times slightly apart.
          const ox = (pose.x - lamp.x) * 0.09, oy = (pose.y - lamp.y) * 0.09 + size * 0.03;
          for (let k = 0; k < 11; k++) {
            const f = 0.9 + k * 0.02;
            spider({ ...pose, x: pose.x + ox * f, y: pose.y + oy * f, size: size * (1 + k * 0.0012), mode: 2, alpha: 0.03 * ease }, time, ease);
          }
          gl.uniform1f(U.alpha, 1);
          spider({ ...pose, mode: 1 }, time, ease);
        }
      } else {
        const wide = W >= 1024;
        const size = wide ? Math.min(H * 1.5, W * 0.98) : Math.min(H * 0.86, W * 1.95);
        // Creeps down across the page, the way it is facing.
        const creep = still ? 1 : Math.min(1, age / (HOLD + 2)), back = (1 - creep) * size * 0.14;
        const pose = { x: W * (wide ? 0.575 : 0.56) + back * 0.6 + sx + kick.x, y: H * (wide ? 0.41 : 0.3) - back * 0.8 - lift + sy + kick.y, size, rot: 0.66 + turn * 0.4, gait: 0.034 };
        aim(pose.x, pose.y, size, pose.rot);
        if (loaded) spider({ ...pose, mode: 3, alpha: 0.78 * ease }, time, ease);
      }
      if (!still) drawSilk(time);
    };

    const show = (n: number, time: number) => {
      first = false;
      now = n; next = -1; held = 0; since = time; pinned = 0; peek = still ? 1 : 0;
      if (title) title.style.transform = "";
      jolt.x = jolt.y = 0;
      shots = [];
      setScene(n);
    };
    const go = (n: number) => {
      if (!sheet) load();
      if ((n === HIDE && !sheet?.complete) || (n === FACE && !face?.complete)) return; // not here yet: stay lit and try again
      next = n;
    };
    const load = () => { face = new Image(); face.decoding = "async"; face.src = "/spider-face.webp"; sheet = new Image(); sheet.decoding = "async"; sheet.src = "/spider-hide.webp"; };

    const tick = (t: number) => {
      frame = 0;
      if (!visible || document.hidden) return;
      // Fixed steps, so the web behaves the same on a 60 Hz and a 120 Hz screen.
      let steps = last ? Math.min(3, Math.round((t - last) / 16.7)) : 1;
      if (steps < 1) { frame = requestAnimationFrame(tick); return; }
      last = t;
      while (steps--) {
        const time = t / 1000;
        if (next >= 0 && power < 0.02) show(next, time);
        // Out fast, back on slowly.
        if (loaded) power = next >= 0 ? Math.max(0, power - 1 / 26) : Math.min(1, power + 1 / 75);
        if (next < 0 && power === 1 && !control.current.paused && (held += 1 / 60) > HOLD) go((now + 1) % SCENES);
        const caught = now === CAUGHT;
        let x = pointer.on ? pointer.x : (caught ? px(1040) : hub.x) + Math.sin(time * 0.45) * S * (caught ? 0.1 : 0.24);
        let y = pointer.on ? pointer.y : (caught ? py(270) : hub.y - S * 0.06) + Math.sin(time * 0.31 + 1) * S * (caught ? 0.06 : 0.2);
        if (caught) {
          // The lamp follows the pointer but never leaves the spider in the dark.
          const cx = px(1010), cy = py(300), far = Math.hypot(x - cx, y - cy) || 1, most = Math.max(90, 190 * name.k);
          if (far > most) { x = cx + ((x - cx) / far) * most; y = cy + ((y - cy) / far) * most; }
        }
        const pull = pointer.on ? 0.14 : 0.025;
        lamp.x += (x - lamp.x) * pull;
        lamp.y += (y - lamp.y) * pull;
        shiver *= 0.94;
        kick.x *= 0.88; kick.y *= 0.88;
        for (const s of shots) if (!s.landed && time - s.at >= FLY) { s.landed = true; ripple(s.x, s.y); }
        // Shoots once by itself, so people find out it can.
        if (!warned && now === WEB && held > 2.2) { warned = true; if (!shots.length) shoot(W * 0.83, H * (W >= 1024 ? 0.3 : 0.24)); }
        if (now === HIDE) {
          const near = pointer.on && Math.hypot(pointer.x - px(790), pointer.y - py(470)) < Math.max(70, 120 * name.k);
          if (time - since > 1.7) peek += ((near ? 0 : 1) - peek) * (near ? 0.2 : 0.06);
          LEGS.forEach((leg, i) => {
            const touched = pointer.on && Math.hypot(pointer.x - px(leg.tip[0]), pointer.y - py(leg.tip[1] - 30)) < 70 * name.k;
            raise[i] += ((touched ? 1 : 0) - raise[i]) * 0.18;
          });
        }
        if (now === CAUGHT) {
          // Each hit knocks the name towards the way the silk was flying.
          while (pinned < PINS.length && time - since >= pinAt(pinned) + FLY) {
            const [x, y, deg] = PINS[pinned++], a = (deg * Math.PI) / 180;
            jolt.x = -Math.cos(a) * 9 * Math.max(0.5, name.k); jolt.y = -Math.sin(a) * 9 * Math.max(0.5, name.k);
            ripple(px(x) - px(1010) + hub.x, py(y));
            shiver = 0.6;
          }
          jolt.x *= -0.82; jolt.y *= -0.82;
          if (title) title.style.transform = Math.abs(jolt.x) + Math.abs(jolt.y) > 0.05 ? `translate(${jolt.x}px,${jolt.y}px)` : "";
        }
        simulate();
      }
      draw(t);
      frame = requestAnimationFrame(tick);
    };
    const wake = () => { if (!still && !frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };

    const locate = (e: PointerEvent) => {
      const box = stage.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      if (pointer.on) { pointer.dx += x - pointer.x; pointer.dy += y - pointer.y; }
      pointer.x = x; pointer.y = y; pointer.on = true;
      if (Math.hypot(x - hub.x, y - hub.y) < S * 0.13) shiver = Math.max(shiver, 0.35);
    };
    // Shakes the web around a point.
    const ripple = (x: number, y: number) => {
      for (const n of nodes) {
        const dx = n.x - x, dy = n.y - y, dist = Math.hypot(dx, dy);
        if (dist < 260) {
          const f = (1 - dist / 260) * 9;
          n.vx += (dx / (dist + 10)) * f;
          n.vy += (dy / (dist + 10)) * f;
        }
      }
    };
    const shoot = (x: number, y: number) => {
      if (!loaded || next >= 0) return;
      const len = Math.hypot(x - from.x, y - from.y) || 1;
      kick.x = (-(x - from.x) / len) * 16;
      kick.y = (-(y - from.y) / len) * 16;
      shiver = 1;
      shots = [...shots.slice(-5), { x, y, at: performance.now() / 1000, seed: Math.floor(Math.random() * 90), landed: false }];
    };
    // "click", not "pointerdown", so starting to scroll on a phone doesn't fire.
    const fire = (e: MouseEvent) => {
      if ((e.target as Element).closest("a, button")) return;
      const box = stage.getBoundingClientRect();
      warned = true;
      shoot(e.clientX - box.left, e.clientY - box.top);
    };
    const release = () => { pointer.on = false; };
    const lost = (e: Event) => { e.preventDefault(); setFailed(true); };

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, img);
      for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
      for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
      loaded = true;
      since = performance.now() / 1000;
      if (still) { power = 1; draw(0); }
      else setTimeout(() => { if (!sheet) load(); }, 2500);
    };
    img.onerror = () => setFailed(true);
    img.src = MAP.src;

    const size = new ResizeObserver(layout);
    size.observe(stage);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
    seen.observe(stage);
    layout();
    wake();
    if (!still) {
      stage.addEventListener("pointermove", locate);
      stage.addEventListener("click", fire);
      stage.addEventListener("pointerleave", release);
      stage.addEventListener("pointercancel", release);
    }
    document.addEventListener("visibilitychange", wake);
    body.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(frame);
      visible = false;
      if (title) title.style.transform = "";
      size.disconnect();
      seen.disconnect();
      stage.removeEventListener("pointermove", locate);
      stage.removeEventListener("click", fire);
      stage.removeEventListener("pointerleave", release);
      stage.removeEventListener("pointercancel", release);
      document.removeEventListener("visibilitychange", wake);
      body.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  // "Lights on" recolours the hero and the menu over it (see .lights-on in styles.css).
  useEffect(() => {
    document.documentElement.classList.toggle("lights-on", (scene === LIT || scene === SHADE) && !failed);
    return () => document.documentElement.classList.remove("lights-on");
  }, [scene, failed]);

  return (
    <>
      {!failed && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="btn btn-solid sr-only focus:not-sr-only focus:absolute focus:right-5 focus:top-28 focus:z-30"
        >
          {paused ? "let the header move again" : "stop the header changing"}
        </button>
      )}
      <canvas ref={webRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${failed ? "hidden" : ""}`} />
      <canvas ref={bodyRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 z-20 h-full w-full ${failed ? "hidden" : ""}`} />
      <canvas ref={silkRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 z-[25] h-full w-full ${failed ? "hidden" : ""}`} />
      {/* Stand-in where the lit version can't run, and in the copy for readers without JavaScript. */}
      <img
        src="/spider-hanging.webp"
        alt=""
        loading="lazy"
        width={912}
        height={1200}
        className={`spider-still pointer-events-none absolute left-1/2 top-0 z-0 h-[64%] w-auto max-w-none -translate-x-1/2 lg:left-[min(56.5%,calc(100%-40rem))] lg:h-[94%] ${failed ? "" : "hidden"}`}
      />
    </>
  );
}

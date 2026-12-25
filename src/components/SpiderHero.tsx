import { useEffect, useRef, useState } from "react";

/**
 * A spider on its web in the dark, lit by the pointer.
 *
 * public/spider-light.webp holds four maps side by side: the spider's own tone, its outline, and the x and y of
 * the direction each point of its surface faces. The shader shades it with Lambert's cosine law plus a highlight,
 * so only what the lamp reaches is visible. The web is a small spring simulation: the pointer pushes strands,
 * a click plucks them, and the spider feels it.
 *
 * Renders two layers into the nearest positioned parent: the web (behind the text) and the spider (in front).
 */
const MAP = { src: "/spider-light.webp", w: 644, h: 1170, hubX: 0.499, hubY: 0.43, abdomenTop: 0.222 };

const VERT = `
attribute vec2 a;
uniform vec2 res, hub, size, anchor; uniform float rot;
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
uniform sampler2D map; uniform vec2 size, anchor; uniform vec3 lamp;
uniform float time, shiver, power, rot;
float tile(vec2 uv, float i){ return texture2D(map, vec2((clamp(uv.x,.002,.998)+i)*.25, uv.y)).r; }
void main(){
  float r = length(p)/size.y, a = atan(p.y, p.x);
  float flex = smoothstep(.12,.55,r) * (
    .016*(sin(a*3.+time*.8)*.6 + sin(a*5.-time*1.15)*.4) + shiver*.03*sin(time*34.+a*6.));
  float c = cos(flex), s = sin(flex);
  vec2 uv = anchor + vec2(p.x*c - p.y*s, p.x*s + p.y*c)/size;
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) discard;
  float mask = smoothstep(.32,.68,tile(uv,1.));
  if(mask<.004) discard;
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
  v = 1.-exp(-1.5*v);
  gl_FragColor = vec4(vec3(v)*mask, mask);
}`;

type Node = { x: number; y: number; ox: number; oy: number; vx: number; vy: number };

export function SpiderHero() {
  const webRef = useRef<HTMLCanvasElement>(null);
  const bodyRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const web = webRef.current!, body = bodyRef.current!;
    const stage = web.parentElement!;
    const ctx = web.getContext("2d");
    const gl = body.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!ctx || !gl) return setFailed(true);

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
    const U = { res: u("res"), hub: u("hub"), size: u("size"), anchor: u("anchor"), rot: u("rot"), lamp: u("lamp"), time: u("time"), shiver: u("shiver"), power: u("power") };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SPOKES = 22, RINGS = 13;
    let W = 0, H = 0, S = 0, dpr = 1;
    let hub = { x: 0, y: 0 };
    let nodes: Node[] = [];
    let loaded = false, visible = true, frame = 0, last = 0, born = 0;
    let shiver = 0, turn = 0;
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
      for (const c of [web, body]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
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

    const draw = (t: number) => {
      const time = t / 1000;
      const power = still ? 1 : Math.min(1, Math.max(0, (t - born - 150) / 1500));
      const ease = power * power * (3 - 2 * power);

      // The spider hangs where the innermost strands are, and lifts away as the page scrolls.
      let sx = 0, sy = 0;
      for (let i = 0; i < SPOKES; i++) { sx += nodes[i * RINGS].ox; sy += nodes[i * RINGS].oy; }
      sx /= SPOKES; sy /= SPOKES;
      const lift = still ? 0 : Math.max(0, -stage.getBoundingClientRect().top) * 0.32;
      const at = { x: hub.x + sx * 1.6, y: hub.y + sy * 1.6 - lift };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const glow = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, S * 0.62);
      glow.addColorStop(0, `rgba(255,255,255,${0.1 * ease})`);
      glow.addColorStop(0.45, `rgba(255,255,255,${0.03 * ease})`);
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      const strand = (x1: number, y1: number, x2: number, y2: number, sag: number, strength: number) => {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const near = 1 / (1 + Math.pow(Math.hypot(mx - lamp.x, my - lamp.y) / (S * 0.24), 2.4));
        ctx.strokeStyle = `rgba(255,255,255,${(0.05 + 0.6 * near * ease) * strength})`;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(mx + (hub.x - mx) * sag, my + (hub.y - my) * sag, x2, y2);
        ctx.stroke();
      };
      ctx.lineWidth = 0.9;
      for (let i = 0; i < SPOKES; i++) {
        for (let j = 0; j < RINGS; j++) {
          const n = nodes[i * RINGS + j], next = nodes[((i + 1) % SPOKES) * RINGS + j];
          const inX = j ? nodes[i * RINGS + j - 1].x + nodes[i * RINGS + j - 1].ox : at.x;
          const inY = j ? nodes[i * RINGS + j - 1].y + nodes[i * RINGS + j - 1].oy : at.y + lift;
          strand(inX, inY, n.x + n.ox, n.y + n.oy, 0, 1);
          strand(n.x + n.ox, n.y + n.oy, next.x + next.ox, next.y + next.oy, 0.05, 0.85);
        }
      }
      // Its own thread, up and out of the page.
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = `rgba(255,255,255,${0.25 + 0.4 * ease})`;
      ctx.beginPath();
      ctx.moveTo(hub.x, 0);
      ctx.lineTo(at.x, at.y - (MAP.hubY - MAP.abdomenTop) * S + 4);
      ctx.stroke();

      if (!loaded) return;
      const want = Math.max(-0.1, Math.min(0.1, -(lamp.x - at.x) / W * 0.24));
      turn += still ? 0 : (want - turn) * 0.05;
      gl.viewport(0, 0, body.width, body.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.res, W, H);
      gl.uniform2f(U.hub, at.x, at.y);
      gl.uniform2f(U.size, (S * MAP.w) / MAP.h, S);
      gl.uniform2f(U.anchor, MAP.hubX, MAP.hubY);
      gl.uniform1f(U.rot, turn + (still ? 0 : Math.sin(time * 0.7) * 0.012));
      gl.uniform3f(U.lamp, lamp.x, lamp.y, S * 0.17);
      gl.uniform1f(U.time, time % 1000);
      gl.uniform1f(U.shiver, shiver);
      gl.uniform1f(U.power, ease);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (t: number) => {
      frame = 0;
      if (!visible || document.hidden) return;
      if (!born) born = t;
      // Fixed steps, so the web behaves the same on a 60 Hz and a 120 Hz screen.
      let steps = last ? Math.min(3, Math.round((t - last) / 16.7)) : 1;
      if (steps < 1) { frame = requestAnimationFrame(tick); return; }
      last = t;
      while (steps--) {
        const time = t / 1000;
        const x = pointer.on ? pointer.x : hub.x + Math.sin(time * 0.45) * S * 0.24;
        const y = pointer.on ? pointer.y : hub.y - S * 0.06 + Math.sin(time * 0.31 + 1) * S * 0.2;
        const pull = pointer.on ? 0.14 : 0.025;
        lamp.x += (x - lamp.x) * pull;
        lamp.y += (y - lamp.y) * pull;
        shiver *= 0.94;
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
    const pluck = (e: PointerEvent) => {
      locate(e);
      shiver = 1;
      for (const n of nodes) {
        const dx = n.x - pointer.x, dy = n.y - pointer.y, dist = Math.hypot(dx, dy);
        if (dist < 260) {
          const f = (1 - dist / 260) * 9;
          n.vx += (dx / (dist + 10)) * f;
          n.vy += (dy / (dist + 10)) * f;
        }
      }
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
      born = 0;
      if (still) draw(0);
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
      stage.addEventListener("pointerdown", pluck);
      stage.addEventListener("pointerleave", release);
      stage.addEventListener("pointercancel", release);
    }
    document.addEventListener("visibilitychange", wake);
    body.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(frame);
      visible = false;
      size.disconnect();
      seen.disconnect();
      stage.removeEventListener("pointermove", locate);
      stage.removeEventListener("pointerdown", pluck);
      stage.removeEventListener("pointerleave", release);
      stage.removeEventListener("pointercancel", release);
      document.removeEventListener("visibilitychange", wake);
      body.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  return (
    <>
      <canvas ref={webRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${failed ? "hidden" : ""}`} />
      <canvas ref={bodyRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 z-20 h-full w-full ${failed ? "hidden" : ""}`} />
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

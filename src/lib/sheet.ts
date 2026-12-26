/**
 * A sheet of newspaper in the wind. The page is a grid of points bent on the CPU and drawn with a small WebGL shader.
 *
 * The picture on it (public/newsprint-wide.webp and -narrow.webp) is a photo of components/Newspaper.tsx laid flat,
 * with MARGIN px of air around it at 480 or 350 px wide. Retake both if the paper's words change.
 */
export type P = { x: number; y: number };

const MARGIN = 24;
const COLS = 26, ROWS = 40;
const DEPTH = 1400;
export const HITS = [3900, 4700, 5400, 5950];

/** A smooth curve through the points, sampled at even distances so the jet keeps its speed. */
export function curve(points: P[], count: number) {
  const fine: P[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let s = 0; s < 40; s++) {
      const t = s / 40, t2 = t * t, t3 = t2 * t;
      const at = (k: "x" | "y") => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      fine.push({ x: at("x"), y: at("y") });
    }
  }
  fine.push(points[points.length - 1]);
  const along = [0];
  for (let i = 1; i < fine.length; i++) along.push(along[i - 1] + Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y));
  const total = along[along.length - 1];
  let j = 0;
  return Array.from({ length: count + 1 }, (_, i) => {
    const want = (i / count) * total;
    while (j < along.length - 2 && along[j + 1] < want) j++;
    const k = (want - along[j]) / (along[j + 1] - along[j] || 1);
    return { x: fine[j].x + (fine[j + 1].x - fine[j].x) * k, y: fine[j].y + (fine[j + 1].y - fine[j].y) * k };
  });
}

type State = { age: number; w: number; h: number; x: number; y: number; route: P[]; tilt: number; angle: number; held: number; scrolled: number };

const VERT = `
attribute vec4 at; attribute vec3 look; varying vec2 uv; varying float lit;
void main(){ gl_Position = at; uv = look.xy; lit = look.z; }`;
const FRAG = `
precision mediump float; varying vec2 uv; varying float lit; uniform sampler2D page;
void main(){
  vec4 c = texture2D(page, uv);
  // The back shows the print faintly, through the paper.
  if (!gl_FrontFacing) c.rgb = mix(c.rgb, vec3(.72, .72, .70) * c.a, .82);
  float l = gl_FrontFacing ? lit : 2. - lit;
  c.rgb *= clamp(l, .34, 1.22);
  if (c.a < .02) discard;
  gl_FragColor = c;
}`;

const smooth = (t: number) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };

/** Sets up the drawing and returns a function that draws one frame, or null where WebGL can't run. */
export function makeSheet(canvas: HTMLCanvasElement, picture: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);

  const total = (COLS + 1) * (ROWS + 1);
  const data = new Float32Array(total * 7), pos = new Float32Array(total * 3);
  const order: number[] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * (COLS + 1) + c;
    order.push(i, i + COLS + 1, i + 1, i + 1, i + COLS + 1, i + COLS + 2);
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "at"), look = gl.getAttribLocation(program, "look");
  gl.enableVertexAttribArray(at);
  gl.enableVertexAttribArray(look);
  gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 28, 0);
  gl.vertexAttribPointer(look, 3, gl.FLOAT, false, 28, 16);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return ({ age, w, h, x, y, route, tilt, angle, held, scrolled }: State) => {
    const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const sec = age / 1000, size = w / 480;
    // Loose in the wind: gusts push it along in bursts, and it turns over once on the way.
    const free = Math.min(1, age / HITS[0]);
    const go = Math.max(0, Math.min(1, free + Math.sin(free * Math.PI * 5) * 0.028));
    const i = Math.min(route.length - 2, Math.floor(go * (route.length - 1))), f = go * (route.length - 1) - i;
    const cx = route[i].x + (route[i + 1].x - route[i].x) * f + Math.sin(sec * 3.1) * 14;
    const cy = route[i].y + (route[i + 1].y - route[i].y) * f + Math.sin(sec * 4.3) * 20 - scrolled;
    const calm = smooth((free - 0.72) / 0.28);
    const rx = -Math.PI * 2 * smooth((free - 0.1) / 0.62) + Math.sin(sec * 3.4) * 0.5 * (1 - calm * 0.6);
    const ry = Math.sin(sec * 2.5 + 0.6) * 0.85 * (1 - calm * 0.7);
    const rz = Math.sin(sec * 1.9 - 0.8) * 0.75 * (1 - calm * 0.75) + tilt;
    const cz = -520 * (1 - smooth(free / 0.35)) + Math.sin(free * Math.PI) * 120 - 60 * (1 - calm);
    const [sx, kx, sy, ky, sz, kz] = [Math.sin(rx), Math.cos(rx), Math.sin(ry), Math.cos(ry), Math.sin(rz), Math.cos(rz)];
    const [sa, ka] = [Math.sin(angle), Math.cos(angle)];
    const [s0, k0] = [Math.sin(tilt), Math.cos(tilt)];
    const caught = smooth((age - HITS[0]) / 170);
    // After the last web, everything goes flat.
    const settle = 1 - smooth((age - HITS[3]) / 520);
    const last = held ? age - HITS[held - 1] : 0;
    const jolt = held ? Math.exp(-last / 150) * Math.sin(last / 22) : 0;

    for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
      const n = r * (COLS + 1) + c, u = c / COLS, v = r / ROWS;
      const px = -w / 2 - MARGIN + u * (w + MARGIN * 2), py = -h / 2 - MARGIN + v * (h + MARGIN * 2);
      // Ripples that run through the sheet, plus a slow curl of the whole page.
      const a = u * 4.2 + v * 2.6 - sec * 8.5, b = v * 7.5 - u * 2.4 - sec * 12.5;
      const ripple = Math.sin(a) * 34 + Math.sin(b) * 15;
      const curl = ((u - 0.5) ** 2 * 230 * Math.sin(sec * 3.7 + 1) + (v - 0.5) ** 2 * 330 * Math.sin(sec * 2.9)) * (1 - caught);
      // Near a web the paper can't move; far from every web it still flaps.
      let slack = 1;
      if (held) {
        slack = Math.hypot(u, v);
        if (held > 1) slack = Math.min(slack, Math.hypot(1 - u, v), 0.12 + v * 1.1);
        if (held > 2) slack = Math.min(slack, Math.hypot(1 - u, 1 - v), 0.1 + Math.hypot((1 - u) * 0.9, (1 - v) * 0.25));
        if (held > 3) slack = Math.min(slack, Math.hypot(u, 1 - v)) * settle;
        slack = Math.min(1.15, slack * 1.15);
      }
      const loose = 1 + (slack - 1) * caught;
      const z = (ripple + curl) * size * loose * (held > 1 ? 1.25 : 1) + jolt * 30 * size * loose;
      const bx = px + Math.cos(a) * 9 * size * loose, by = py + Math.cos(b) * 7 * size * loose;

      // Free pose: turned in space around its middle.
      const y1 = by * kx - z * sx, z1 = by * sx + z * kx;
      const x2 = bx * ky + z1 * sy, z2 = -bx * sy + z1 * ky;
      const fx = cx + x2 * kz - y1 * sz, fy = cy + x2 * sz + y1 * kz, fz = cz + z2;
      // Caught pose: hanging from the top left corner of its place on the wall.
      const ox = -w / 2, oy = -h / 2, dx = bx - ox, dy = by - oy;
      const wx = x + ox * k0 - oy * s0 + dx * ka - dy * sa, wy = y + ox * s0 + oy * k0 + dx * sa + dy * ka;
      pos[n * 3] = fx + (wx - fx) * caught;
      pos[n * 3 + 1] = fy + (wy - fy) * caught;
      pos[n * 3 + 2] = fz + (z * 0.9 - fz) * caught;
    }
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
      const n = r * (COLS + 1) + c;
      const e = (n + (c < COLS ? 1 : 0)) * 3, o = (n - (c > 0 ? 1 : 0)) * 3;
      const d = (n + (r < ROWS ? COLS + 1 : 0)) * 3, t = (n - (r > 0 ? COLS + 1 : 0)) * 3;
      const [ax, ay, az] = [pos[e] - pos[o], pos[e + 1] - pos[o + 1], pos[e + 2] - pos[o + 2]];
      const [bx, by, bz] = [pos[d] - pos[t], pos[d + 1] - pos[t + 1], pos[d + 2] - pos[t + 2]];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const len = Math.hypot(nx, ny, nz) || 1;
      // Light from the top left. A flat page facing you is exactly 1, so it matches the real one it turns into.
      const light = 1 + (-nx / len) * 0.62 + (-ny / len) * 0.5 - (1 - Math.abs(nz / len)) * 0.22;
      const px = pos[n * 3], py = pos[n * 3 + 1], pz = Math.min(DEPTH * 0.7, pos[n * 3 + 2]);
      const q = (DEPTH - pz) / DEPTH;
      const X = (px - W / 2) / q + W / 2, Y = (py - H / 2) / q + H / 2;
      const k = n * 7;
      data[k] = ((X / W) * 2 - 1) * q;
      data[k + 1] = (1 - (Y / H) * 2) * q;
      data[k + 2] = (-pz / 4000) * q;
      data[k + 3] = q;
      data[k + 4] = c / COLS;
      data[k + 5] = r / ROWS;
      data[k + 6] = light;
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0);
  };
}

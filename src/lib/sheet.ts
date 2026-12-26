/**
 * A sheet of newspaper in the wind. It is a small cloth: a grid of points tied to their neighbours, pushed by
 * gusts, and drawn with WebGL. Webs grab its corners one at a time and drag them to the wall while the rest
 * keeps fighting.
 *
 * The picture on it (public/newsprint-wide.webp and -narrow.webp) is a photo of components/Newspaper.tsx laid flat,
 * with MARGIN px of air around it at 480 or 350 px wide. Retake both if the paper's words change.
 */
export type P = { x: number; y: number };

const MARGIN = 24;
const COLS = 16, ROWS = 26, WIDE = COLS + 1, COUNT = WIDE * (ROWS + 1);
const DEPTH = 1400;
const H = 1 / 120;

/** When each web reaches the paper, in ms. The first one meets it in the middle of its flight. */
export const HITS = [2300, 3900, 5400, 6700];
/** How long the paper holds out before its corner is on the wall. */
export const DRAG = 900;
/** The tug of war, as [share of DRAG, share of the way]: the web hauls, the paper tears some of it back, and the last pull wins. */
const HAUL = [[0, 0], [0.13, 0.2], [0.3, 0.07], [0.44, 0.46], [0.63, 0.27], [0.8, 0.8], [0.88, 0.74], [1, 1]];
/** The paper is flat on the wall by now. */
export const DONE = HITS[3] + DRAG + 850;
/** Which corner each web takes: top right, top left, bottom left, bottom right. */
const CORNERS = [WIDE + COLS - 1, WIDE + 1, (ROWS - 1) * WIDE + 1, (ROWS - 1) * WIDE + COLS - 1];

/** A smooth curve through the points, sampled at even distances so the paper keeps its speed. */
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

/** The paper itself. Everything is in px on the screen as it was when the show began. */
export function makeCloth(w: number, h: number, home: P, tilt: number, route: P[]) {
  const pos = new Float32Array(COUNT * 3), old = new Float32Array(COUNT * 3), flat = new Float32Array(COUNT * 2), wall = new Float32Array(COUNT * 2);
  const size = Math.min(1, w / 480);
  const [s0, k0] = [Math.sin(tilt), Math.cos(tilt)];
  for (let n = 0; n < COUNT; n++) {
    const px = -w / 2 - MARGIN + ((n % WIDE) / COLS) * (w + MARGIN * 2), py = -h / 2 - MARGIN + (Math.floor(n / WIDE) / ROWS) * (h + MARGIN * 2);
    flat[n * 2] = px; flat[n * 2 + 1] = py;
    wall[n * 2] = home.x + px * k0 - py * s0; wall[n * 2 + 1] = home.y + px * s0 + py * k0;
  }
  // Ties: neighbours, diagonals, and a softer one across every second point so it creases like paper.
  const ties: number[] = [];
  const tie = (a: number, b: number, k: number) => ties.push(a, b, Math.hypot(flat[a * 2] - flat[b * 2], flat[a * 2 + 1] - flat[b * 2 + 1]), k);
  for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
    const n = r * WIDE + c;
    if (c < COLS) tie(n, n + 1, 0.5);
    if (r < ROWS) tie(n, n + WIDE, 0.5);
    if (c < COLS && r < ROWS) { tie(n, n + WIDE + 1, 0.3); tie(n + 1, n + WIDE, 0.3); }
    if (c < COLS - 1) tie(n, n + 2, 0.09);
    if (r < ROWS - 1) tie(n, n + WIDE * 2, 0.09);
  }

  let now = 0;
  const grabbed: { n: number; from: number[] }[] = [];

  /** Loose in the wind: tumbling along the route at full speed, never slowing down for the wall. */
  const fly = (age: number, out: Float32Array) => {
    const sec = age / 1000, free = age / HITS[0];
    const go = Math.max(0, Math.min(1, free * 0.94 + Math.sin(free * Math.PI * 4) * 0.02)) * (route.length - 1);
    const i = Math.min(route.length - 2, Math.floor(go)), f = go - i;
    const cx = route[i].x + (route[i + 1].x - route[i].x) * f + Math.sin(sec * 4.1) * 16;
    const cy = route[i].y + (route[i + 1].y - route[i].y) * f + Math.sin(sec * 5.3) * 24;
    const rx = -Math.PI * 2 * smooth((free - 0.06) / 0.72) + Math.sin(sec * 4.2) * 0.55;
    const ry = Math.sin(sec * 3.1 + 0.6) * 0.9, rz = Math.sin(sec * 2.4 - 0.8) * 0.8;
    const cz = -460 * (1 - smooth(free / 0.35)) + Math.sin(free * Math.PI) * 90 - 80;
    const [sx, kx, sy, ky, sz, kz] = [Math.sin(rx), Math.cos(rx), Math.sin(ry), Math.cos(ry), Math.sin(rz), Math.cos(rz)];
    for (let n = 0; n < COUNT; n++) {
      const u = (n % WIDE) / COLS, v = Math.floor(n / WIDE) / ROWS;
      const a = u * 4.2 + v * 2.6 - sec * 9.5, b = v * 7.5 - u * 2.4 - sec * 14;
      const z = (Math.sin(a) * 36 + Math.sin(b) * 16 + (u - 0.5) ** 2 * 230 * Math.sin(sec * 4.4 + 1) + (v - 0.5) ** 2 * 340 * Math.sin(sec * 3.4)) * size;
      const bx = flat[n * 2] + Math.cos(a) * 9 * size, by = flat[n * 2 + 1] + Math.cos(b) * 7 * size;
      const y1 = by * kx - z * sx, z1 = by * sx + z * kx, x2 = bx * ky + z1 * sy;
      out[n * 3] = cx + x2 * kz - y1 * sz; out[n * 3 + 1] = cy + x2 * sz + y1 * kz; out[n * 3 + 2] = cz - bx * sy + z1 * ky;
    }
  };

  /** One small slice of time with at least one corner caught. */
  const blow = (age: number) => {
    const sec = age / 1000, held = grabbed.length;
    const since = age - HITS[held - 1];
    // The wind throws the loose side about, hardest just after each catch.
    const force = (held === 4 ? Math.max(0, 1 - since / 500) : 1) * (1 + 0.8 * Math.exp(-since / 420));
    // Until the corner is home the wind drags the paper the other way.
    const last = grabbed[held - 1], against = since < DRAG ? 1500 * (1 - since / DRAG) : 0;
    const ex = last.from[0] - wall[last.n * 2], ey = Math.max(260, last.from[1] - wall[last.n * 2 + 1]), el = Math.hypot(ex, ey);
    const wx = (ex / el) * against + (Math.sin(sec * 3.3 + held) * 1300 - (home.x > window.innerWidth * 0.55 ? 650 : 0)) * force;
    const wy = (ey / el) * against + (Math.sin(sec * 3.9) * 420 + 260) * force, wz = Math.sin(sec * 6.1 + held * 1.7) * 2000 * force;
    // Being dragged costs it speed, and the edges of the screen push back, so the fight stays in view.
    const drag = since > DRAG * 0.8 && since < DRAG + 160 ? 0.975 : 0.993;
    const right = Math.max(window.innerWidth, home.x + w / 2) - 10;
    for (let n = 0; n < COUNT; n++) {
      const c = n % WIDE, r = (n / WIDE) | 0, k = n * 3;
      const inX = pos[k] > right ? (right - pos[k]) * 160 : pos[k] < 0 ? -pos[k] * 130 : 0, inY = pos[k + 1] < 50 ? (50 - pos[k + 1]) * 160 : 0;
      const e = (c < COLS ? n + 1 : n) * 3, o = (c > 0 ? n - 1 : n) * 3, d = (r < ROWS ? n + WIDE : n) * 3, t = (r > 0 ? n - WIDE : n) * 3;
      const ax = pos[e] - pos[o], ay = pos[e + 1] - pos[o + 1], az = pos[e + 2] - pos[o + 2], bx = pos[d] - pos[t], by = pos[d + 1] - pos[t + 1], bz = pos[d + 2] - pos[t + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const len = Math.hypot(nx, ny, nz) || 1; nx /= len; ny /= len; nz /= len;
      const vx = (pos[k] - old[k]) / H, vy = (pos[k + 1] - old[k + 1]) / H, vz = (pos[k + 2] - old[k + 2]) / H;
      // Ripples of wind crossing the sheet; paper only feels what hits its face.
      const gust = Math.sin(c * 0.55 + r * 0.42 - sec * 15) * 1500 * force;
      const push = ((wx - vx) * nx + (wy - vy) * ny + (wz + gust - vz) * nz) * 3.4;
      const step = (kk: number, v: number, acc: number) => { old[kk] = pos[kk]; pos[kk] += v * H * drag + acc * H * H; };
      step(k, vx, nx * push + wx * 0.25 + inX);
      if (pos[k] > right + 30) pos[k] = right + 30;
      step(k + 1, vy, ny * push + 2300 * size + wy * 0.25 + inY);
      step(k + 2, vz, nz * push - pos[k + 2] * 5);
    }
    const hold = () => grabbed.forEach(({ n, from }, i) => {
      const t = Math.max(0, Math.min(1, (age - HITS[i]) / DRAG));
      let s = 0;
      while (s < HAUL.length - 2 && t > HAUL[s + 1][0]) s++;
      const g = HAUL[s][1] + (HAUL[s + 1][1] - HAUL[s][1]) * smooth((t - HAUL[s][0]) / (HAUL[s + 1][0] - HAUL[s][0]));
      // While it holds out it also thrashes from side to side on the end of the silk.
      const fight = Math.sin(t * Math.PI) * (1 - t) * 48 * size, spin = (age - HITS[i]) / 62;
      pos[n * 3] = from[0] + (wall[n * 2] - from[0]) * g + Math.sin(spin) * fight; pos[n * 3 + 1] = from[1] + (wall[n * 2 + 1] - from[1]) * g + (i ? 0 : Math.sin(g * Math.PI) * 130 * size) + Math.cos(spin * 0.8) * fight; pos[n * 3 + 2] = from[2] * (1 - g) + Math.sin(spin * 1.3) * fight * 1.5;
    });
    for (let turn = 0; turn < 7; turn++) {
      hold();
      for (let i = 0; i < ties.length; i += 4) {
        const a = ties[i] * 3, b = ties[i + 1] * 3, dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2];
        const far = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, m = ((far - ties[i + 2]) / far) * ties[i + 3];
        pos[a] += dx * m; pos[a + 1] += dy * m; pos[a + 2] += dz * m;
        pos[b] -= dx * m; pos[b + 1] -= dy * m; pos[b + 2] -= dz * m;
      }
    }
    // Paper doesn't stretch: nothing gets further from a caught corner than it is on the page.
    for (const { n: g } of grabbed) for (let n = 0; n < COUNT; n++) {
      const dx = pos[n * 3] - pos[g * 3], dy = pos[n * 3 + 1] - pos[g * 3 + 1], dz = pos[n * 3 + 2] - pos[g * 3 + 2];
      const far = Math.hypot(dx, dy, dz), most = Math.hypot(flat[n * 2] - flat[g * 2], flat[n * 2 + 1] - flat[g * 2 + 1]) * 1.015;
      if (far > most) { const m = most / far; pos[n * 3] = pos[g * 3] + dx * m; pos[n * 3 + 1] = pos[g * 3 + 1] + dy * m; pos[n * 3 + 2] = pos[g * 3 + 2] + dz * m; }
    }
    hold();
    // After the last web everything is pulled flat.
    const flatten = smooth((age - HITS[3] - DRAG) / 650);
    if (flatten > 0) for (let n = 0; n < COUNT; n++) {
      const m = flatten >= 1 ? 1 : flatten * 0.12;
      pos[n * 3] += (wall[n * 2] - pos[n * 3]) * m; pos[n * 3 + 1] += (wall[n * 2 + 1] - pos[n * 3 + 1]) * m; pos[n * 3 + 2] *= 1 - m;
    }
  };

  return {
    pos,
    to(age: number) {
      while (now < age) {
        now += H * 1000;
        if (now < HITS[0]) {
          old.set(pos);
          fly(now, pos);
          continue;
        }
        if (grabbed.length < 4 && now >= HITS[grabbed.length]) {
          const n = CORNERS[grabbed.length];
          grabbed.push({ n, from: [pos[n * 3], pos[n * 3 + 1], pos[n * 3 + 2]] });
          // The hit goes through the whole sheet.
          for (let i = 0; i < COUNT; i++) old[i * 3 + 2] -= Math.sin((i % WIDE) * 0.7 + ((i / WIDE) | 0) * 0.5) * 3.2 * size;
        }
        blow(now);
      }
    },
    /** Where a corner is on the screen right now. */
    corner(i: number): P {
      const k = CORNERS[i] * 3, q = (DEPTH - Math.min(DEPTH * 0.7, pos[k + 2])) / DEPTH, [W, V] = [window.innerWidth, window.innerHeight];
      return { x: (pos[k] - W / 2) / q + W / 2, y: (pos[k + 1] - V / 2) / q + V / 2 };
    },
  };
}

/** Sets up the drawing and returns a function that draws the points, or null where WebGL can't run. */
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

  const data = new Float32Array(COUNT * 7);
  const order: number[] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * WIDE + c;
    order.push(i, i + WIDE, i + 1, i + 1, i + WIDE, i + WIDE + 1);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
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

  /** `scrolled`: how far the page has moved since the show began. `sharp`: most device pixels per px. */
  return (pos: Float32Array, scrolled: number, sharp: number) => {
    const W = window.innerWidth, V = window.innerHeight, dpr = Math.min(sharp, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(V * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(V * dpr);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (let n = 0; n < COUNT; n++) {
      const c = n % WIDE, r = (n / WIDE) | 0;
      const e = (c < COLS ? n + 1 : n) * 3, o = (c > 0 ? n - 1 : n) * 3, d = (r < ROWS ? n + WIDE : n) * 3, t = (r > 0 ? n - WIDE : n) * 3;
      const ax = pos[e] - pos[o], ay = pos[e + 1] - pos[o + 1], az = pos[e + 2] - pos[o + 2], bx = pos[d] - pos[t], by = pos[d + 1] - pos[t + 1], bz = pos[d + 2] - pos[t + 2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, len = Math.hypot(nx, ny, nz) || 1;
      // Light from the top left. A flat page facing you is exactly 1, so it matches the real one it turns into.
      const light = 1 + (-nx / len) * 0.62 + (-ny / len) * 0.5 - (1 - Math.abs(nz / len)) * 0.22;
      const pz = Math.min(DEPTH * 0.7, pos[n * 3 + 2]), q = (DEPTH - pz) / DEPTH;
      const X = (pos[n * 3] - W / 2) / q + W / 2, Y = (pos[n * 3 + 1] - V / 2) / q + V / 2 - scrolled;
      const k = n * 7;
      data[k] = ((X / W) * 2 - 1) * q;
      data[k + 1] = (1 - (Y / V) * 2) * q;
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

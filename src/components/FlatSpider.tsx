type P = [number, number];

// Right-hand legs, body outwards; the left side is their mirror. Head points down.
const LEGS: P[][] = [
  [[160, 196], [193, 218], [204, 262], [186, 302]],
  [[167, 190], [220, 200], [250, 240], [244, 292]],
  [[169, 180], [226, 156], [266, 178], [288, 226]],
  [[164, 168], [208, 116], [234, 66], [218, 8]],
];
const WIDTHS = [7.5, 5.6, 4, 0.6];

/** One leg as a solid shape that narrows to a point, with a round joint at each knee. */
function leg(points: P[], mirror: boolean) {
  const p = points.map(([x, y]): P => [mirror ? 300 - x : x, y]);
  let d = "";
  for (let i = 0; i < 3; i++) {
    const [a, b] = [p[i], p[i + 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const [r, q] = [WIDTHS[i], WIDTHS[i + 1]];
    const at = (o: P, w: number) => `${(o[0] + nx * w).toFixed(1)} ${(o[1] + ny * w).toFixed(1)}`;
    d += `M${at(a, r)}L${at(b, q)}L${at(b, -q)}L${at(a, -r)}Z`;
  }
  return { d, knees: p.slice(0, 3).map((k, i) => ({ k, r: WIDTHS[i] })) };
}
const SHAPES = LEGS.flatMap((l) => [leg(l, false), leg(l, true)]);

// A slightly uneven thread, long enough to leave the section whatever its height.
const THREAD = Array.from({ length: 190 }, (_, i) => `${i ? "L" : "M"}${(150 + Math.sin(i * 2.3) * 0.9 + Math.sin(i * 5.1) * 0.6).toFixed(1)} ${66 - i * 14}`).join("");

export function FlatSpider() {
  return (
    <svg viewBox="0 0 300 310" className="block w-full overflow-visible" fill="#000">
      <path d={THREAD} fill="none" stroke="#000" strokeWidth={3.4} strokeLinejoin="round" />
      <path d="M150 54C181 54 194 86 192 114C190 143 170 164 150 164C130 164 110 143 108 114C106 86 119 54 150 54Z" />
      <ellipse cx="150" cy="182" rx="24" ry="25" />
      <path d="M140 200C134 212 137 221 145 225C142 216 145 210 149 205ZM160 200C166 212 163 221 155 225C158 216 155 210 151 205Z" />
      {SHAPES.map(({ d, knees }, i) => (
        <g key={i}>
          <path d={d} />
          {knees.map(({ k, r }, j) => <circle key={j} cx={k[0]} cy={k[1]} r={r} />)}
        </g>
      ))}
    </svg>
  );
}

// Drawing helpers for landing modules. Import them at the top of landings/<slug>.mjs
// and compute the picture while the page is built. The result is plain inline SVG,
// so it is there before any script runs and every number in it can be real data.
// Deterministic: the same seed always draws the same picture.
const r = (n) => Math.round(n * 10) / 10;
const esc = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");

// --- chance and noise -------------------------------------------------------
export function random(seed = 1) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}
// Smooth 1D noise, roughly -1..1. Use it for terrain, hand-drawn wobble, cloth.
export function noise(seed = 1) {
  const value = (i) => {
    const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  };
  return (x, octaves = 4) => {
    let sum = 0,
      amp = 0.55,
      f = 1;
    for (let o = 0; o < octaves; o++) {
      const i = Math.floor(x * f),
        t = x * f - i,
        u = t * t * (3 - 2 * t);
      sum += amp * (value(i + o * 57) * (1 - u) + value(i + 1 + o * 57) * u);
      amp *= 0.5;
      f *= 2;
    }
    return sum;
  };
}
// Smooth 2D noise, roughly -1..1. Feed it to contours().
export function field(seed = 1) {
  const v = (i, j) => {
    const x = Math.sin(i * 127.1 + j * 269.5 + seed * 311.7) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  };
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = s(x - i),
      w = s(y - j);
    return (
      (v(i, j) * (1 - u) + v(i + 1, j) * u) * (1 - w) +
      (v(i, j + 1) * (1 - u) + v(i + 1, j + 1) * u) * w
    );
  };
}

// --- lines ------------------------------------------------------------------
// A soft curve through [x, y] points. close:true joins the ends.
export function smooth(points, { close = false, tension = 0.5 } = {}) {
  const n = points.length;
  if (n < 2) return "";
  const at = (i) =>
    close ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))];
  let d = `M${r(points[0][0])} ${r(points[0][1])}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = tension / 3;
    d += `C${r(b[0] + (c[0] - a[0]) * k)} ${r(b[1] + (c[1] - a[1]) * k)} ${r(c[0] - (e[0] - b[0]) * k)} ${r(c[1] - (e[1] - b[1]) * k)} ${r(c[0])} ${r(c[1])}`;
  }
  return d + (close ? "Z" : "");
}
// Real data as a landform or a chart. values -> points inside the box.
export function plot(values, { x = 0, y = 0, w, h, min, max }) {
  const lo = min ?? Math.min(...values),
    hi = max ?? Math.max(...values);
  return values.map((v, i) => [
    x + (w * i) / (values.length - 1),
    y + h - ((v - lo) / (hi - lo || 1)) * h,
  ]);
}
// Fill from a line of points down to a floor.
export const ground = (points, floor, options) =>
  `${smooth(points, options)}L${r(points.at(-1)[0])} ${r(floor)}L${r(points[0][0])} ${r(floor)}Z`;
// A distant hill, roofline of trees, wave, or torn edge.
export function ridge({
  w,
  y,
  height,
  seed = 1,
  scale = 5,
  steps = 60,
  octaves = 4,
  floor,
}) {
  const n = noise(seed);
  const points = Array.from({ length: steps + 1 }, (_, i) => [
    (w * i) / steps,
    y - ((n((i / steps) * scale, octaves) + 1) / 2) * height,
  ]);
  return floor === undefined ? smooth(points) : ground(points, floor);
}
// Map lines. fn(x, y) returns a height for x, y in 0..1. One path per level.
export function contours(fn, { w, h, levels, cells = 60 }) {
  const nx = cells,
    ny = Math.round((cells * h) / w);
  const g = Array.from({ length: ny + 1 }, (_, j) =>
    Array.from({ length: nx + 1 }, (_, i) => fn(i / nx, j / ny)),
  );
  return levels.map((level) => {
    let d = "";
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const c = [
          [i, j, g[j][i]],
          [i + 1, j, g[j][i + 1]],
          [i + 1, j + 1, g[j + 1][i + 1]],
          [i, j + 1, g[j + 1][i]],
        ];
        const cut = [];
        for (let k = 0; k < 4; k++) {
          const a = c[k],
            b = c[(k + 1) % 4];
          if (a[2] > level !== b[2] > level) {
            const t = (level - a[2]) / (b[2] - a[2]);
            cut.push([
              ((a[0] + (b[0] - a[0]) * t) * w) / nx,
              ((a[1] + (b[1] - a[1]) * t) * h) / ny,
            ]);
          }
        }
        for (let k = 0; k + 1 < cut.length; k += 2)
          d += `M${r(cut[k][0])} ${r(cut[k][1])}L${r(cut[k + 1][0])} ${r(cut[k + 1][1])}`;
      }
    return d;
  });
}

// --- solids -----------------------------------------------------------------
// Axonometric projection for rooms, racks, boxes, streets, packaging.
// x goes down-right, y goes down-left, z goes up.
export const iso =
  ({ ox = 0, oy = 0, scale = 1 } = {}) =>
  (x, y, z = 0) => [
    ox + (x - y) * 0.866 * scale,
    oy + (x + y) * 0.5 * scale - z * scale,
  ];
export const poly = (points) =>
  "M" + points.map((p) => p.map(r).join(" ")).join("L") + "Z";
// A lit box. Give three tones of one color: top lightest, then left, then right.
export function box(
  at,
  { x = 0, y = 0, z = 0, w, d, h, top, left, right, attrs = "" },
) {
  const p = (a, b, c) => at(x + a, y + b, z + c);
  return (
    `<g ${attrs}>` +
    `<path fill="${left}" d="${poly([p(0, d, 0), p(w, d, 0), p(w, d, h), p(0, d, h)])}"/>` +
    `<path fill="${right}" d="${poly([p(w, 0, 0), p(w, d, 0), p(w, d, h), p(w, 0, h)])}"/>` +
    `<path fill="${top}" d="${poly([p(0, 0, h), p(w, 0, h), p(w, d, h), p(0, d, h)])}"/></g>`
  );
}

// --- plants and cut paper ----------------------------------------------------
// One leaf from its stem point. bend curves the tip.
export function leaf({ x, y, length, width, angle = 0, bend = 0 }) {
  const a = (angle * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  const p = (u, v) => `${r(x + u * c - v * s)} ${r(y + u * s + v * c)}`;
  return `M${p(0, 0)}C${p(length * 0.3, -width)} ${p(length * 0.75, -width * 0.8 + bend)} ${p(length, bend)}C${p(length * 0.7, width * 0.75 + bend)} ${p(length * 0.3, width)} ${p(0, 0)}Z`;
}
// An irregular rounded shape: pebble, petal, stain, hand-cut circle.
export function blob({ x, y, rx, ry = rx, seed = 1, wobble = 0.12, points = 9 }) {
  const rnd = random(seed);
  return smooth(
    Array.from({ length: points }, (_, i) => {
      const a = (i / points) * Math.PI * 2,
        k = 1 + (rnd() * 2 - 1) * wobble;
      return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
    }),
    { close: true, tension: 1 },
  );
}

// --- surface -----------------------------------------------------------------
// Put the returned string in <defs>. Draw the shape again on top with filter="url(#id)".
// Fine grain makes a flat color look printed. Keep opacity between .04 and .18.
export const grain = (id, { opacity = 0.1, size = 0.8, seed = 2 } = {}) =>
  `<filter id="${esc(id)}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${size}" numOctaves="2" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacity * 2} ${-opacity * 0.5}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
// Engraved shading. Use as fill="url(#id)" over the shadow side of a shape.
export const hatch = (id, { gap = 6, angle = 45, color, weight = 1.2 }) =>
  `<pattern id="${esc(id)}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><path d="M0 0H${gap}" stroke="${color}" stroke-width="${weight}"/></pattern>`;
// Printed dots that shrink across the area. Returns circles as one path.
export function halftone({ x, y, w, h, gap = 9, from = 4, to = 0.4, angle = 0 }) {
  let d = "";
  const a = (angle * Math.PI) / 180;
  for (let j = 0, row = 0; j <= h; j += gap * 0.86, row++)
    for (let i = row % 2 ? gap / 2 : 0; i <= w; i += gap) {
      const t = Math.max(
        0,
        Math.min(1, (i / w) * Math.cos(a) + (j / h) * Math.sin(a)),
      );
      const k = r(from + (to - from) * t);
      if (k > 0.3)
        d += `M${r(x + i - k)} ${r(y + j)}a${k} ${k} 0 1 0 ${k * 2} 0a${k} ${k} 0 1 0 ${-k * 2} 0`;
    }
  return d;
}
// A torn ticket or receipt edge along the bottom of a w by h sheet.
export function ticket({ w, h, tooth = 10, depth = 6 }) {
  const n = Math.round(w / tooth),
    t = w / n;
  let d = `M0 0H${w}V${h - depth}`;
  for (let i = n; i > 0; i--) d += `L${r((i - 0.5) * t)} ${h}L${r((i - 1) * t)} ${h - depth}`;
  return d + "Z";
}
// Wrap a picture. label is read aloud. Use label:"" for pure decoration.
// Clicks pass through to whatever sits underneath unless live is true.
export const picture = (
  { w, h, label = "", attrs = "", defs = "", live = false },
  body,
) =>
  `<svg viewBox="0 0 ${w} ${h}" ${live ? "" : 'pointer-events="none" '}${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true" focusable="false"'} ${attrs}>${defs ? `<defs>${defs}</defs>` : ""}${body}</svg>`;

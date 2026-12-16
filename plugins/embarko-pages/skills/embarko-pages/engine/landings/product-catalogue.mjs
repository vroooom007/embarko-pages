// A small brush maker keeps its catalogue by talking to its AI.
// The page's own idea: every product carries a paper tag. Ask for a change and the tags turn over, in the catalogue people open.
// The brushes are the sample. The page is about making a product catalogue with AI and putting it on Embarko.
// All brushes are drawn in millimetres, so the size picture is true.
import assert from "node:assert/strict";
import { random, smooth } from "../kit/art.mjs";
import { words, stage, win, phone, chat, work, cells, asks, logo, soft } from "../kit/house.mjs";

/* ---- the brushes, hanging, one unit to the millimetre ---- */
const r = (n) => Math.round(n * 10) / 10;
// Hair by hair. list: [x, y, angle in degrees (90 is down), length]. Tones run dark to light.
function hair(list, tones, { seed = 3, weight = 0.8, bend = 3, stray = 7 } = {}) {
  const rnd = random(seed), d = tones.map(() => "");
  list.forEach(([x, y, a, l], i) => {
    const t = ((a + (rnd() - 0.5) * stray) * Math.PI) / 180, len = l * (0.93 + rnd() * 0.1), c = (rnd() - 0.5) * bend;
    const tone = Math.min(tones.length - 1, Math.floor(((i / list.length) * 0.55 + rnd() * 0.45) * tones.length));
    d[tone] += `M${r(x)} ${r(y)}q${r(Math.cos(t) * len * 0.5 - Math.sin(t) * c)} ${r(Math.sin(t) * len * 0.5 + Math.cos(t) * c)} ${r(Math.cos(t) * len)} ${r(Math.sin(t) * len)}`;
  });
  return d.map((p, i) => `<path fill="none" stroke="${tones[i]}" stroke-width="${weight}" stroke-linecap="round" d="${p}"/>`).join("");
}
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i));
// A turned handle: half widths down its length, mirrored around cx.
const turned = (cx, rows) => smooth([...rows.map(([y, w]) => [cx - w, y]), ...[...rows].reverse().map(([y, w]) => [cx + w, y])], { close: true, tension: 0.9 });
const wood = (d, extra = "") => `<path fill="url(#pc-w)" d="${d}"/>${extra}`;
const eye = (x, y, s = 2.6) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#5b3717"/><path fill="none" stroke="#b5321c" stroke-width="1.7" d="M${x} ${y}C${x - 5} ${y - 6} ${x - 3} 1 ${x} 0C${x + 3} 1 ${x + 5} ${y - 6} ${x} ${y}"/>`;
const grain = (x, y, w, h, n, seed) => { const rnd = random(seed); return `<path fill="none" stroke="#8a5527" stroke-opacity=".28" stroke-width=".7" d="${many(n, (t) => `M${r(x + w * t)} ${r(y + rnd() * 8)}q${r(rnd() * 3 - 1.5)} ${r(h / 2)} 0 ${r(h * (0.75 + rnd() * 0.2))}`).join("")}"/>`; };
const cream = ["#b89a62", "#d9bf8a", "#efdcb0", "#fbf0d2"], brown = ["#3d2413", "#6a4123", "#94623a", "#c08c5a"], black = ["#17130f", "#2c241d", "#4a3d31", "#766251"], straw = ["#a9741f", "#cf9a35", "#e8bd5b", "#f7dd92"];
const scatter = (n, seed, f) => { const rnd = random(seed); return Array.from({ length: n }, (_, i) => f(rnd, i / n)); };

const art = {
  dish: [86, 250, () => {
    const c = [43, 205];
    return hair(scatter(520, 4, (q) => { const a = q() * 360, s = (a * Math.PI) / 180; return [c[0] + Math.cos(s) * 22, c[1] + Math.sin(s) * 22, a, 20]; }), cream, { seed: 5 }) +
      wood(turned(43, [[9, 4.5], [16, 7], [40, 8.5], [80, 6.5], [120, 6], [150, 8], [172, 10], [184, 10]])) + `<path fill="#274f9c" d="${turned(43, [[8.6, 4.6], [15, 7.1], [30, 8.4], [44, 8.5]])}"/><path fill="#fff" opacity=".28" d="M37.5 16q-2 14 0 26h2.4q-1.6-12 0-26z"/>` +
      `<circle cx="43" cy="205" r="29" fill="url(#pc-w)"/><circle cx="43" cy="205" r="22" fill="none" stroke="#8a5527" stroke-opacity=".4"/><path fill="none" stroke="#8a5527" stroke-opacity=".3" stroke-width=".8" d="M20 197q22-8 46 0M16 206q26-7 54 0M20 216q22-6 46 0"/><circle cx="43" cy="205" r="4" fill="#d9d4c7" stroke="#7d776a"/>` + eye(43, 17);
  }],
  bottle: [58, 335, () => {
    const wire = (p) => "M29 26" + many(34, (t) => `L${r(29 + Math.sin(t * 40 + p) * 2.4)} ${r(26 + t * 296)}`).join("");
    return `<path fill="none" stroke="#8d918f" stroke-width="3" d="M29 28C14 22 16 1 29 1s15 21 0 27"/><path fill="none" stroke="#7d8280" stroke-width="2.2" d="${wire(0)}"/><path fill="none" stroke="#cfd3d0" stroke-width="1.7" d="${wire(3.1)}"/>` +
      hair(scatter(900, 8, (q) => { const t = q(), side = q() > 0.5 ? 1 : -1, w = 25 * Math.min(1, 0.55 + t * 2) * (t > 0.9 ? 1.02 - (t - 0.9) * 3 : 1); return [29, 148 + t * 168, side > 0 ? 12 + q() * 12 : 168 - q() * 12, w * (0.55 + q() * 0.45)]; }), cream, { seed: 9, weight: 0.7, bend: 4 }) + hair(scatter(90, 2, (q) => [29, 314, 40 + q() * 100, 19]), cream, { seed: 12, weight: 0.7 });
  }],
  pastry: [56, 210, () => hair(scatter(420, 6, (q) => { const t = q(); return [8 + t * 40, 136, 96 - t * 12, 70]; }), cream, { seed: 7 }) +
    wood("M22 14Q28 5 34 14C37 44 33 70 37 92C40 104 50 108 50 120V140H6V120C6 108 16 104 19 92C23 70 19 44 22 14Z", grain(11, 106, 34, 24, 8, 3)) +
    `<path fill="#b5321c" d="M5.4 122h45.200v13H5.400z"/><path stroke="#7c1e0e" stroke-width=".8" d="M5.400 125.200h45.200M5.400 128.500h45.200M5.400 131.800h45.200"/><path stroke="#e4765f" stroke-width=".7" d="M8 123.700h20M8 127h18M8 130.300h20"/>` + eye(28, 20)],
  mushroom: [46, 118, () => hair(scatter(330, 3, (q) => { const t = q(); return [9 + t * 28, 76, 104 - t * 28, 37]; }), brown, { seed: 2 }) +
    wood(turned(23, [[9, 4], [15, 8], [30, 12], [44, 10], [56, 12], [66, 17], [78, 18], [83, 16]]), grain(13, 22, 20, 52, 5, 8)) + `<path stroke="#8a5527" stroke-opacity=".5" fill="none" d="M6.500 70q16 4 33 0"/>` + eye(23, 17, 2.2)],
  whisk: [128, 375, () => hair(scatter(620, 5, (q) => { const t = q(); return [47 + t * 34, 128, 101 - t * 22, 240]; }), straw, { seed: 4, weight: 1.1, bend: 10 }) +
    `<path fill="#d3a041" d="M50 14Q64 4 78 14L82 140H46Z"/>` + hair(scatter(90, 9, (q) => { const t = q(); return [50 + t * 28, 12 + q() * 6, 91 - t * 2, 122]; }), straw, { seed: 3, weight: 1, bend: 1, stray: 1 }) +
    [[36, 5], [80, 5], [124, 9]].map(([y, n]) => `<path fill="none" stroke="#8d2413" stroke-width="3.400" d="${many(n, (_, i) => `M${r(48.500 - y / 60)} ${y + i * 3.200}q15 4 ${r(31 + y / 30)} 0`).join("")}"/><path fill="none" stroke="#d4563c" stroke-width="1.100" d="${many(n, (_, i) => `M${r(50 - y / 60)} ${y - 0.600 + i * 3.200}q9 3 18 1.600`).join("")}"/>`).join("") +
    `<path fill="none" stroke="#8d2413" stroke-width="1.600" d="M34 206q30 10 60 0M31 214q33 10 66 0"/>` + eye(64, 20)],
  clothes: [78, 222, () => hair(scatter(700, 8, (q) => { const a = q() * Math.PI * 2; return [39 + Math.cos(a) * 24, 128 + Math.sin(a) * 78, (Math.atan2(Math.sin(a) * 0.800, Math.cos(a)) * 180) / Math.PI, 14]; }), black, { seed: 6 }) +
    wood("M39 43C61 43 69 74 69 128S61 213 39 213S9 182 9 128S17 43 39 43Z", grain(18, 66, 42, 118, 9, 4)) + `<path fill="none" stroke="#fff3d8" stroke-opacity=".550" stroke-width="2.500" stroke-linecap="round" d="M16 112C17 80 24 58 35 50"/><path fill="none" stroke="#6b3a1c" stroke-width="7" d="M39 66C24 40 30 4 39 4S54 40 39 66"/><path fill="none" stroke="#a56a3c" stroke-width="1.500" d="M36 58C27 38 31 8 38 5"/><circle cx="39" cy="64" r="5" fill="#d8ac4a" stroke="#8b6a1f"/>`],
  bench: [92, 330, () => hair(scatter(760, 7, (q) => { const t = q(); return [34, 142 + t * 178, -5 + t * 10, 50]; }), brown, { seed: 8 }) +
    wood("M18 8Q26 3 32 10C36 40 31 70 32 96C33 116 40 124 40 142V318Q40 326 30 326Q18 324 17 300V150C17 120 10 110 11 84C12 54 14 28 18 8Z", grain(18, 150, 18, 160, 5, 6)) +
    `<path fill="#b5321c" d="M18 8Q26 3 32 10C34.500 28 33.500 44 32.600 60H12.800C13.800 40 15.600 22 18 8Z"/><path fill="#fff" opacity=".25" d="M18.500 14q-2.500 20-3.200 42h3q.5-22 3-42z"/><path stroke="#8a5527" stroke-opacity=".5" d="M34.500 148v170"/>` + eye(25, 17)],
  cobweb: [196, 520, () => hair(scatter(260, 11, (q) => { const a = q() * 360; return [98, 424, a, 92]; }), black, { seed: 4, weight: 0.900, bend: 8 }) + wood("M91 12Q98 4 105 12V424H91Z") + `<path fill="#e8ab1e" d="M91 12Q98 4 105 12V92H91Z"/><path fill="#fff" opacity=".35" d="M93 16h2.600v74H93z"/>` +
    `<circle cx="98" cy="424" r="16" fill="#17130f"/>` + hair(scatter(1300, 12, (q) => { const a = q() * 360, s = (a * Math.PI) / 180, d = Math.sqrt(q()) * 34; return [98 + Math.cos(s) * d, 424 + Math.sin(s) * d, a, 92 - d]; }), black, { seed: 14, weight: 0.900, bend: 9 }) + eye(98, 20)],
  radiator: [64, 640, () => hair(scatter(900, 13, (q) => { const t = q(), s = q() > 0.5; return [32, 340 + t * 282, s ? 14 + q() * 14 : 166 - q() * 14, (29 - t * 11) * (0.600 + q() * 0.400)]; }), brown, { seed: 5 }) + hair(scatter(60, 3, (q) => [32, 618, 45 + q() * 90, 17]), brown, { seed: 6 }) +
    wood("M24 12Q32 3 40 12C42 60 38 110 38 170V330Q37 350 35 356V600Q32 608 29 600V356Q27 350 26 330V170C26 110 22 60 24 12Z", grain(28, 110, 8, 220, 3, 7)) + `<path fill="#274f9c" d="M24 12Q32 3 40 12C41 40 40 66 39.200 92H24.800C24 66 23 40 24 12Z"/><path fill="#fff" opacity=".28" d="M27 16q-1 36 .6 72h2.600q-1.600-36-.6-72z"/>` + eye(32, 20)],
};
const sprite = `<svg class="pc-sprite" aria-hidden="true" width="0" height="0"><defs><linearGradient id="pc-w" x1="0" x2="1"><stop offset="0" stop-color="#f0c48c"/><stop offset=".35" stop-color="#e0a767"/><stop offset=".75" stop-color="#c58645"/><stop offset="1" stop-color="#9a6230"/></linearGradient></defs>${Object.entries(art).map(([k, [w, h, f]]) => `<symbol id="pc-${k}" viewBox="0 0 ${w} ${h}">${f()}</symbol>`).join("")}</svg>`;
// label only where the brush itself is the information. Width and height follow --k, pixels per millimetre.
const brush = (k, { cls = "", label = "" } = {}) => `<svg class="pc-b ${cls}" viewBox="0 0 ${art[k][0]} ${art[k][1]}" style="--w:${art[k][0]};--h:${art[k][1]}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><use href="#pc-${k}"/></svg>`;

/* ---- the catalogue ---- */
const range = {
  bottle: { n: "Bottle brush", de: "Flaschenbürste", p: 14, size: "34 cm long, 6 cm across", made: "Tampico fibre on steel wire", use: "Bottles, jugs and tall vases. Bend the wire and it reaches the shoulders.", c: "#f6c9bd" },
  dish: { n: "Dish brush", de: "Spülbürste", p: 12, size: "25 cm long", made: "Beech and tampico fibre", use: "Plates and pans. The head comes off, so you only replace the part that wears out.", c: "#f4d58a" },
  pastry: { n: "Pastry brush", de: "Backpinsel", p: 11, size: "21 cm long", made: "Beech, linen thread and soft bristle", use: "Egg wash and melted butter. Soft enough for raw dough.", c: "#bcd5ee" },
  mushroom: { n: "Mushroom brush", de: "Pilzbürste", p: 8, size: "12 cm long", made: "Beech and horsehair", use: "Takes the soil off mushrooms without a drop of water.", c: "#cfdcae" },
  whisk: { n: "Hearth whisk", de: "Kaminbesen", p: 24, size: "38 cm long", made: "Broomcorn, bound by hand", use: "Ash, crumbs and the corners of stairs.", c: "#b9dccb" },
  bench: { n: "Bench brush", de: "Handfeger", p: 19, size: "33 cm long", made: "Beech and horsehair", use: "Sweeps flour off a table or shavings off a workbench.", c: "#f1d9a9" },
  clothes: { n: "Coat brush", de: "Kleiderbürste", p: 28, size: "22 cm long", made: "Pear wood and black bristle", use: "Wool coats and felt hats. Brush with the nap, then against it.", c: "#e6c3d2" },
  cobweb: { n: "Cobweb brush", de: "Spinnenbesen", p: 38, size: "52 cm, fits a broom pole", made: "Beech and goat hair", use: "High corners and lampshades, without the ladder.", c: "#c9c6ec" },
};
for (const b of Object.values(range)) b.c = soft(b.c, 0.935, 0.032);
const address = "thistle-row.embarko.app";
const tag = (name, price, k = "") => `<span class="pc-tag"${k ? ` data-tag="${k}"` : ""}><b>${name}</b><span>${price}</span></span>`;
const peg = (k, { out = false, cls = "", step = 0 } = {}) => `<li class="${cls}"><i class="pc-peg" aria-hidden="true"></i><div class="pc-hang"${step ? ` data-step="${step}"` : ""}>${brush(k)}${tag((range[k] ?? { n: "Radiator brush" }).n, out ? "Back in May" : "$" + (range[k]?.p ?? 22), k)}</div></li>`;
const wall = ["whisk", "bottle", "cobweb", "pastry", "dish", "mushroom", "clothes"];
const shop = (note) => `<p class="pc-name"><b>Thistle Row</b><span>${note}</span></p>`;
const says = {
  sold: { chip: "Sold out until May", me: "The bottle brush is sold out until May. Show that.", ai: "Done. The bottle brush now says “Back in May”, and people can still read about it." },
  price: { chip: "Up by a dollar", me: "Beech costs more now. Put every price up by a dollar.", ai: "Done. Every price is up by a dollar, at the same link." },
  german: { chip: "Add German", me: "Our Berlin shop wants the names in German.", ai: "Done. These are the German names. People can switch back to English." },
};
const chips = `<fieldset class="pc-ask" data-choice><legend>Ask for something else</legend>${Object.entries(says).map(([k, s], i) => `<label><input type="radio" name="ask" value="${k}"${i ? "" : " checked"}><span>${s.chip}</span></label>`).join("")}</fieldset>`;
const heroChat = chat({ ai: "Claude", title: "Thistle Row catalogue", cls: "is-slim pc-talk", messages: [{ me: says.sold.me }, { ai: says.sold.ai }] })
  .replace('<li class="eb-it">', '<li class="eb-it" data-result>').replace('<div class="eb-box"', chips + '<div class="eb-box"');

/* a photo somebody took on the workbench with a phone */
const snap = (k, turn, ground, scale = 0.62) => { const [w, h] = art[k]; return `<svg viewBox="0 0 160 120" aria-hidden="true"><path fill="${ground}" d="M0 0h160v120H0z"/><path stroke="#000" stroke-opacity=".12" stroke-width="1.500" d="M0 31h160M0 74h160"/><g transform="translate(80 60) rotate(${turn}) scale(${scale}) translate(${-w / 2} ${-h / 2})"><g opacity=".28" transform="translate(6 7)"><use href="#pc-${k}" width="${w}" height="${h}" style="filter:brightness(0)"/></g><use href="#pc-${k}" width="${w}" height="${h}"/></g></svg>`; };
const cover = `<svg viewBox="0 0 120 90" aria-hidden="true"><path fill="#a5cdbb" d="M0 0h120v90H0z"/><path fill="#d79f5f" d="M0 8h120v6H0z"/>${[["pastry", 12], ["dish", 46], ["mushroom", 88]].map(([k, x]) => `<use href="#pc-${k}" x="${x}" y="11" width="${art[k][0] * 0.3}" height="${art[k][1] * 0.3}"/>`).join("")}</svg>`;

/* the printed catalogue from last spring, with corrections stuck on */
const item = (k, price, fix = "", kind = "") => `<li class="${kind}"><div>${brush(k)}</div><b>${range[k].n}</b><span class="pc-was">${price}</span>${fix ? `<em>${fix}</em>` : ""}</li>`;

const detail = (k, i) => { const b = range[k]; return `<article data-show="${k}"${i ? " hidden" : ""} style="--c:${b.c}"><div class="pc-pic">${brush(k, { label: b.n + ", hanging up" })}</div><div class="pc-about"><h3>${b.n}</h3><p class="pc-price">$${b.p}</p><p>${b.use}</p><dl><div><dt>Size</dt><dd>${b.size}</dd></div><div><dt>Made of</dt><dd>${b.made}</dd></div><div><dt>In stock</dt><dd>${k === "bottle" ? "Back in May" : "Yes"}</dd></div></dl></div></article>`; };
const shown = ["dish", "bottle", "pastry", "mushroom", "whisk", "bench", "clothes", "cobweb"];

/* ---- three other catalogues, so nobody thinks this is about brushes ---- */
const tiles = (() => {
  const rnd = random(21), T = 74;
  const one = (x, y) => { const t = Math.floor(rnd() * 4) * 90, v = r(rnd() * 0.16); return `<g transform="translate(${x * T} ${y * T}) rotate(${t} 37 37)"><path fill="#f6f1e6" d="M1 1h72v72H1z"/><path fill="#3f6f9f" d="M1 1h36A36 36 0 0 1 1 37zM73 73H37a36 36 0 0 1 36-36z"/><path fill="none" stroke="#3f6f9f" stroke-width="5" d="M55 1A54 54 0 0 1 1 55M19 73A54 54 0 0 1 73 19"/><path fill="#e0a64c" d="M37 29l8 8-8 8-8-8z"/><path fill="#16304a" opacity="${v}" d="M1 1h72v72H1z"/><path fill="none" stroke="#fff" stroke-opacity=".55" d="M2 72V2h70"/></g>`; };
  return `<svg viewBox="0 0 296 222" aria-hidden="true"><path fill="#d5ccba" d="M0 0h296v222H0z"/>${many(12, (_, i) => one(i % 4, Math.floor(i / 4))).join("")}</svg>`;
})();
const jar = (id, dark, mid, light, lid) => { const rnd = random(id.length * 7 + 3); return `<svg viewBox="0 0 74 92" aria-hidden="true"><defs><linearGradient id="pc-j-${id}" x1="0" x2="1"><stop offset="0" stop-color="${dark}"/><stop offset=".3" stop-color="${light}"/><stop offset=".65" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><ellipse cx="37" cy="88" rx="30" ry="3.500" fill="#3a2a1a" opacity=".2"/><path fill="url(#pc-j-${id})" d="M12 22h50q6 4 6 12v42q0 11-11 11H17Q6 87 6 76V34q0-8 6-12z"/>${many(16, () => `<circle cx="${r(12 + rnd() * 50)}" cy="${r(28 + rnd() * 54)}" r="${r(1 + rnd() * 1.800)}" fill="${dark}" opacity=".45"/>`).join("")}<path fill="#fffaf0" d="M6 43h62v29H6z"/><path fill="#1a1916" opacity=".06" d="M54 43h14v29H54zM6 43h5v29H6z"/><circle cx="37" cy="54" r="6" fill="${mid}"/><path fill="none" stroke="#5c7a45" stroke-width="1.700" stroke-linecap="round" d="M37 48q1-4 5-5"/><path stroke="#1a1916" stroke-opacity=".55" stroke-width="1.500" d="M24 65h26"/><path fill="#fff" opacity=".4" d="M12 28q-2 3-2 8v6h3.500v-14zM10 73h3.500v8q-3.500-2-3.500-6z"/><path fill="${lid}" d="M11 7q0-4 4-4h44q4 0 4 4v13H11z"/><path fill="#fff" opacity=".35" d="M17 3h6v17h-6z"/><path stroke="#1a1916" stroke-opacity=".2" d="M11 16.500h52"/></svg>`; };
const bolt = `<svg viewBox="0 0 264 118" aria-hidden="true"><defs><linearGradient id="pc-st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d979d"/><stop offset=".28" stop-color="#eef2f3"/><stop offset=".6" stop-color="#b4bdc2"/><stop offset="1" stop-color="#6d777d"/></linearGradient></defs><path fill="url(#pc-st)" d="M30 17h26v58H30l-5-7V24z"/><path stroke="#5d676d" stroke-opacity=".6" d="M25.500 32H56M25.500 60H56"/><path fill="url(#pc-st)" d="M56 29h178l7 6v22l-7 6H56z"/><g stroke="#59636a" stroke-width="1.300" opacity=".75">${many(29, (_, i) => `<path d="M${118 + i * 4.100} 29l-3 34"/>`).join("")}</g><g stroke="#3f6f9f" stroke-width="1.300" fill="none"><path d="M56 70v30M241 62v38M56 94h185"/><path d="M63 90l-7 4 7 4M234 90l7 4-7 4"/></g></svg>`;
const kinds = [
  { title: "Tiles, priced by the wall", line: "Buyers type in their wall and see how many to order.", address: "low-field-tiles.embarko.app", app: `<div class="pc-k"><b class="pc-kt">Low Field Tiles</b>${tiles}<p class="pc-kn"><b>Harbour, 20 cm</b><span>$64 a m²</span></p><p class="pc-kf"><span>Your wall</span><b>4 m²</b></p><p class="pc-kr"><span>You need</span><b>100 tiles, $256</b></p><span class="pc-kb">Ask for a sample</span></div>` },
  { title: "Jars, with what’s in them", line: "Allergens and case sizes sit beside every price.", address: "plum-street.embarko.app", app: `<div class="pc-k"><b class="pc-kt">Plum Street Preserves</b><ul class="pc-kj">${[["plum", "Damson jam", "Contains no allergens", "Case of 12, $54", "#4a1230", "#8a2a55", "#b9507c", "#d9b25e"], ["piccalilli", "Piccalilli", "Contains mustard", "Case of 12, $58", "#b07a12", "#dba22c", "#f2cc62", "#4f6f52"], ["chutney", "Tomato chutney", "Contains celery", "Case of 6, $31", "#7d2413", "#b8452b", "#da7456", "#d9b25e"]].map(([id, n, has, box, ...c]) => `<li>${jar(id, ...c)}<span><b>${n}</b><small>${has}</small><small>${box}</small></span></li>`).join("")}</ul><span class="pc-kb">Start an order</span></div>` },
  { title: "Parts, found by number", line: "One drawing, with the price and stock for each length.", address: "keld-fixings.embarko.app", app: `<div class="pc-k"><b class="pc-kt">Keld Fixings</b><p class="pc-kf"><span>Search</span><b>KF-08</b></p><div class="pc-kd">${bolt}<span>Length</span></div><p class="pc-kn"><b>M8 hex bolt, steel</b></p><table><caption class="eb-sr">M8 bolts by length</caption><thead><tr><th scope="col">Part</th><th scope="col">Length</th><th scope="col">Each</th><th scope="col">In stock</th></tr></thead><tbody>${[["KF-0830", "30 mm", "$0.28", "940"], ["KF-0840", "40 mm", "$0.32", "1,200"], ["KF-0850", "50 mm", "$0.37", "None"], ["KF-0860", "60 mm", "$0.41", "310"]].map((l) => `<tr><th scope="row">${l[0]}</th>${l.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` },
];
// Garden pots, also in millimetres. Half widths down the height, like the brush handles.
const pots = [
  ["Olive jar", 560, 320, "#b9694a", "#e0a07c", "#7d3d26", [[6, 82], [26, 88], [44, 74], [70, 82], [170, 142], [280, 154], [400, 128], [500, 92], [552, 80]]],
  ["Long tom", 400, 250, "#8fae9d", "#c6d9cc", "#567766", [[4, 112], [40, 116], [46, 104], [200, 92], [390, 76]]],
  ["Classic", 290, 320, "#c8775a", "#e9ab8d", "#8a4730", [[4, 152], [58, 154], [62, 138], [180, 118], [284, 98]]],
  ["Herb pot", 150, 170, "#e9e3d5", "#fffdf7", "#b3aa95", [[4, 78], [34, 80], [38, 70], [146, 54]]],
];
const pot = ([n, h, w, mid, light, dark, rows], i) => { const d = smooth([...rows.map(([y, v]) => [w / 2 - v, y]), ...[...rows].reverse().map(([y, v]) => [w / 2 + v, y])], { close: true, tension: 0.35 }), top = rows[0][1]; return `<li><svg class="pc-b" viewBox="0 0 ${w} ${h}" style="--w:${w};--h:${h}" aria-hidden="true"><defs><linearGradient id="pc-p${i}" x1="0" x2="1"><stop offset="0" stop-color="${mid}"/><stop offset=".28" stop-color="${light}"/><stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><path fill="url(#pc-p${i})" d="${d}"/><ellipse cx="${w / 2}" cy="${rows[0][0] + 5}" rx="${top - 3}" ry="${r(top * 0.1)}" fill="${dark}"/><ellipse cx="${w / 2}" cy="${rows[0][0] + 9}" rx="${top - 14}" ry="${r(top * 0.065)}" fill="#3a2a1c" opacity=".55"/></svg><span>${n}</span></li>`; };
const lineup = `<div class="pc-line"><ol aria-hidden="true">${[50, 40, 30, 20, 10].map((n) => `<li style="--n:${n}">${n} cm</li>`).join("")}</ol><ul>${pots.map(pot).join("")}<li class="is-mug"><svg class="pc-b" viewBox="0 0 120 95" style="--w:120;--h:95" aria-hidden="true"><path fill="none" stroke="#cfd6d8" stroke-width="10" d="M82 24c30-6 34 44 0 42"/><path fill="#dde4e6" d="M4 5h80v76q0 14-14 14H18Q4 95 4 81Z"/><path fill="#bac4c8" d="M66 5h18v76q0 14-14 14h-12q8-4 8-16z"/><ellipse cx="44" cy="6" rx="40" ry="5" fill="#b9c2c5"/></svg><span>A mug</span></li></ul></div>`;

const row = (k, each, n, sum) => `<tr><th scope="row"><div><i style="--c:${range[k].c}">${brush(k)}</i>${range[k].n}</div></th><td>${each}</td><td><b>${n}</b></td><td>${sum}</td></tr>`;

export default {
  title: "Make a product catalogue with AI and share it",
  description: "Give your AI your photos and price list. It makes the product catalogue, Embarko puts it live at one link, and you update it by asking.",
  subject: "product catalogue", name: "Thistle Row", address, access: "public",
  make: "Show every product with its photo, size, price and whether it is in stock. Group them the way my customers look for them, and make it easy to use on a phone. Ask me about any photo or price you cannot match. Do not guess a price.",
  palette: ["#83ab97", "#d8b478", "#d6917c"],
  closing: "Make your product catalogue with your AI",
  embarko: ["versions", "data", "schedule", "domain"],
  sample: { rows: "Products, prices and orders", files: "Photos and price lists", next: "Radiator brush, waiting for your yes", job: "Read new prices from our sheet", when: "Mondays, 7:00", domain: "catalogue.example.com", say: {
    access: ["Open to anyone, or only your team", "Send this catalogue to anyone. Keep another one for your team, or behind a password for shops."],
    versions: ["Check a change before customers see it", "Look at a new price on a preview link first. You can put the last version back too."],
    data: ["It keeps your products and photos", "Products, photos and orders are saved on Embarko, with nothing to set up. Or connect your own database."],
    schedule: ["New prices from your sheet every Monday", "Connect your Google Sheet and ask your AI to set this up. It runs even when nobody has the catalogue open."],
  } },
  opened: "both",
  search: {
    phrase: "product catalogue", also: ["online catalogue", "digital catalogue", "price list"],
    asked: ["How do I make a product catalogue online?", "How do I keep prices up to date in my catalogue?", "Can customers order from a catalogue?"],
    found: "Templates and catalogue makers. They start from a blank layout, and most end in a file to send.",
    only: "A catalogue made from photos and a price list by talking to an AI, changed the same way, with the same link.",
    path: "/use-cases/product-catalogue",
  },
  audience: {
    person: "Ruth, 47, owns a workshop with six people that makes about 120 products and sells them to sixty shops, plus anyone who writes in. She looks after the catalogue herself, after the orders are packed. She uses ChatGPT for emails to customers and has never made anything else with it.",
    today: "Prices sit in a spreadsheet, photos on her phone. Once a year she, or a designer she pays, lays out a PDF. She emails it to every shop. When something changes she writes another email, or waits for next year's.",
    pain: "It is June. A shop orders ten at last year's price, from a PDF she sent in March. She honors it and loses the difference, or writes the awkward email. Fixing the PDF means opening the layout file, so it waits again.",
    words: ["Is this still the right price?", "Can you send me your latest catalogue?", "I have to redo the whole PDF for one price", "The only person who can change it is our designer", "easiest way to make a product catalogue from a spreadsheet"],
    wants: "One catalogue that is always right, that she can fix in a minute between two parcels, and that looks good enough to send to a shop she has never met.",
    doubts: "That the AI gets a price wrong in front of a customer. That it looks cheap. That she must type all 120 products in again, learn another program or give up the printed one her older customers ask for.",
  },
  vision: {
    visitor: "Someone who runs a small maker or wholesaler with twenty to a few hundred products, and looks after the catalogue between everything else.",
    arrives: "From a search for a way to make an online catalogue, or because a customer ordered at an old price. They have not heard of Embarko.",
    before: "A designed PDF that goes out once a year, or a catalogue platform only one person knows how to change. Prices move in spring and the old file keeps being forwarded.",
    promise: "A new, easier way to do the catalogue: your AI makes it from your photos and price list, and one sentence updates it at the link your customers already have.",
    learned: "Catalogue tools explain import from a spreadsheet, sharing by link, updating after publishing and ordering, and they name the industries they serve. Several now offer a live link too, so a live link alone is no reason to move. Sellers describe PDFs they cannot call back, catalogues with the prices taken out, and waiting on a designer. What nobody shows is the work itself. So this page shows the asking, the questions it asks back, the check before customers see a price, and three other trades.",
    world: "A brush maker's catalogue, seen in a browser: a pale chalk green wall, beech handles dipped in red, blue and yellow, paper tags on red string. Around it, white page and soft blurred light in mint, straw and brick.",
    signature: "Every product carries a paper tag, and the tags turn over when somebody asks for a change. The wall comes back later with an empty peg. A price changes and the new product arrives, at a preview link, then at the live one.",
    rejected: ["The corrected proof: one printed spread covered in pen marks that clean themselves up as you scroll. It put the old way in the first screen and never showed a catalogue anyone would want.", "One product followed everywhere, from the photo to the shop counter to the buyer's phone. A lovely story about one thing, but it read as a product page, not as a catalogue of many."],
  },
  answers: [
    ["What is this, for someone who sells things?", "top"], ["Do I have to learn another tool to change it?", "top"], ["What is wrong with the PDF I send now?", "old"], ["My catalogue is in a platform already. Why move?", "old"],
    ["What do I have to give it?", "how"], ["What if my photos and prices are a mess?", "how"], ["What will my customer see?", "see"], ["I don’t sell brushes. Does it suit what I sell?", "kinds"], ["Can they tell how big a thing is?", "can"],
    ["Can shops order from it, at their own prices?", "can"], ["Can I still have a printed one?", "can"], ["What happens when I make something new?", "new"], ["Can someone else on my team change it?", "new"],
    ["What is Embarko and what does it do for me?", "embarko"], ["What would I ask for next?", "next"], ["Can people pay in it, or do I need a shop?", "questions"], ["Will it get my prices right?", "questions"], ["What does it cost?", "questions"],
  ],
  questions: [
    ["My catalogue is in another platform. Do I have to leave it?", "No. Export your products as a spreadsheet or a PDF and give that to your AI. You can keep both until you’re sure."],
    ["Will it get my prices right?", "It works from what you give it, and it can misread an old PDF or a photo. A spreadsheet is safest. Look through the prices before you say yes."],
    ["We have hundreds of products. Is that too many?", "Give it the list as a spreadsheet, and ask for groups and a search. Check a few from each group before you share it. If you have tens of thousands, use software built for that."],
    ["Can people buy from it?", "They can send you an order or a question. Your AI can also connect Stripe for payments. If you need a cart, delivery and returns, use a shop platform and link to it from your catalogue."],
  ],
  html: `<section id="top" class="pc-top">${sprite}
  <div class="pc-head"><h1>A new, easier way to make and update your <em>product catalogue</em></h1><p>Give your AI your photos and price list, and it makes the catalogue. Tell it what changed, and it updates. Embarko keeps it live at one link you share.</p><div>{{action}}<small>Paste it into Claude, ChatGPT or another AI you use.</small></div></div>
  ${stage("page", `${win({ address, who: "Open to anyone", label: "A sample product catalogue, open in a browser", cls: "pc-wall" }, `${shop("24 products")}<ul class="pc-rail" aria-label="Seven brushes in the sample catalogue, each with a paper price tag">${wall.map((k) => peg(k, { out: k === "bottle", cls: "is-" + k })).join("")}</ul>`)}${heroChat}`, { cls: "pc-hero" })}
</section>
<section id="old" class="pc-old">
  ${words({ align: "split", title: "One new price, and your catalogue is out of date", line: "Redo the file and send it to everyone, or wait for the one person who knows the platform." })}
  <div class="pc-then"><div class="pc-book" role="group" aria-label="Last spring’s printed catalogue, with three corrections stuck over it"><ul>${item("whisk", "$22", "$24", "a")}${item("pastry", "$11")}${item("bench", "$19")}${item("bottle", "$12", "Sold out", "b")}</ul><ul>${item("dish", "$12")}${item("clothes", "$25", "$28", "c")}${item("mushroom", "$8")}${item("cobweb", "$38")}</ul></div>
  <div class="pc-post" role="group" aria-label="An email with an order at the old price, and the reply"><p class="pc-from"><b>Seabird Holiday Cottages</b><span>3 June</span></p><p class="pc-about-it">Order from your catalogue</p><p>Ten hearth whisks please, at $22 each. Same address as last time.</p><p>Tom</p><div><b>Your reply</b><p>Hi Tom, I’m sorry, that’s the old price. They went up to $24 in April, so ten would be $240, not $220.</p></div></div></div>
</section>
<section id="how">
  ${words({ title: "Your AI makes the catalogue from your photos and price list", line: "No typing products in again. An old PDF or an export from your platform works too, and it asks about any gaps." })}
  ${work({ cls: "pc-bench", chat: chat({ ai: "Claude", title: "Thistle Row catalogue", messages: [
    { me: "Make our product catalogue. The prices are in the sheet.", pasted: true, step: 1, files: [{ name: "IMG_2217.jpg", picture: snap("pastry", 68, "#c9baa5") }, { name: "IMG_2231.jpg", picture: snap("whisk", 74, "#a9b2ad", 0.4) }, { name: "Prices.xlsx", note: "Spreadsheet" }] },
    { ai: "Here are all 24 products. Two questions: is IMG_2217 the pastry brush, and what does the hearth whisk cost?", step: 2 },
    { me: "Yes, pastry. The whisk is $24. Put it online.", step: 3 },
    { ai: "It’s live. Anyone with the link can open it:", used: "Put it online", link: address, step: 4 }] }),
    app: phone({ address, label: "The catalogue on a phone, as it is made", cls: "pc-hand" }, `<div class="pc-ph"><b>Brushes for the house</b><ul>${["pastry", "whisk", "dish", "mushroom"].map((k) => `<li><i>${brush(k)}</i><span>${k === "pastry" ? '<mark data-to="3">IMG_2217?</mark><span data-from="4">Pastry brush</span>' : range[k].n}</span><span>${k === "whisk" ? '<mark data-to="3">Price?</mark><span data-from="4">$24</span>' : "$" + range[k].p}</span></li>`).join("")}</ul></div>`).replace(address + "</span></div></div></div>", `<b data-where>${address}</b></span></div></div></div>`) })}
</section>
<section id="new" class="pc-new">
  ${words({ align: "split", title: "Change a price or add a product by telling your AI", line: "Check the new price on a preview. Customers see it when you say yes. Anyone you let edit can do it too." })}
  ${work({ side: "right", tone: "stone", cls: "pc-arrive", chat: chat({ ai: "ChatGPT", title: "Catalogue changes", messages: [
    { me: "The bench brush is $20 now. And add this one: radiator brush, 64 cm, $22.", files: [{ name: "IMG_3108.jpg", picture: snap("radiator", 80, "#bcb1a4", 0.22) }], step: 1 },
    { ai: "Both are on a preview for you to check. Shall I put them live?", step: 2 }, { me: "Yes", step: 3 }, { ai: "Done. Your customers see it at the same link.", used: "Updated the app", step: 4 }] }),
    app: win({ address, label: "The sample catalogue, with a new price on the bench brush and a new product on the last peg", cls: "pc-wall pc-live" }, `${shop("<span data-count>25 products</span>")}<ul class="pc-rail" aria-label="Five brushes. The bench brush has a new price and the radiator brush is new.">${peg("bench").replace("$19", "$20").replace('"pc-tag"', '"pc-tag is-news"')}${peg("whisk")}${peg("clothes")}${peg("dish")}${peg("radiator")}</ul>`).replace(address + "<span", `<b data-where>${address}</b><span`) })}
</section>
<section id="see" class="pc-see">
  ${words({ title: "Your customers see every product’s price, size and stock", line: "They open one link, and it’s always the current one. Press a product to try it. Thistle Row is made up." })}
  ${win({ address, who: "Open to anyone", label: "The sample catalogue as a customer sees it", cls: "pc-cat" }, `${shop("Prices updated today")}<div class="pc-two"><div class="pc-detail">${shown.map(detail).join("")}</div><div class="pc-grid" role="group" aria-label="Choose a product">${shown.map((k, i) => `<button type="button" data-pick="${k}" aria-pressed="${!i}"><i style="--c:${range[k].c}">${brush(k)}</i><span>${range[k].n}</span></button>`).join("")}</div></div>`)}
</section>
<section id="kinds" class="pc-kinds">
  ${words({ align: "split", title: "Make one for tiles, food, parts or anything you sell", line: "Tell your AI how your buyers choose, and it builds around that. These are samples too." })}
  <ul class="pc-three" tabindex="0" aria-label="Three more sample catalogues, on phones">${kinds.map((k) => `<li>${stage("own", phone({ address: k.address, label: k.title }, k.app))}<h3>${k.title}</h3><p>${k.line}</p></li>`).join("")}</ul>
</section>
<section id="can" class="pc-can">
  ${words({ title: "Add orders, search and a print version to your catalogue", line: 'Your AI made it, so you can ask it for more. The catalogue can also use <a href="https://embarko.ai/docs/ai">AI that works inside your app</a>.' })}
  ${cells([
    { size: "wide", tone: "stone", title: "Shops order at their own prices", line: "A second catalogue from the same list, behind a password you set. They fill in how many, and the order lands in your Gmail once you connect it.", picture: `${win({ address: "thistle-row-trade.embarko.app", who: "With a password", label: "An order from a shop", cls: "pc-trade" }, `<b class="pc-shop">Harbour Street Hardware</b><table><caption class="eb-sr">The shop’s order</caption><thead><tr><th scope="col">Product</th><th scope="col">Each</th><th scope="col">Quantity</th><th scope="col">Sum</th></tr></thead><tbody>${row("dish", "$6.00", 24, "$144")}${row("pastry", "$5.50", 12, "$66")}${row("clothes", "$13.00", 6, "$78")}${row("whisk", "$12.00", 10, "$120")}</tbody></table><p class="pc-send"><span>Total <b>$408</b></span><span class="pc-btn">Send the order</span></p>`)}<p class="pc-mail">${logo("Gmail")}<span><b>New order, $408</b><small>Harbour Street Hardware, just now</small></span></p>` },
    { size: "third", tone: "stone", title: "Buyers search in their own words", line: "They type what they need, and AI inside the catalogue finds it. There’s no AI key to set up.", picture: phone({ address, label: "Searching the catalogue on a phone", cls: "pc-ask-ph" }, `<div class="pc-find"><p><svg viewBox="0 0 24 24" class="eb-i" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg>clean a tall vase</p><i style="--c:${range.bottle.c}">${brush("bottle")}</i><b>Bottle brush, $14</b><small>34 cm long, so it reaches the bottom. The wire bends.</small></div>`) },
    { size: "third", tone: "stone", title: "Print it from the same list", line: "Laid out for paper, with today’s prices. Ask for it the night before a fair.", picture: `<div class="pc-sheet"><b>Thistle Row, spring fair</b><ul>${["pastry", "dish", "mushroom", "clothes"].map((k) => `<li>${brush(k)}<span>${range[k].n}</span><span>$${range[k].p}</span></li>`).join("")}</ul></div>` },
    { size: "wide", tone: "stone", title: "Show how big each product is", line: "If your list has measurements, your AI can draw everything side by side, to scale. This potter is made up.", picture: win({ address: "north-lane-pots.embarko.app", label: "Four garden pots and a mug side by side, drawn to scale", cls: "pc-size" }, lineup) },
  ])}
</section>
${asks({ title: "More changes to ask your AI for", line: "Copy one to try.", list: ["Hide anything we’ve run out of.", "Make a page for the spring fair with only ten products.", "Read new prices from our Google Sheet every Monday.", "Email me when a shop sends an order."] }).replace('class="eb-asks"', 'class="eb-asks" id="next"')}
{{embarko}}
`,
  css: `
.pc-sprite{position:absolute}.pc-b{width:calc(var(--w)*var(--k,1)*1px);height:calc(var(--h)*var(--k,1)*1px);max-width:none!important;flex:none;overflow:visible}
.pc-top{--accent:#1c7257}
.pc-head{display:grid;gap:26px}.pc-head h1{max-width:24ch}.pc-head>div{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px}.pc-head p{max-width:44rem;margin:0;font-size:var(--t-body);line-height:1.5;color:var(--muted)}
.pc-head small{font-size:14px;color:var(--muted)}
.pc-hero.eb-stage{margin-top:52px;place-items:start;padding:clamp(20px,3.2vw,44px)!important;padding-bottom:clamp(20px,5.4vw,76px)!important}
.pc-name{display:flex;justify-content:space-between;align-items:baseline;gap:16px;font-size:15px;color:var(--muted)}.pc-name b{white-space:nowrap;font-size:20px;font-weight:600;letter-spacing:-.02em;color:var(--text)}
.pc-wall .eb-app{padding:0;background:repeating-linear-gradient(90deg,#2d6a5210 0 1px,#ffffff66 1px 3px,transparent 3px 118px),linear-gradient(180deg,#e6f1ea,#cfe3d8)}.pc-wall .pc-name{padding:18px 28px!important;background:#fff}
.pc-hero .pc-wall{max-width:1010px}.pc-hero .pc-wall .eb-app{min-height:792px}.pc-hero .pc-rail{--k:.92}
.pc-rail{--k:1;position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);align-items:start;padding:20px 20px 0!important}
.pc-rail::before{content:"";position:absolute;left:0;right:0;top:0;height:26px;background:linear-gradient(180deg,#f7dcb3,#e5b981 18%,#d9a56a 78%,#b5834f);box-shadow:0 12px 16px -10px #2b5a4666}
.pc-rail li{position:relative;display:grid;grid-template-columns:max-content;justify-content:center}.pc-rail .pc-b:has([href="#pc-bench"]){margin-left:calc(42px*var(--k))}.pc-top .pc-rail{grid-auto-flow:row;grid-template-columns:1.1fr .9fr 1.45fr 1fr 1fr 1.05fr 1fr}
.pc-peg{position:absolute;top:-14px;left:50%;z-index:2;width:15px;height:15px;margin-left:-7.5px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe6bf,#d6994f 55%,#8a5526);box-shadow:0 5px 6px -1px #4a2a0f70}
.pc-hang{position:relative;display:grid;justify-items:center;margin-top:-8px;transform-origin:50% 0}.pc-hang .pc-b{filter:drop-shadow(10px 12px 7px #1d4a3838)}
.pc-tag{position:relative;display:grid;gap:1px;min-width:108px;margin-top:26px;padding:20px 11px 10px;background:linear-gradient(170deg,#fffef9,#faf4e4);clip-path:polygon(16% 0,84% 0,100% 20px,100% 100%,0 100%,0 20px);text-align:center;font-size:14px;line-height:1.3;color:#2a2620;transition:transform .26s ease-in}
.pc-tag::before{content:"";position:absolute;top:7px;left:50%;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#a9c9bb;box-shadow:0 0 0 2px #d8cbb0}
.pc-hang::after{content:"";position:absolute;left:50%;bottom:var(--tag,59px);z-index:1;width:1.6px;height:44px;margin-left:-1px;background:#c25a44}
.pc-tag b{font-weight:500;white-space:nowrap}.pc-tag>span{font-weight:600;font-size:20px;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap}.pc-tag:is(.is-news,[data-tag=radiator]){background:linear-gradient(170deg,#ffefc4,#fbdc93)}.pc-tag.is-turn{transform:rotateY(90deg)}
.pc-top .eb-chat.pc-talk{position:absolute;right:clamp(16px,3.2vw,44px);bottom:clamp(16px,3.2vw,44px);max-width:490px}
.pc-talk li{transition:opacity .25s}.pc-talk li.is-off{opacity:0}.pc-talk ol{min-height:172px}.pc-ask{display:flex;flex-wrap:wrap;gap:8px;width:calc(100% - 48px);max-width:572px;margin:0 auto 14px;padding:0;border:0;font-size:15px}.pc-ask legend{padding:0 0 8px;font-size:14px;color:#6a665d}.pc-ask label{position:relative;cursor:pointer}.pc-ask input{position:absolute;opacity:0;inset:0}.pc-ask span{display:grid;place-items:center;min-height:44px;padding:0 16px;border-radius:99px;background:#fff;box-shadow:inset 0 0 0 1px #1b1a1730;font-weight:500}.pc-ask input:checked+span{background:#1b1a17;color:#fff}.pc-ask label:hover span{box-shadow:inset 0 0 0 1px #1b1a17}.pc-ask input:focus-visible+span{outline:2px solid #1b1a17;outline-offset:3px}
.pc-then{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(32px,5vw,80px);align-items:center}
.pc-post{padding:32px 34px 34px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px #1a191614,0 34px 70px -34px #3b2b1480;font-size:18px;line-height:1.5}.pc-post>p+p{margin-top:10px}.pc-from{display:flex;justify-content:space-between;gap:16px;padding-bottom:14px!important;border-bottom:1px solid var(--line);font-size:15px;color:var(--muted)}.pc-from b{font-weight:600;color:var(--text)}.pc-post .pc-about-it{margin:22px 0 10px;font-size:22px;font-weight:500;letter-spacing:-.02em;line-height:1.2}.pc-post div{margin-top:26px;padding:20px 22px 22px;border-radius:12px;background:#f5f1e8}.pc-post div b{font-size:15px;font-weight:600}.pc-post div p{margin-top:4px}
.pc-book{--k:.46;display:grid;grid-template-columns:1fr 1fr;rotate:-1.4deg;margin-left:8px;box-shadow:0 0 0 1px #2a262014,0 50px 80px -40px #3b2b1499,0 4px 0 -1px #fff,0 5px 0 #d9d0bd,0 9px 0 -1px #fff,0 10px 0 #d9d0bd;font-family:var(--v7-literata),Georgia,serif;font-size:16px;color:#2a2620}
.pc-book ul{display:grid;grid-template-columns:1fr 1fr;gap:26px clamp(10px,1.2vw,18px);padding:38px clamp(18px,2vw,34px) 30px!important;background:linear-gradient(90deg,#fffdf6 70%,#e6dcc6)}.pc-book ul+ul{background:linear-gradient(270deg,#fffdf6 72%,#ddd2ba)}
.pc-book li{position:relative;display:grid;justify-items:start;align-content:end}.pc-book li>div{display:grid;place-items:center;width:100%;height:216px;margin-bottom:12px;background:#efe7d5}.pc-book .pc-b{filter:drop-shadow(3px 4px 2px #5b3a1a40)}.pc-book li:last-child>div .pc-b{--k:.38}.pc-book b{font-weight:500;white-space:nowrap}
.pc-book .a .pc-was,.pc-book .b .pc-was,.pc-book .c .pc-was{text-decoration:line-through;text-decoration-color:#c8523b;text-decoration-thickness:2px;color:#6b6252}
.pc-book em{position:absolute;right:-8px;bottom:-18px;padding:9px 14px;background:#ffe9a8;box-shadow:0 8px 14px -8px #4a330080;font:600 20px/1 var(--font-body);rotate:-6deg}.pc-book .c em{rotate:5deg}.pc-book .b em{background:#fbc9ba;color:#4a1a0c}
.pc-bench.eb-stage{max-width:1180px;margin-inline:auto}.pc-bench .eb-work{grid-template-columns:minmax(0,640px) 310px!important;gap:clamp(24px,3vw,44px)!important;align-items:stretch}.pc-bench .pc-hand{--k:.36}.pc-bench .eb-shot{width:108px}.pc-bench .eb-file{align-self:start}
.pc-bench li i{transition:opacity .35s}.pc-bench li i .pc-b{transition:opacity .35s,translate .35s}.pc-bench li:nth-child(2) *{transition-delay:.08s}.pc-bench li:nth-child(3) *{transition-delay:.16s}.pc-bench li:nth-child(4) *{transition-delay:.24s}.pc-bench .is-empty li .pc-b{opacity:0;translate:0 10px}.pc-bench .is-empty li span{visibility:hidden}
.pc-ph mark{display:inline-block;margin-left:-6px;padding:0 6px;border-radius:6px;background:#ffe39a;color:#2a2620}.eb-url>[data-where]{font-weight:500}
.pc-ph>b{display:block;font-size:20px;font-weight:600;letter-spacing:-.02em;line-height:1.2}.pc-ph ul{display:grid;grid-template-columns:1fr 1fr;gap:16px 12px;margin-top:14px}.pc-ph li{display:grid;font-size:14px;line-height:1.4}.pc-ph i,.pc-cat i,.pc-can i{display:grid;place-items:center;background:var(--c);border-radius:12px;overflow:clip}.pc-ph i{height:156px;margin-bottom:8px}.pc-ph li>span+span{color:var(--muted)}
.pc-cat .eb-app{padding:0}.pc-cat .pc-name{padding:18px 28px!important;border-bottom:1px solid var(--line)}.pc-two{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(24px,3vw,44px);padding:clamp(16px,2vw,28px)}
.pc-detail{display:grid}.pc-detail article{grid-area:1/1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,2.400vw,36px);align-items:center}.pc-detail article[hidden]{display:none}.pc-pic{--k:1.500;display:grid;justify-items:center;align-items:start;height:560px;border-radius:14px;background:var(--c);overflow:clip}.pc-pic .pc-b{margin-top:-12px;filter:drop-shadow(12px 16px 8px #3a20103d)}
[data-show=cobweb] .pc-pic{--k:1.040}[data-show=bottle] .pc-pic,[data-show=bench] .pc-pic{--k:1.580}[data-show=whisk] .pc-pic{--k:1.400}[data-show=mushroom] .pc-pic{--k:3.200}[data-show=pastry] .pc-pic,[data-show=dish] .pc-pic,[data-show=clothes] .pc-pic{--k:2.150}
.pc-about h3{font-size:clamp(28px,2.800vw,40px)!important;line-height:1.05!important;letter-spacing:-.035em!important}.pc-price{margin-top:10px!important;font-size:22px;font-weight:500}.pc-about p:not(.pc-price){margin-top:14px;font-size:16.500px;line-height:1.5;color:var(--muted)}.pc-about dl{margin-top:22px!important;font-size:16px;line-height:1.4}.pc-about dl div{padding:11px 0;border-top:1px solid var(--line-2)}.pc-about dt{font-size:14px;color:var(--muted)}
.pc-grid{--k:.4;display:grid;grid-template-columns:repeat(2,1fr);grid-auto-rows:1fr;gap:12px;min-width:0}.pc-grid button{display:grid;grid-template-columns:62px minmax(0,1fr);align-items:center;gap:14px;padding:8px;border:0;border-radius:16px;background:none;text-align:left;cursor:pointer;font-size:16px;font-weight:500;box-shadow:inset 0 0 0 1px var(--line)}.pc-grid button:hover{box-shadow:inset 0 0 0 1px #1a1916}.pc-grid [aria-pressed=true]{box-shadow:inset 0 0 0 2px #1a1916}.pc-grid i{width:62px;height:110px}.pc-grid [data-pick=cobweb]{--k:.2}.pc-grid [data-pick=whisk],.pc-grid [data-pick=bottle],.pc-grid [data-pick=bench]{--k:.28}.pc-grid [data-pick=mushroom]{--k:.7}
.pc-three{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 24px}@media(min-width:961px){.pc-kinds .eb-words.eb-split{grid-template-columns:minmax(0,8fr) minmax(0,5fr)}}.pc-three>li{position:relative;display:grid;grid-row:span 3;grid-template-rows:subgrid;row-gap:0}.pc-three .eb-stage{--g:#e3ecf4;padding:clamp(24px,2.8vw,44px) 20px}.pc-three li:nth-child(2) .eb-stage{--g:#f4e6ea}.pc-three li:nth-child(3) .eb-stage{--g:#eceeec}.pc-three .eb-phone{width:min(100%,312px);height:662px}.pc-three h3{margin-top:20px}.pc-three>li>p{margin-top:6px;font-size:16.5px;line-height:1.5;color:var(--muted)}
.pc-k{display:flex;flex-direction:column;height:100%;font-size:15px;line-height:1.35}.pc-kt{font-size:20px;font-weight:600;letter-spacing:-.02em}.pc-k>svg{width:calc(100% + 36px);max-width:none;height:auto;margin:14px -18px 0}.pc-k p:not([class*=pc-kt]){display:flex;justify-content:space-between;align-items:center;gap:12px}.pc-k b{font-weight:600}.pc-kn{margin-top:14px!important}.pc-kn span,.pc-kf span,.pc-kr span{color:var(--muted)}
.pc-kf{height:46px;margin-top:14px!important;padding:0 14px!important;border-radius:12px;box-shadow:inset 0 0 0 1px var(--line-2)}.pc-kr{margin-top:12px!important;padding:0 14px!important}.pc-kb{display:grid;place-items:center;height:46px;margin-top:auto;border-radius:12px;background:#1a1916;color:#fff;font-weight:500}
.pc-kj{margin-top:8px}.pc-kj li{display:grid;grid-template-columns:78px 1fr;align-items:center;gap:16px;padding:12px 0;border-bottom:1px solid var(--line)}.pc-kj svg{width:78px;height:auto}.pc-kj b,.pc-kj small{display:block}.pc-kj small{margin-top:3px;font-size:14px;color:var(--muted)}
.pc-kd{position:relative;margin-top:14px;padding:18px 10px 26px;border-radius:14px;background:linear-gradient(#3f6f9f12 1px,transparent 1px) 0 0/100% 14px,linear-gradient(90deg,#3f6f9f12 1px,transparent 1px) 0 0/14px 100%,#f5f8fa}.pc-kd svg{display:block;width:100%;height:auto}.pc-kd span{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:14px;color:#35618d}.pc-k table{width:100%;margin-top:6px;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}.pc-k thead th{padding:6px 0;font-weight:400;text-align:right;color:var(--muted)}.pc-k thead th:first-child{text-align:left}.pc-k tbody :is(th,td){padding:9px 0;border-top:1px solid var(--line);font-weight:400;text-align:right;white-space:nowrap}.pc-k tbody th{text-align:left;font-weight:500}
.pc-trade{margin-bottom:84px}.pc-can .pc-trade .eb-app{padding:24px 26px}.pc-shop{font-size:20px;font-weight:600;letter-spacing:-.02em}
.pc-trade table{width:100%;margin-top:12px;border-collapse:collapse;font-size:16px;font-variant-numeric:tabular-nums}.pc-trade :is(th,td){padding:8px 0;border-top:1px solid var(--line);text-align:right;font-weight:400}.pc-trade thead th{border:0;font-size:14px;color:var(--muted)}.pc-trade tr>:first-child{text-align:left}.pc-trade tbody th{font-weight:500}.pc-trade th div{display:flex;align-items:center;gap:14px}.pc-trade tbody i{--k:.23;width:60px;height:78px;flex:none}.pc-trade tr:last-child i{--k:.185}.pc-trade td b{display:inline-grid;place-items:center;min-width:46px;height:36px;border-radius:9px;box-shadow:inset 0 0 0 1px var(--line-2);font-weight:500}
.pc-send{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:16px!important;border-top:1px solid var(--line);font-size:16px}.pc-send b{font-weight:600}.pc-btn{display:grid;place-items:center;height:46px;padding:0 20px;border-radius:12px;background:#1a1916;color:#fff;font-size:16px;font-weight:500;white-space:nowrap}
.pc-mail{position:absolute;right:20px;bottom:24px;display:flex;align-items:center;gap:14px;padding:14px 20px 14px 16px!important;border-radius:14px;background:#fff;box-shadow:0 0 0 1px #1a19160f,0 24px 44px -18px #3a1c1270;font-size:16px;line-height:1.35}.pc-mail b,.pc-mail small{display:block}.pc-mail b{font-weight:600}.pc-mail small{font-size:14px;color:var(--muted)}
.pc-find{font-size:16px}.pc-find p{display:flex;align-items:center;gap:10px;height:50px;padding:0 14px!important;border-radius:14px;box-shadow:inset 0 0 0 1px var(--line-2);font-size:15px;white-space:nowrap}.pc-find i{--k:.74;height:284px;margin:16px 0 14px}.pc-find b,.pc-find small{display:block}.pc-find b{font-weight:600}.pc-find small{margin-top:4px;font-size:15px;line-height:1.45;color:var(--muted)}
.pc-sheet{--k:.42;width:min(100%,310px);padding:26px 24px 28px;background:#fffefa;box-shadow:0 0 0 1px #2a26200d,0 30px 50px -28px #3a342080;rotate:-2deg;font-family:var(--v7-literata),Georgia,serif}.pc-sheet>b{font-size:20px;font-weight:500}.pc-sheet ul{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;margin-top:14px;padding-top:16px;border-top:1px solid #2a2620}.pc-sheet li{display:grid;align-content:end;justify-items:start;font-size:14px;line-height:1.35}.pc-sheet .pc-b{justify-self:center;margin-bottom:8px}
.pc-grid i,.pc-ph i,.pc-trade tbody i{background:#f5f1e8!important}
.pc-line{--k:.43;position:relative}.pc-line ol li{position:absolute;left:0;right:0;bottom:calc(var(--n)*var(--k)*10px + 36px);padding-bottom:4px;border-bottom:1px solid var(--line);font-size:14px;line-height:1;color:var(--muted)}.pc-line ul{pointer-events:none;position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:8px;padding-left:58px}.pc-line ul li{display:grid;justify-items:center;font-size:14px}.pc-line ul span{height:36px;padding-top:12px;line-height:1.2;white-space:nowrap}.pc-line ul::after{content:"";position:absolute;left:0;right:0;bottom:35px;height:1.5px;background:#1a1916}.pc-line .pc-b{filter:drop-shadow(5px 2px 4px #1a191638)}
.pc-arrive .eb-work{align-items:stretch}.pc-arrive .eb-shot{width:196px}.pc-can .eb-cell>p{max-width:38em;text-wrap:pretty}.pc-live{display:grid;grid-template-rows:auto 1fr}.pc-can .eb-stage{grid-template-columns:minmax(0,1fr)}.pc-live .pc-rail{--k:.64;padding-bottom:36px!important}.pc-live [data-tag=radiator],.pc-live li:last-child .pc-b{transition:opacity .4s}.pc-live li:last-child .pc-hang{transition:opacity .4s,translate .6s cubic-bezier(.3,1.4,.5,1)}.pc-live.is-before li:last-child .pc-hang{opacity:0;translate:0 26px}.pc-live .eb-url{transition:background .3s}.pc-live.is-preview .eb-url{background:#fff0c9}
@media(max-width:1500px) and (min-width:1181px){.pc-book{font-size:15px}.pc-book em{font-size:16px;padding:8px 10px}.pc-book .b em{right:-14px}}
@media(max-width:1380px) and (min-width:1181px){.pc-hero .pc-rail{--k:.78}.pc-ask{gap:6px}.pc-ask span{padding:0 12px;font-size:14px}.pc-tag{padding-inline:8px;min-width:98px;font-size:14px}.pc-hero .pc-wall .eb-app{min-height:800px}.pc-top .eb-chat.pc-talk{max-width:450px}.pc-book{font-size:14px}.pc-live .pc-rail{--k:.58}.pc-line{--k:.36}}
@media(max-width:1180px){.pc-rail{--k:.86}.pc-top .pc-tag{min-width:0;padding-inline:8px;font-size:14px}.pc-top .pc-tag>span{font-size:17px}.pc-top .pc-rail{grid-auto-flow:column;grid-template-columns:none;padding-bottom:40px!important}.pc-hero .pc-wall .eb-app{min-height:0}.pc-top .eb-chat.pc-talk{position:relative;right:auto;bottom:auto;margin:-12px auto 0}.pc-top .pc-rail .is-cobweb{display:none}.pc-then,.pc-two{grid-template-columns:minmax(0,1fr)}.pc-live .pc-rail{--k:.6}.pc-live .pc-rail>li:nth-child(4){display:none}
.pc-three{display:flex;gap:28px;margin-inline:calc(var(--edge)*-1);padding:4px var(--edge) 12px!important;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-inline:var(--edge)}.pc-three>li{grid-template-rows:auto auto auto;flex:0 0 370px;scroll-snap-align:start}.pc-three:focus-visible{outline:2px solid #1a1916;outline-offset:4px}}
@media(max-width:960px){.pc-bench .eb-work{grid-template-columns:minmax(0,1fr)!important}.pc-line{--k:.33}.pc-find p{white-space:normal;font-size:14px;line-height:1.25}.pc-can .pc-ask-ph{width:min(100%,310px)}.pc-head{grid-template-columns:minmax(0,1fr)}.pc-head p{max-width:36rem}.pc-top .pc-rail li:is(.is-clothes,.is-mushroom){display:none}.pc-book{grid-template-columns:minmax(0,1fr);max-width:600px}.pc-book ul+ul{display:none}}
@media(max-width:760px){.pc-talk ol{min-height:190px}.pc-hero.eb-stage{margin-top:36px;padding:14px 12px!important}.pc-hero .pc-rail{--k:.7;grid-auto-columns:auto;grid-template-columns:1.2fr 1fr 1fr;padding-inline:6px!important;padding-bottom:32px!important}.pc-wall .pc-name,.pc-cat .pc-name{padding:14px 16px!important}.pc-name{font-size:14px}.pc-name b{font-size:18px}.pc-top .pc-rail li:not(.is-bottle,.is-dish,.is-pastry){display:none}.pc-top .eb-chat.pc-talk{margin:-8px 0 0;width:100%}.pc-tag{min-width:0;padding:20px 9px 9px;font-size:14px}.pc-tag>span{font-size:18px}.pc-ask{width:calc(100% - 28px)}.pc-ask span{padding:0 13px;font-size:14px}
.pc-book{--k:.42;rotate:-2deg}.pc-book ul{padding:22px 18px 26px!important}.pc-book li>div{height:170px}.pc-book{font-size:15px}
.pc-bench.eb-stage,.pc-arrive.eb-stage{padding:14px 12px 24px!important}.pc-bench .pc-hand{width:min(100%,300px)}.pc-live .pc-rail>li:nth-child(3),.pc-live .pc-rail>li:nth-child(4){display:none}
.pc-detail article{grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}.pc-pic{height:340px}.pc-detail .pc-pic .pc-b{zoom:.62}.pc-grid{--k:.3}.pc-grid button{grid-template-columns:minmax(0,1fr);gap:6px;text-align:center;justify-items:center;font-size:15px}.pc-grid i{width:100%;height:104px}
.pc-three{gap:16px}.pc-three>li{flex-basis:min(90%,330px)}.pc-three .eb-stage{padding:20px 12px}
.pc-line{--k:.21}.pc-line ul{padding-left:0;gap:2px}.pc-line ul li{font-size:13px}.pc-line ul li:nth-child(3){display:none}.pc-line ol li{text-align:right}
.pc-can .pc-trade .eb-app{padding:18px 14px}.pc-trade tbody i{display:none}.pc-trade table,.pc-trade tbody th{font-size:15px}.pc-trade :is(th,td){padding:10px 0}.pc-trade thead th{font-size:13px}.pc-mail{right:12px;bottom:20px}.pc-send{flex-wrap:wrap}.pc-live .pc-rail{--k:.62;padding-inline:6px!important}}
@media(max-width:360px){.pc-line ul li:nth-child(3){display:none}.pc-hero .pc-rail{--k:.62}.pc-top .pc-tag{font-size:13px;padding-inline:3px}.pc-top .pc-tag>span{font-size:14px}.pc-hero .pc-rail{padding-inline:2px!important}}`,
  js: `(()=>{const say=${JSON.stringify(says)},items=${JSON.stringify(Object.fromEntries(wall.map((k) => [k, [range[k].n, range[k].de, range[k].p]])))};
const hero=document.querySelector(".pc-top"),tags=[...hero.querySelectorAll("[data-tag]")],still=matchMedia("(prefers-reduced-motion: reduce)").matches;
let turn=0;
hero.querySelector(".pc-ask").addEventListener("change",e=>{const k=e.target.value,mine=++turn;if(e.isTrusted)hero.querySelector("[data-result]").setAttribute("aria-live","polite");hero.querySelector(".eb-me p").textContent=say[k].me;hero.querySelector(".eb-it p").textContent=say[k].ai;
tags.forEach((t,i)=>{const [n,de,p]=items[t.dataset.tag],name=k==="german"?de:n,out=t.dataset.tag==="bottle",price=out?(k==="german"?"Wieder im Mai":"Back in May"):"$"+(k==="price"?p+1:p),news=k==="german"||(k==="price")!==out;
const put=()=>{if(mine!==turn)return;t.children[0].textContent=name;t.children[1].textContent=price;t.classList.toggle("is-news",news);t.classList.remove("is-turn")};
if(t.children[0].textContent===name&&t.children[1].textContent===price||still)return put();setTimeout(()=>mine===turn&&t.classList.add("is-turn"),i*70);setTimeout(put,i*70+260)})});
hero.querySelector("[data-tag=bottle]").classList.add("is-news");
const cat=document.querySelector(".pc-cat");cat.addEventListener("click",e=>{const b=e.target.closest("[data-pick]");if(!b)return;cat.querySelectorAll("[data-pick]").forEach(x=>x.setAttribute("aria-pressed",x===b));cat.querySelectorAll("[data-show]").forEach(a=>a.hidden=a.dataset.show!==b.dataset.pick)});
// Until the visitor asks for something, the catalogue takes each request by itself, again and again.
const ask=hero.querySelector(".pc-ask"),me=hero.querySelector(".eb-me"),it=hero.querySelector(".eb-it"),box=hero.querySelector(".eb-box > span"),idle=box.textContent;let typing;
const settle=()=>{clearInterval(typing);box.textContent=idle;box.classList.remove("is-typing");me.classList.remove("is-off");it.classList.remove("is-off")};
ask.addEventListener("pointerdown",settle);ask.addEventListener("keydown",settle);
// First the request is typed and sent, then the answer comes and the tags turn.
const typed=k=>()=>{const text=say[k].me,took=620,from=performance.now();me.classList.add("is-off");it.classList.add("is-off");box.classList.add("is-typing");clearInterval(typing);
typing=setInterval(()=>{const part=Math.min(1,(performance.now()-from)/took);box.textContent=text.slice(0,Math.ceil(part*text.length));box.scrollLeft=box.scrollWidth;if(part===1){clearInterval(typing);box.textContent=idle;box.classList.remove("is-typing");me.querySelector("p").textContent=text;me.classList.remove("is-off")}},30);return took};
const answered=k=>()=>{settle();const input=ask.querySelector("[value="+k+"]");input.checked=true;input.dispatchEvent(new Event("change",{bubbles:true}));return 1500};
embarko.loop(hero.querySelector(".pc-hero"),[answered("sold"),typed("price"),answered("price"),typed("german"),answered("german"),typed("sold")],{every:600,rest:600});
// The phone fills in while the AI works: first empty, then two gaps to ask about, then live.
const how=document.querySelector("#how"),hand=how.querySelector(".pc-hand");
how.addEventListener("step",({detail:n})=>{hand.classList.toggle("is-empty",n<2);hand.querySelector("[data-where]").textContent=n<4?"Not online yet":"thistle-row.embarko.app"});
// The catalogue beside the chat: before, the preview at its own link, then live at the usual one.
const added=document.querySelector("#new"),live=added.querySelector(".pc-live");
added.addEventListener("step",({detail:n})=>{const trying=n===2||n===3;live.classList.toggle("is-before",n<2);live.classList.toggle("is-preview",trying);live.querySelector("[data-where]").textContent=trying?"thistle-row--new-brush.embarko.app":"thistle-row.embarko.app";live.querySelector("[data-count]").textContent=n<2?"24 products":"25 products";const bench=live.querySelector("[data-tag=bench]");bench.classList.toggle("is-news",n>1);bench.children[1].textContent=n<2?"$19":"$20"})})();`,
  async journey(p, capture) {
    const tagText = (k, t) => p.waitForFunction(([k, t]) => document.querySelector(`.pc-top [data-tag="${k}"]`).textContent.includes(t), [k, t]);
    await p.locator('.pc-ask input[value="sold"]').focus();
    await p.keyboard.press("ArrowRight");
    assert.match(await p.locator("[data-result]").innerText(), /up by a dollar/);
    await tagText("whisk", "$25");
    await p.keyboard.press("ArrowRight");
    await tagText("bottle", "Flaschenbürste");
    await p.keyboard.press("ArrowLeft");
    await tagText("dish", "$13");
    await p.locator('[data-pick="whisk"]').focus();
    await p.keyboard.press("Enter");
    assert.equal(await p.locator('[data-show="whisk"]').isVisible(), true);
    await p.waitForTimeout(900);
    await capture("changed");
    await p.locator('[data-pick="dish"]').click();
    await p.locator('.pc-ask input[value="price"]').focus();
    await p.keyboard.press("ArrowLeft");
    await tagText("bottle", "Back in May");
  },
};

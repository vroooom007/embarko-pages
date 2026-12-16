// EXAMPLE. An interior designer shares one room with a client.
// The page's own idea: a single room, drawn from its measurements, lives through the whole page.
// It is the hero, the pile of old files, the app, the evening and the answer to "greener".
import assert from "node:assert/strict";
import { iso, box, poly } from "../kit/art.mjs";
import { words, stage, win, phone, screens, chat, work, story, cells, asks } from "../kit/house.mjs";

/* ---- the room ---- */
const at = iso({ ox: 520, oy: 330, scale: 74 });
const W = 8, D = 6, T = 3.1, pane = { x: [2.6, 6.2], z: [0.7, 2.6] };
const fabrics = { // seat, back, shaded side, darkest side
  blue: ["#4a63b5", "#5d76c8", "#2f4390", "#24356f"], moss: ["#7d9a5b", "#92ad70", "#56713a", "#43592c"], rust: ["#cf6f43", "#e08a60", "#9c4a26", "#7b391c"], cream: ["#f0e3cb", "#faf1de", "#cdb996", "#b29f7d"],
};
const paint = (f) => fabrics[f].map((c, i) => `--f${i}:${c}`).join(";");
const glass = (a, b) => poly([at(a, 0, pane.z[0]), at(b, 0, pane.z[0]), at(b, 0, pane.z[1]), at(a, 0, pane.z[1])]);
// Low sun reaches deep into the room. Noon sun stays near the window.
const sun = (h) => { const lean = (13 - h) * 0.2, reach = 0.95 + (Math.abs(h - 13) / 5) ** 1.5 * 2.1; return [[2.67, 3.73], [3.87, 4.93], [5.07, 6.13]].map(([a, b]) => `<path d="${poly([[a, 0.76], [b, 0.76], [b, 2.54], [a, 2.54]].map(([x, z]) => at(x + lean * reach * z, reach * z)))}"/>`).join(""); };
let count = 0;
function room({ fabric = "blue", hour = 10, night = false, label = "", view = "30 80 1000 800", cls = "" } = {}) {
  const id = "rd" + ++count, floor = poly([at(0, 0), at(W, 0), at(W, D), at(0, D)]);
  const c = ["var(--f0)", "var(--f1)", "var(--f2)", "var(--f3)"];
  return `<svg class="rd-room ${cls}" viewBox="${view}" style="${paint(fabric)}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
<path fill="#f4ede0" d="${floor}"/>${Array.from({ length: 11 }, (_, i) => `<path stroke="#dccfb8" stroke-width="1.5" d="M${at(0, (i + 1) * 0.5)}L${at(W, (i + 1) * 0.5)}"/>`).join("")}
<path fill="#e2d4bd" d="${poly([at(0, 0), at(0, D), at(0, D, T), at(0, 0, T)])}"/><path fill="#fbf7ee" d="${poly([at(0, 0), at(W, 0), at(W, 0, T), at(0, 0, T)])}"/>
<path fill="${night ? "#26315f" : "#b7d7ea"}" d="${glass(...pane.x)}"/><path fill="${night ? "#151c40" : "#f0c29a"}" d="M${at(2.6, 0, 1.05)}L${at(3.5, 0, 1.45)}L${at(4.4, 0, 1.15)}L${at(5.4, 0, 1.6)}L${at(6.2, 0, 1.25)}L${at(6.2, 0, 0.7)}L${at(2.6, 0, 0.7)}Z"/>
<path fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" d="${glass(2.6, 3.8)}${glass(3.8, 5)}${glass(5, 6.2)}"/>
<path fill="#c9ba9f" d="${poly([at(0, D), at(W, D), at(W, D, -0.22), at(0, D, -0.22)])}"/><path fill="#b3a286" d="${poly([at(W, 0), at(W, D), at(W, D, -0.22), at(W, 0, -0.22)])}"/>
<clipPath id="${id}"><path d="${floor}"/></clipPath>
<path fill="#d9a06f" d="${poly([at(1.1, 2.1), at(4.1, 2.1), at(4.1, 5.1), at(1.1, 5.1)])}"/><path fill="none" stroke="#f7e6d2" stroke-width="3" d="${poly([at(1.35, 2.35), at(3.85, 2.35), at(3.85, 4.85), at(1.35, 4.85)])}"/>
${night ? "" : `<g clip-path="url(#${id})" fill="#ffd25e" opacity=".85">${sun(hour)}</g>`}
${box(at, { x: 1.7, y: 2.7, w: 1.1, d: 1.2, h: 0.42, top: c[0], left: c[2], right: c[3] })}${box(at, { x: 1.5, y: 2.6, w: 0.25, d: 1.4, h: 1.05, top: c[1], left: c[2], right: c[2] })}${box(at, { x: 1.7, y: 3.9, w: 1.1, d: 0.2, h: 0.66, top: c[1], left: c[2], right: c[3] })}
${[[5.5, 2.1], [7, 2.1], [5.5, 3], [7, 3]].map(([x, y]) => box(at, { x, y, w: 0.08, d: 0.08, h: 0.72, top: "#7a4a2a", left: "#6b3f22", right: "#54301a" })).join("")}${box(at, { x: 5.4, y: 2, z: 0.72, w: 1.8, d: 1.15, h: 0.07, top: "#d99a68", left: "#a96a3e", right: "#8d5430" })}${box(at, { x: 5.8, y: 2.3, z: 0.79, w: 0.6, d: 0.4, h: 0.04, top: "#fffaf0", left: "#d8cfbf", right: "#c5baa7" })}
${box(at, { x: 4.6, y: 4.9, w: 2.2, d: 0.6, h: 0.42, top: "#86a98a", left: "#567a5d", right: "#45644b" })}
${box(at, { x: 0.35, y: 0.5, w: 0.5, d: 0.5, h: 0.06, top: "#5c4a3a", left: "#463729", right: "#38291d" })}${box(at, { x: 0.57, y: 0.72, w: 0.06, d: 0.06, z: 0.06, h: 1.7, top: "#5c4a3a", left: "#463729", right: "#38291d" })}
${night ? `<path fill="#141a3d" opacity=".5" style="mix-blend-mode:multiply" d="M${at(0, 0, T)}L${at(W, 0, T)}L${at(W, 0, -0.22)}L${at(W, D, -0.22)}L${at(0, D, -0.22)}L${at(0, D, T)}Z"/><radialGradient id="${id}g"><stop offset="0" stop-color="#ffd98a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc765" stop-opacity=".45"/><stop offset="1" stop-color="#ffc765" stop-opacity="0"/></radialGradient><circle cx="${at(0.6, 0.75, 1.95)[0]}" cy="${at(0.6, 0.75, 1.95)[1]}" r="330" fill="url(#${id}g)"/>` : ""}
${box(at, { x: 0.36, y: 0.5, z: 1.76, w: 0.5, d: 0.5, h: 0.42, top: "#fff3d4", left: night ? "#ffe0a0" : "#efe0bf", right: night ? "#ffd483" : "#dccba6" })}</svg>`;
}
const close = "170 290 560 420", address = "hill-house.embarko.app";
const swatch = (f) => `<i class="rd-sw" style="${paint(f)}"></i>`;
const wool = { blue: "Harbour blue", moss: "Moss green", rust: "Burnt rust" };
const plan = `<svg viewBox="0 0 260 180" aria-hidden="true"><path fill="#fff" d="M0 0h260v180H0z"/><path fill="none" stroke="#2b2823" stroke-width="5" d="M30 24h60m76 0h64v132H30V24"/><path stroke="#7fa9c0" stroke-width="4" d="M90 24h76"/><path fill="none" stroke="#a09a8e" stroke-width="2" d="M52 78h44v44H52zM164 62h46v30h-46zM142 132h58v14h-58z"/></svg>`;
const sheet = (f, name, cls) => `<li class="${cls}"><span>${name}</span>${room({ fabric: f, view: "30 60 1000 816" })}</li>`;

export default {
  title: "Share a room design with your client",
  description: "Turn your plan and fabric choices into a live room design. Your client opens one link, tries the fabrics, sees the price and says yes.",
  subject: "room design", name: "Hill House", address, access: "client",
  make: "Show the whole room first, drawn from my plan. Let my client switch between the fabrics I chose and see the price change. Keep a list of every piece, and a button where they approve it.",
  closing: "Share your next room design at one link",
  palette: ["#e08a60", "#f0c878", "#7d9a5b"],
  embarko: ["versions", "data", "domain", "alerts"],
  sample: { rows: "Every choice and approval", files: "Plans, fabrics and photos", next: "Moss chair, waiting for your yes", domain: "rooms.example.com" },
  opened: "both",
  search: {
    phrase: "room design", also: ["interior design presentation", "design approval", "share with clients"],
    asked: ["How do I present a room design to a client?", "How do clients approve a design online?", "Can my client see different fabrics?"],
    found: "Presentation templates, drawing software and advice on mood boards. They explain how to lay out a deck and stop when it is sent.",
    only: "One room the client can change, price and approve on the page, and how to make it with the AI you already use.",
    path: "/use-cases/room-design",
  },
  audience: {
    person: "Leena, 38, runs an interior design studio with one assistant and five homes on the go. Good with drawing software, uses ChatGPT for letters.",
    today: "She renders the room, lays it out in a deck, exports a PDF and emails it. Every change means doing the last three again.",
    pain: "On Thursday a client approved the blue chair from an old PDF, and the fabric was already cut.",
    words: ["Which version are you looking at?", "Can I see it in green?", "I spend more time sending designs than designing", "better way to present designs to clients"],
    wants: "One place the client opens, sees the current room and the price, and says yes in writing.",
    doubts: "It will look cheap next to her renders, the client will not manage it, or another client will see it.",
  },
  vision: {
    visitor: "An interior designer with a small studio and four or five clients at once, who designs well and hates the sending part.",
    arrives: "From a search for a better way to show a client a room, or from another designer's link. They have not heard of Embarko.",
    before: "A deck of renders by email. Each change is a new PDF, and the client approves the wrong one from their phone.",
    promise: "Your client opens the room, tries the fabrics you chose and says yes at the same link.",
    world: "One warm living room in low sun: cream walls, clay rug, one chair that keeps changing its fabric.",
    signature: "The same room runs through the page. Visitors change its chair at the top and meet it again in the files, the app and the evening.",
    rejected: ["A grid of many rooms. It looked like a portfolio template and no single room was worth remembering.", "A folding paper model of the house. Charming, but it hid the fabric choice, which is the thing clients argue about."],
  },
  answers: [
    ["What is this, for someone like me?", "top"], ["Will my client manage it?", "top"], ["What is wrong with how I send things now?", "files"], ["How do I make one without coding?", "how"], ["What can I put in it besides a picture?", "holds"],
    ["My client changes their mind every week. Then what?", "change"], ["Can other clients see it?", "embarko"], ["What is Embarko and what does it do for me?", "embarko"], ["What would I ask for next?", "next"], ["Does it replace my drawing software?", "questions"], ["What does it cost?", "questions"],
  ],
  questions: [
    ["Does it replace my drawing software?", "No. Keep designing where you design. Give your AI the plan, the renders or photos, and it makes the part your client opens."],
    ["Can my client comment or approve?", "Yes, if you ask for it. Tell your AI you want an approve button or a place for notes, and the answers are saved in the app."],
    ["Will the drawing be exact?", "Treat it as a presentation. Your AI works from the sizes you give it, so check them before anyone orders. Measured drawings still come from you."],
  ],
  html: `<section id="top" class="rd-top">
  ${words({ tag: "h1", title: "Show clients a room they can <em>try and approve</em>", line: "A new way to share your designs. Your AI makes the page, and your client opens it at one link." })}
  {{action}}
  ${stage("page", win({ address, who: "Your client opens it with a password", label: "The room page your client opens", cls: "rd-app" }, `${room({ fabric: "rust", label: "A warm living room seen from above at an angle, with an armchair, a clay rug, a desk and a wide window", cls: "rd-hero" })}
    <fieldset class="rd-pick" data-choice><legend>Armchair, in wool</legend>${Object.keys(wool).map((f) => `<label><input type="radio" name="wool" value="${f}"${f === "rust" ? " checked" : ""}>${swatch(f)}<span>${wool[f]}</span></label>`).join("")}<output data-result aria-live="polite"><b>Burnt rust, $640</b><span>The room comes to $4,180</span></output></fieldset>`))}
</section>
<section id="files" class="rd-files">
  ${words({ align: "left", title: "No more PDFs for every change", line: "One new fabric, one more export. Now your client has four rooms and picks the wrong one." })}
  <ol class="rd-pile" aria-label="Four versions of the same room, each in its own file">${sheet("blue", "Hill House.pdf", "a")}${sheet("rust", "Hill House v2.pdf", "b")}${sheet("cream", "Hill House v3 final.pdf", "c")}${sheet("moss", "Hill House final FINAL.pdf", "d")}</ol>
</section>
${story({ title: "Make the room page with your AI", line: "You bring the design. Claude, ChatGPT or another AI makes the page and puts it on Embarko.", steps: [
    { name: "Give it your plan", line: "A floor plan, photos of the fabrics, a price list. Whatever you would have put in the deck.", picture: chat({ ai: "Claude", title: "Hill House living room", cls: "is-slim", messages: [{ me: "Make this room something my client can open. They can switch the chair between these three wools.", files: [{ name: "Plan.pdf", picture: plan }, { name: "Wool prices", note: "Spreadsheet" }] }, { ai: "Here’s the room, with the chair in all three. Is $640 right for each of them?", card: { title: "Hill House living room", note: "Ready to look at", picture: room({ fabric: "rust", view: close }) } }] }) },
    { name: "Say yes, and it’s live", line: "It shows you first. When you’re happy, it goes to its own link, locked until you say who gets in.", picture: chat({ ai: "Claude", title: "Hill House living room", cls: "is-slim", messages: [{ me: "All three are $640. Put it online for my client.", pasted: true }, { ai: "It’s live and locked to your team. Set a password for your client on the Access page, then send them", used: "Put it online", link: address }] }) },
    { name: "Your client opens it", line: "On the phone in their hand, in the room you’re talking about. Nothing to install and no account to make.", picture: phone({ address, label: "The room on a client’s phone" }, `<div class="rd-ph">${room({ fabric: "moss", view: close })}<b>Living room</b><p>Armchair in moss green</p><ul>${["rust", "moss", "blue"].map((f) => `<li${f === "moss" ? ' class="is-on"' : ""}>${swatch(f)}</li>`).join("")}</ul><p class="rd-total"><span>The room</span><b>$4,180</b></p><span class="rd-btn">Approve this room</span></div>`) },
  ] })}
<section id="holds">
  ${words({ align: "split", title: "Show fabrics, prices and approval at one link", line: 'Four attachments, in one place. Read <a href="https://embarko.ai/docs/lock">how private apps work</a>.' })}
  ${cells([
    { size: "wide", tone: "page", title: "The room in the evening, on a laptop or a phone", line: "Ask for the same room with the lamps on. Your client can look at it on the sofa it’s about.", picture: screens({ address, label: "The room page in the evening" }, { laptop: `<div class="rd-eve">${room({ night: true, fabric: "rust", label: "The same room in the evening, lit by one floor lamp" })}</div>`, phone: `<div class="rd-ph rd-dusk">${room({ night: true, fabric: "rust", view: close })}<b>Living room</b><p>In the evening, lamps on</p><ul>${["rust", "moss", "blue"].map((f) => `<li${f === "rust" ? ' class="is-on"' : ""}>${swatch(f)}</li>`).join("")}</ul><span class="rd-btn">Approve this room</span></div>` }) },
    { size: "third", tone: "page", title: "Fabrics, close up", line: "Your own photos, with the mill and the number to order.", picture: `<ul class="rd-board"><li class="f1">Moss wool</li><li class="f2">Clay linen</li><li class="f3">Oak, oiled</li><li class="f4">Cream bouclé</li></ul>` },
    { size: "third", tone: "page", title: "Every piece and its price", line: "Swap one thing and the total follows.", picture: `<table class="rd-list"><caption class="eb-sr">Pieces in the room</caption><tbody><tr><th scope="row">Armchair</th><td>$640</td></tr><tr><th scope="row">Oak desk</th><td>$1,150</td></tr><tr><th scope="row">Clay rug</th><td>$890</td></tr><tr><th scope="row">Window bench</th><td>$1,500</td></tr><tr class="sum"><th scope="row">The room</th><td>$4,180</td></tr></tbody></table>` },
    { size: "wide", tone: "page", title: "Approval from your client", line: "They approve the room they’re looking at. You can see what they chose and when.", picture: `<div class="rd-yes">${room({ fabric: "moss", view: close })}<div><b>Approved by Mina</b><p>Armchair in moss green<br>Thursday, 6:12 in the evening</p></div></div>` },
  ])}
</section>
<section id="change" class="rd-change">
  ${words({ title: "Change the design by telling your AI", line: "Pass on what your client said. You check a preview, and the same link shows the new room." })}
  ${work({ chat: chat({ ai: "ChatGPT", title: "Hill House living room", messages: [{ me: "Mina wants the chair greener. Use the moss wool, same price.", step: 1 }, { ai: "The chair is now moss green. Here’s a preview. Shall I update the live room?", step: 2 }, { me: "Yes", step: 3 }, { ai: "Done. It’s at the same link.", used: "Updated the app", step: 4 }] }),
  app: win({ address, who: "Your client", label: "The room with a moss green chair", cls: "rd-live" }, `${room({ fabric: "moss", view: "60 110 940 766" })}<p><b>Living room</b><span data-from="4">Armchair in moss green</span><span data-to="3">Armchair in burnt rust</span></p>`) })}
</section>
{{embarko}}
${asks({ title: "Ask your AI for more later", line: "Say it the way you’d say it to an assistant.", list: ["Add the bedroom, in the same style.", "Let my client leave a note on any piece.", "Email me when they approve the room.", "Make the next one like this, for a new client."] }).replace('class="eb-asks"', 'class="eb-asks" id="next"')}`,
  css: `
.rd-room{width:100%;height:auto}.rd-room path,.rd-room polygon{transition:fill .45s}
.rd-top .eb-words h1{max-width:20ch}.rd-top .eb-words p{max-width:40rem}.rd-top .eb-words+.cp{margin:28px auto 0;display:flex;width:max-content}
.rd-top .eb-stage{margin-top:56px}.rd-app{max-width:1060px}.rd-app .eb-app{position:relative;padding:0;background:radial-gradient(60% 70% at 88% 0%,#fff3d6,transparent 70%),#fdf6ec}
.rd-app .rd-hero{width:80%;margin:10px 0 14px}
.rd-pick{position:absolute;right:clamp(20px,3.4vw,52px);bottom:clamp(20px,3.4vw,52px);width:268px;margin:0;padding:20px;border:0;border-radius:18px;background:#fff;box-shadow:0 30px 60px -30px rgba(90,45,15,.6);text-align:left}
.rd-pick legend{float:left;width:100%;padding:0 0 10px;font-weight:500;font-size:17px;letter-spacing:-.02em}
.rd-pick label{clear:both;display:flex;align-items:center;gap:12px;min-height:46px;cursor:pointer;font-size:16px;color:var(--muted)}
.rd-pick input{position:absolute;opacity:0;width:1px}.rd-sw{display:block;flex:none;width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--f1) 50%,var(--f2) 50%);box-shadow:0 0 0 3px #fff,0 0 0 4px rgba(26,25,22,.12)}
.rd-pick input:checked+.rd-sw{box-shadow:0 0 0 3px #fff,0 0 0 5px #1a1916}.rd-pick input:checked~span{color:var(--text);font-weight:500}.rd-pick input:focus-visible+.rd-sw{outline:2px solid #1a1916;outline-offset:6px}
.rd-pick output{display:block;margin-top:12px;padding-top:14px;border-top:1px solid var(--line-2)}.rd-pick output b{display:block;font-weight:600;font-size:17px}.rd-pick output span{font-size:15px;color:var(--muted)}
.rd-files{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,7fr);gap:40px;align-items:center}.rd-files .eb-words+*{margin:0}
.rd-pile{position:relative;aspect-ratio:1.36}.rd-pile li{position:absolute;width:54%;padding:12px;background:#fffdf8;border-radius:4px;box-shadow:0 0 0 1px rgba(26,25,22,.07),0 24px 44px -24px rgba(26,25,22,.5);font-size:15px}.rd-pile svg{background:#f6efe3}.rd-pile span{display:block;margin:0 4px 10px}
.rd-pile .a{left:0;top:4%;rotate:-7deg}.rd-pile .b{right:2%;top:0;rotate:5deg}.rd-pile .c{left:5%;bottom:3%;rotate:4deg}.rd-pile .d{right:0;bottom:0;rotate:-3deg}
.rd-ph b{display:block;margin-top:14px;font-size:20px;font-weight:600;letter-spacing:-.02em}.rd-ph p{color:var(--muted);font-size:15px}.rd-ph .rd-room{border-radius:14px;background:#f6e6d2}.rd-ph ul{display:flex;gap:16px;margin:16px 4px 18px}.rd-ph .is-on .rd-sw{box-shadow:0 0 0 3px #fff,0 0 0 5px #1a1916}.rd-ph .rd-total{display:flex;justify-content:space-between;align-items:baseline;padding-top:12px;border-top:1px solid var(--line-2)}.rd-ph .rd-total b{margin:0;color:var(--text)}.rd-btn{display:grid;place-items:center;height:48px;margin-top:16px;border-radius:12px;background:#8a4424;color:#fff;font-weight:500}
.eb-app:has(>.rd-eve){padding:0}.rd-eve .rd-room{display:block;width:84%}.rd-dusk .rd-room{background:#1f2450!important}.rd-eve{background:radial-gradient(50% 60% at 34% 30%,#5a4a78,transparent 72%),linear-gradient(160deg,#272c5c,#151a3a)}
.rd-board{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;width:100%;max-width:320px;font-size:15px}.rd-board li{display:flex;align-items:flex-end;aspect-ratio:1;padding:12px;border-radius:12px;box-shadow:0 18px 30px -20px rgba(80,40,10,.7)}
.rd-board .f1{background:repeating-linear-gradient(45deg,#0000 0 3px,#ffffff1f 3px 5px),#56713a;color:#fff}.rd-board .f2{background:repeating-linear-gradient(0deg,#0000 0 4px,#ffffff2b 4px 6px),repeating-linear-gradient(90deg,#0000 0 4px,#0000000d 4px 6px),#9c4a26;color:#fff}.rd-board .f3{background:repeating-linear-gradient(92deg,#0000 0 14px,#7a4a2a30 14px 16px,#0000 16px 23px,#7a4a2a1c 23px 24px),#d9a06f;color:#2c1a0d}.rd-board .f4{background:radial-gradient(circle at 30% 30%,#fffaf0 0 3px,#0000 4px) 0 0/13px 11px,#eee0c6;color:#2c1a0d}
.rd-list{width:100%;max-width:340px;border-collapse:collapse;background:#fff;border-radius:14px;overflow:clip;box-shadow:0 0 0 1px rgba(26,25,22,.07),0 24px 50px -28px rgba(26,25,22,.45);font-size:16px}.rd-list :is(th,td){padding:13px 18px;font-weight:400;text-align:left;border-bottom:1px solid var(--line)}.rd-list td{text-align:right;font-variant-numeric:tabular-nums}.rd-list .sum *{border:0;font-weight:600}
.rd-yes{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-items:center;gap:28px;width:100%;max-width:620px;padding:16px;background:#fff;border-radius:18px;box-shadow:0 34px 70px -36px rgba(20,60,40,.6)}.rd-yes .rd-room{border-radius:10px;background:#f6e6d2}.rd-yes b{font-size:22px;font-weight:500;letter-spacing:-.02em}.rd-yes p{margin-top:8px;font-size:16px;line-height:1.5;color:var(--muted)}
.rd-live .eb-app{padding:0}.rd-live .rd-room{background:linear-gradient(160deg,#fbe9d3,#f4d0b0)}.rd-live p{display:flex;justify-content:space-between;gap:16px;padding:18px 24px;font-size:16px}.rd-live span{color:var(--muted)}
@media(max-width:1180px){.rd-files{grid-template-columns:minmax(0,1fr)}.rd-pile{max-width:680px}}
@media(max-width:1000px){.rd-app .rd-hero{width:100%;margin:8px 0}.rd-pick{position:static;width:auto;margin:0 20px 20px}.rd-pick label{float:left;clear:none;width:33.3%}.rd-pick output{clear:both}}
@media(max-width:760px){.rd-app .rd-hero{width:118%;max-width:none;margin:8px 0 0 -9%}.rd-app .eb-app{overflow:clip}.rd-pick{margin:0 12px 12px}.rd-pick label{flex-direction:column;gap:8px;font-size:14px;text-align:center;line-height:1.25}.rd-pick output{clear:both}
.rd-pile{aspect-ratio:.92}.rd-pile li{width:60%;padding:8px 8px 10px;font-size:13px}.rd-pile .c{bottom:8%}.rd-yes{grid-template-columns:minmax(0,1fr);gap:14px}.rd-live p{padding:14px 16px;flex-direction:column;gap:0}}`,
  js: `const hero=document.querySelector(".rd-hero"),pick=document.querySelector(".rd-pick"),out=pick.querySelector("output b"),say=${JSON.stringify(wool)},tint=${JSON.stringify(fabrics)};
const paint=(svg,f)=>tint[f].forEach((c,i)=>svg.style.setProperty("--f"+i,c));
pick.addEventListener("change",e=>{paint(hero,e.target.value);out.textContent=say[e.target.value]+", $640"});
// Until the visitor picks one, the chair tries each fabric by itself.
const tryOn=f=>()=>{const input=pick.querySelector("[value="+f+"]");input.checked=true;input.dispatchEvent(new Event("change",{bubbles:true}))};
embarko.loop(document.querySelector(".rd-app"),["rust","moss","blue"].map(tryOn),{every:1900,rest:1900});
// The room in the browser answers the chat beside it.
const change=document.querySelector("#change"),live=change.querySelector(".rd-live");
change.addEventListener("step",e=>{paint(live.querySelector(".rd-room"),e.detail>=4?"moss":"rust")});`,
  async journey(p, capture) {
    await p.locator('.rd-pick input[value="rust"]').focus();
    await p.keyboard.press("ArrowLeft");
    assert.match(await p.locator("[data-result]").innerText(), /Moss green/);
    await capture("changed");
    await p.keyboard.press("ArrowRight");
  },
};

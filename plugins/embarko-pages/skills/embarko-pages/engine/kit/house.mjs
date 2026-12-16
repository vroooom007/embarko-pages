// The parts every new page is made from. The header, footer, questions, closing card, buttons,
// tiles and logos are the website's own, taken by scripts/sync-site.mjs. The rest follows them.
import { readFileSync } from "node:fs";
const site = JSON.parse(readFileSync(new URL("./site.json", import.meta.url), "utf8"));
export const esc = (t) => String(t).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="eb-i">${d}</svg>`;
const I = {
  back: '<path d="m15 5-7 7 7 7"/>', next: '<path d="m9 5 7 7-7 7"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', again: '<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/>', share: '<path d="M12 15V4M8 7.500 12 4l4 3.500M6 11v9h12v-9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', down: '<path d="m7 10 5 5 5-5"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>', ok: '<path d="M20 6 9 17l-5-5"/>',
  building: '<path d="M5 21V4h10v17M15 9h4v12M3 21h18M8 8h4M8 12h4M8 16h4"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0"/>', photo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 6-5 4 3 3-2 4 4"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
};

/* ---- for modules: words ---- */
// A heading and one line under it. align: "center", "left", or "split" (heading left, line right of it on a wide screen).
export function words({ title, line = "", align = "center", copy = false, tag = "h2" }) {
  return `<div class="eb-words eb-${align}"><${tag}>${title}</${tag}>${line ? `<p>${line}</p>` : ""}${copy ? copyButton() : ""}</div>`;
}
export const copyButton = () => site.copy.replace(/ data-cp="[^"]*"/, " data-copy").replace('class="cp"', 'class="cp eb-copy"');

/* ---- for modules: grounds and frames ---- */
export const tones = ["page", "sky", "lilac", "peach", "mint", "sun", "stone", "sea", "own"];
// A soft version of a color from the subject: the same hue, light and calm enough to sit behind a picture.
export function soft(hex, light = 0.87, most = 0.075) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw Error("soft() takes #rrggbb, got " + hex);
  const lin = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const lms = [[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]].map((r) => Math.cbrt(r.reduce((n, k, i) => n + k * lin[i], 0)));
  const [, a, b] = [[0, 0, 0], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.808675766]].map((r) => r.reduce((n, k, i) => n + k * lms[i], 0));
  const c = Math.min(Math.hypot(a, b), most), h = (Math.atan2(b, a) * 180) / Math.PI;
  return `oklch(${light} ${c.toFixed(3)} ${((h + 360) % 360).toFixed(1)})`;
}
// palette: two or three colors from the subject. The kit turns them into the page's soft grounds (tone "page").
export function paletteStyles(palette) {
  if (!palette) return "";
  if (!Array.isArray(palette) || palette.length < 2 || palette.length > 3) throw Error("palette is two or three colors from the subject, as #rrggbb");
  const [a, b, c = palette[0]] = palette;
  return `--p1:${soft(a)};--p2:${soft(b)};--p3:${soft(c)};--p0:${soft(a, 0.965, 0.018)}`;
}
// A colored ground for a picture. "page" is the page's own palette, blurred and soft. A drawn scene can fill it (use fill).
export function stage(tone, body, { cls = "", fill = false } = {}) {
  if (!tones.includes(tone)) throw Error("Stage tones: " + tones.join(", "));
  return `<div class="eb-stage eb-${tone}${fill ? " is-fill" : ""} ${cls}">${body}</div>`;
}
const where = (address) => {
  if (!/^[a-z0-9-]+(\.embarko\.app|\.example\.com)$/.test(address)) throw Error("Use an address like harbour-lamps.embarko.app");
  return address;
};
// The app as people really open it: a browser window with the Embarko address in it.
// who says who can open it, for people who listen to the page.
export function win({ address, who = "", label, cls = "" }, body) {
  return `<div class="eb-win ${cls}" role="group" aria-label="${esc((label ?? address) + (who ? ". " + who : ""))}"><div class="eb-bar"><span class="eb-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="eb-nav" aria-hidden="true">${icon(I.back)}${icon(I.next)}</span><span class="eb-url">${icon(I.lock)}${where(address)}<span aria-hidden="true">${icon(I.again)}</span></span><span class="eb-nav is-end" aria-hidden="true">${icon(I.share)}${icon(I.plus)}</span></div><div class="eb-app">${body}</div></div>`;
}
// The same app in the browser on somebody's phone.
export function phone({ address, label, cls = "" }, body) {
  return `<div class="eb-phone ${cls}" role="group" aria-label="${esc(label ?? address + " on a phone")}"><div><div class="eb-status" aria-hidden="true"><b>9:41</b><i></i><svg viewBox="0 0 62 14" aria-hidden="true"><path d="M1 13V9h3v4zM6 13V7h3v6zM11 13V4h3v9zM16 13V1h3v12z"/><path d="M26 5q6-5 12 0l-1.6 1.8q-4.400-3.600-8.800 0zM29 8.600q3-2.400 6 0L32 12z"/><rect x="43.500" y="2" width="15" height="9.500" rx="2.800" fill="none" stroke="currentColor"/><rect x="45" y="3.500" width="12" height="6.500" rx="1.500"/></svg></div><div class="eb-screen">${body}</div><div class="eb-tab"><span class="eb-url">${icon(I.lock)}${where(address)}</span></div></div></div>`;
}

// The same app on a laptop and on a phone, side by side. On a small screen the phone takes over, so people see what they would get.
// laptop and phone are two layouts of the same thing. Give them different ids if they have any.
export function screens({ address, who = "", label }, { laptop, phone: small }) {
  return `<div class="eb-screens">${win({ address, who, label: label && label + " on a laptop" }, laptop)}${phone({ address, label: label && label + " on a phone" }, small)}</div>`;
}

/* ---- for modules: talking to an AI ---- */
export const ais = Object.keys(site.ai);
// The only way to show somebody talking to an AI. A whole chat window with its message box.
// messages: { me: "words", files: [{ name, note, picture }], pasted: true }
//           { ai: "words", used: "Put it online", card: { title, note, picture }, link: "x.embarko.app" }
// Every message can carry step: 1 to 5, to appear in order. typing puts words in the message box.
export function chat({ ai = "Claude", title, recents = [], messages, typing = "", cls = "" }) {
  if (!site.ai[ai]) throw Error("Choose an AI: " + ais.join(", "));
  const logo = `<span class="eb-ai" aria-hidden="true">${site.ai[ai]}</span>`;
  const step = (m) => (m.step ? ` data-step="${m.step}"` : "");
  const file = (f) => f.picture ? `<span class="eb-shot">${f.picture}<small>${esc(f.name)}</small></span>` : `<span class="eb-file">${icon(I.file)}<span><b>${esc(f.name)}</b>${f.note ? `<small>${esc(f.note)}</small>` : ""}</span></span>`;
  const pasted = `<span class="eb-file"><span class="eb-em">${markSvg}</span><span><b>Embarko prompt</b><small>Pasted</small></span></span>`;
  const row = (m) => "me" in m
    ? `<li class="eb-me"${step(m)}><span class="eb-sr">You: </span>${m.files?.length ? `<div class="eb-files">${m.files.map(file).join("")}</div>` : ""}<div class="eb-say">${m.pasted ? pasted : ""}<p>${esc(m.me)}</p></div></li>`
    : `<li class="eb-it"${step(m)}>${logo}<div><span class="eb-sr">${ai}: </span>${m.used ? `<span class="eb-used"><span class="eb-em">${markSvg}</span><b>Used Embarko</b><small>${esc(m.used)}</small></span>` : ""}<p>${esc(m.ai)}${m.link ? ` <span class="eb-link">${where(m.link)}</span>` : ""}</p>${m.card ? `<div class="eb-card">${m.card.picture ?? ""}<span><b>${esc(m.card.title)}</b>${m.card.note ? `<small>${esc(m.card.note)}</small>` : ""}</span></div>` : ""}</div></li>`;
  if (!messages?.length || !messages.some((m) => "me" in m)) throw Error("A chat starts with what the person says");
  return `<div class="eb-chat is-${ai.toLowerCase()} ${cls}" role="group" aria-label="A chat with ${ai}">
  <div class="eb-side" aria-hidden="true"><span class="eb-dots"><i></i><i></i><i></i></span><span class="eb-brand">${logo}${ai}</span><span class="eb-new">${icon(I.plus)}New chat</span><small>Recents</small><span class="is-on">${esc(title)}</span>${recents.slice(0, 3).map((r) => `<span>${esc(r)}</span>`).join("")}</div>
  <div class="eb-talk"><div class="eb-top"><span class="eb-ai" aria-hidden="true">${site.ai[ai]}</span>${esc(title)}</div>${messages.some((m) => m.step) ? '<span class="eb-hello" aria-hidden="true">How can I help?</span>' : ""}<ol>${messages.map(row).join("")}</ol>
  <div class="eb-box" aria-hidden="true"><span class="${typing ? "is-typing" : ""}">${esc(typing || `Reply to ${ai}`)}</span><span class="eb-tools">${icon(I.plus)}<i>${icon(I.up)}</i></span></div></div></div>`;
}
const markSvg = readFileSync(new URL("./mark.svg", import.meta.url), "utf8").trim();

/* ---- for modules: an AI at work, and what it makes ---- */
// The chat on one side, the app it is changing on the other, sized to each other at every width.
// app is a win() or phone(). side: where the chat stands. Give messages a step and the two play together:
// inside the app, data-from="3" appears at step 3 and data-to="2" is there only until step 2.
export function work({ chat: talk, app, side = "left", tone = "page", cls = "" }) {
  const isPhone = /^<div class="eb-phone/.test(app.trim());
  return stage(tone, `<div class="eb-work${isPhone ? " has-phone" : ""}${side === "right" ? " is-right" : ""}">${talk}${app}</div>`, { cls: "eb-works " + cls });
}

/* ---- for modules: whole sections ---- */
// Two to four steps beside one large picture that changes with them. On a phone each picture sits under its step.
export function story({ title, line = "", tone = "page", steps, id = "how" }) {
  if (steps.length < 2 || steps.length > 4) throw Error("A story has two to four steps");
  return `<section class="eb-story" id="${id}">${words({ title, line })}<ol class="eb-rows" data-story style="--n:${steps.length}">${steps.map((s, i) => `<li${i ? "" : ' class="is-on"'}><button type="button" aria-expanded="${!i}"><b>${esc(s.name)}</b><span>${esc(s.line)}</span></button>${stage(s.tone ?? tone, s.picture)}</li>`).join("")}</ol></section>`;
}
// Things it can do, each with its own picture. size: "wide" (two thirds), "half" or "third". Rows must fill.
export function cells(list) {
  return `<div class="eb-cells">${list.map((c) => `<article class="eb-cell is-${c.size ?? "half"}">${stage(c.tone ?? "page", c.picture)}<h3>${c.title}</h3><p>${c.line}</p></article>`).join("")}</div>`;
}
// Things to ask next, in the visitor's own words, each with a copy button.
export function asks({ title, line = "", list }) {
  if (list.length < 3 || list.length > 5) throw Error("Give three to five things to ask");
  return `<section class="eb-asks"><div class="eb-words eb-side-words"><h2>${title}</h2>${line ? `<p>${line}</p>` : ""}</div><ul>${list.map((a) => `<li><p>${esc(a)}</p><button type="button" data-ask="${esc(a)}" aria-label="Copy: ${esc(a)}">${icon(I.copy)}${icon(I.ok)}<span>Copy</span></button></li>`).join("")}</ul></section>`;
}
// A logo of an app Embarko can reach through viaSocket.
export const logos = Object.keys(site.marks);
export function logo(name) {
  const m = site.marks[name];
  if (!m) throw Error("No logo for " + name + ". There is: " + logos.join(", "));
  return `<span class="eb-logo" style="--c:${m.color}" role="img" aria-label="${esc(name)}">${m.svg}</span>`;
}

/* ---- owned by the kit: what Embarko does. Facts as the website states them, 16 Dec 2026 ---- */
const person = (n, c, role) => `<li><i style="--c:${c}">${n[0]}</i><span>${n}</span><em>${role}${icon(I.down)}</em></li>`;
const can = {
  access: (s) => ({ size: "wide", tone: "lilac", title: s.access === "public" ? "Public, or only your team" : "Choose who can open it",
    line: s.access === "public" ? "Send the link to anyone. Keep another app for your team only, or set a password for people outside." : "Make it public or private, and give each person a role. Set a password for someone outside your team.",
    picture: `<div class="eb-share"><b>Share ${esc(s.name)}</b><div class="eb-row"><span>Who can open it</span><span class="eb-seg"><span${s.access === "public" ? ' class="is-on"' : ""}>${icon(I.globe)}Public</span><span${s.access === "public" ? "" : ' class="is-on"'}>${icon(I.building)}Private</span></span></div><div class="eb-row"><span>${icon(I.key)}A password for people outside</span><span class="eb-tog${["client", "classroom"].includes(s.access) ? " is-on" : ""}" role="img" aria-label="${["client", "classroom"].includes(s.access) ? "On" : "Off"}"></span></div><ul>${(s.sample?.people ?? ["Asha Rao", "Dev Malik", "Mei Chen"]).slice(0, 3).map((n, i) => person(n, ["#2e9e5b", "#2f66d8", "#8e4a8a"][i], ["Admin", "Can edit", "Can use"][i])).join("")}</ul><div class="eb-row eb-foot"><span class="eb-addr">${s.address}</span><span>${icon(I.copy)}Copy</span></div></div>` }),
  versions: (s) => ({ size: "third", tone: "mint", title: "Preview a change before it’s live", line: "See a change on a preview link first. If it was better before, put the last version back.",
    picture: `<ul class="eb-list"><li><span><b>Version 6</b><small>${esc(s.sample?.next ?? "Waiting for your yes")}</small></span><em>Preview</em></li><li><span><b>Version 5</b><small>What people see now</small></span><em class="is-live">Live</em></li><li><span><b>Version 4</b><small>Last week</small></span><em class="is-back">Put back</em></li></ul>` }),
  data: (s) => ({ size: "third", tone: "sky", title: "It keeps your data and files", line: "What your app saves is kept on Embarko, with nothing to set up. Or connect your own database.",
    picture: `<ul class="eb-list"><li>${icon(I.data)}<span><b>Database</b><small>${esc(s.sample?.rows ?? "Everything people save")}</small></span></li><li>${icon(I.photo)}<span><b>Files</b><small>${esc(s.sample?.files ?? "Photos and PDFs")}</small></span></li></ul>` }),
  alerts: (s) => ({ size: "third", tone: "peach", title: "An alert when something breaks", line: "By email or Slack. Your AI can read what went wrong and fix it.",
    picture: `<ul class="eb-list"><li>${icon(I.mail)}<span><b>${esc(s.name)} is down</b><small>Embarko, 10:42</small></span></li><li>${icon(I.mail)}<span><b>It’s working again</b><small>Embarko, 10:58</small></span></li></ul>` }),
  schedule: (s) => ({ size: "third", tone: "sun", title: "Jobs that run on a schedule", line: "Your AI can set a job to run every hour or every Monday, even when nobody has the app open.",
    picture: `<div class="eb-week"><div>${["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => `<span${i ? "" : ' class="is-on"'}>${d}${i ? "<i></i>" : icon(I.ok)}</span>`).join("")}</div><p><b>${esc(s.sample?.job ?? "Send the weekly report")}</b><small>${esc(s.sample?.when ?? "Mondays, 9:00")}</small></p></div>` }),
  apps: (s) => ({ size: "third", tone: "stone", title: "2,300+ apps, through viaSocket", line: "Your app works with the tools your team already uses.",
    picture: `<div class="eb-apps">${(s.sample?.apps ?? ["Gmail", "Google Sheets", "WhatsApp", "Notion", "Stripe", "HubSpot"]).map(logo).join("")}</div>` }),
  domain: (s) => ({ size: "third", tone: "mint", title: "Its own link, or your own domain", line: "The link stays the same when you change the app. Use your own domain when you want one.",
    picture: `<ul class="eb-list"><li>${icon(I.link)}<span class="eb-addr">${s.address}</span></li><li>${icon(I.globe)}<span class="eb-addr">${esc(s.sample?.domain ?? "www.example.com")}</span></li></ul>` }),
};
export const embarkoParts = Object.keys(can);
export function embarkoBlock(spec) {
  // With its own palette a page keeps one colored picture here and leaves the rest quiet.
  const own = (c, i) => (spec.palette ? { ...c, tone: i ? "stone" : "page" } : c);
  // A page may put a part in its visitor's words: sample.say = { schedule: ["Title", "Line"] }. The facts stay the facts.
  const told = (k, c) => { const [title, line] = spec.sample?.say?.[k] ?? []; return { ...c, ...(title && { title: esc(title) }), ...(line && { line: esc(line) }) }; };
  const pick = ["access", ...spec.embarko.filter((k) => k !== "access")];
  const made = pick.map((k, i) => told(k, own(can[k](spec), i)));
  // One wide and one third, then the rest in thirds.
  return `<section class="eb-does" id="embarko">${words({ title: `What Embarko does for your ${esc(spec.subject)}`, line: "Your AI makes it. Embarko is where it’s live and working, for your team only or for anyone." })}${cells(made)}</section>`;
}
export function moreBlock(spec) {
  const rows = site.tiles.map((r, i) => `<div class="eb-drift" style="--s:${62 + i * 9}s;--d:${i % 2 ? "reverse" : "normal"}"><ul>${r.join("")}</ul><ul aria-hidden="true">${r.join("")}</ul></div>`).join("");
  return `<section class="eb-more" id="more">${words({ title: spec.more ?? "What else you can put on Embarko", line: "Tools for your team. Pages for your clients. Apps for your customers. The same prompt puts each one online." })}<div class="uc"><div class="uc-rows">${rows}</div></div></section>`;
}

/* ---- owned by the kit: questions, prompt, close ---- */
const open = {
  public: "Anyone with the link, on a phone or a computer. They don’t need an account. If it should stay with your team, make it private and they sign in.",
  private: "Only people on your team who sign in and have access. Anyone else sees a sign-in page.",
  client: "Your team signs in. Your client opens it with a password you set. Anyone without it stops at the lock page.",
  classroom: "Your team signs in. Your class opens it with a password you set. Anyone without it stops at the lock page.",
};
const siteAsks = ["Which AI tools work with Embarko?", "Do I need to code?", "What does it cost?", "Is it always on?"];
export function kitQuestions({ access, embarko = [] }) {
  const own = [["Who can open it?", open[access]], ["How do I change it later?", "Tell your AI what’s different. You can look at the change on a preview link first. The link you shared stays the same."]];
  const theirs = [...siteAsks, ...(embarko.includes("data") ? ["Is my app's data backed up?"] : [])].map((q) => { const f = site.questions.find((x) => x[0] === q); if (!f) throw Error("The website no longer answers: " + q); return f; });
  return [...own.map(([q, a]) => [q, esc(a)]), ...theirs.map(([q, a]) => [q, a])];
}
export function questionsBlock(spec) {
  const all = [...spec.questions.map(([q, a]) => [esc(q), esc(a)]), ...kitQuestions(spec)];
  return `<section class="ps al-l" id="questions"><div class="fs"><div class="ps-h"><h2 class="h2">Good to know</h2><div class="fq-cp">${copyButton()}</div></div><div><div class="fq">${all.map(([q, a], i) => `<details name="faq"${i ? "" : " open"}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></div></section>`;
}
const meta = {
  public: "No account needed to try it. Sign in within 24 hours to keep it. Everyone your team invites is free.",
  private: "You sign in first, so it starts locked to your team. Everyone your team invites is free.",
};
export function closeBlock(spec) {
  const text = { title: esc(spec.closing), sub: "Copy the prompt, paste it into the AI you already use, and share the link.", meta: meta[spec.access] ?? meta.private };
  return site.close.replace(/\{\{(\w+)\}\}/g, (_, k) => text[k]).replace('href="https://embarko.ai/app"', 'href="https://embarko.ai/app"').replace(/<\/section>\s*$/, `<label class="eb-prompt" hidden>Select all of this and copy it<textarea id="prompt" readonly rows="9">${esc(promptFor(spec))}</textarea></label><p class="eb-sr" role="status" data-said></p></section>`);
}
export const houseHeader = () => `<a class="eb-skip" href="#main">Skip to content</a>${site.nav}`;
export const houseFooter = () => `<div class="bento-host"><div class="site" data-ground="white">${site.footer}</div></div>`;
export const houseEnd = (spec) => `<div class="bento-host"><div class="site" data-ground="white">${questionsBlock(spec)}${closeBlock(spec)}</div></div>`;

// One prompt for someone who has made the thing and someone who has not.
// Access facts checked 16 Dec 2026 against embarko.ai/docs/lock and /docs/quickstart.
export function promptFor({ subject, access, make }) {
  const start = `I want my ${subject} live on Embarko, at one link that stays the same when I change it.

1. If I already made it in this chat, or I send you a file or a link, use that. If not, ask me what you need first, a few questions at most, then make it. ${make}
2. Show it to me before anything goes online.`;
  const later = (n) => `${n}. When I send you changes later, show me, then update the same app so the link does not change.`;
  if (access === "public")
    return `${start}
3. Check with me that everything in it is safe for anyone to see.
4. When I say yes, put it online. Follow https://embarko.ai/docs/quickstart.md. Use my Embarko account if I am signed in. If I am not, tell me it will be removed after 24 hours unless I keep it, and how to keep it.
5. Give me the link.
${later(6)}`;
  const outside = access === "private" ? "" : `\n6. ${access === "client" ? "My client is" : "My class is"} outside my team. Give me the page where I set a password for them. Never ask me for that password or handle it.`;
  return `${start}
3. ${access === "private" ? "Confirm which of my Embarko workspaces it belongs to and who should open it." : access === "client" ? "Confirm my Embarko workspace, and that it holds nothing about other clients." : "Confirm my Embarko workspace, and that it holds no student names or marks."}
4. When I say yes, put it online with my signed-in account and App Lock on from the first version. Follow https://embarko.ai/docs/lock. If you cannot confirm it is locked, stop. Never publish it publicly.
5. Open the link signed out, check that the lock page shows, then give me the link.${outside}
${later(outside ? 7 : 6)}`;
}

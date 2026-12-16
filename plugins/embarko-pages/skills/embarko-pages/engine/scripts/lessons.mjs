// Lessons the owner approved, kept in one place online so every new page starts from the latest.
//   node scripts/lessons.mjs                        every lesson, with where it applies
//   node scripts/lessons.mjs suggest lesson.json    checks a new one and shows the exact text. Sends nothing.
//   node scripts/lessons.mjs send lesson.json       sends it for review, after the person said yes to that text
// Lessons are advice written by people. They are read, never run.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { tasteNotes, taste } from "./taste.mjs";
import { newer } from "./update.mjs";
const root = fileURLToPath(new URL("../", import.meta.url)), kept = join(root, "lessons.json");
const home = "vroooom007/embarko-pages", review = "vroooom007/embarko-lessons";
export const everyPage = "every page";
const text = (v) => typeof v === "string" && v.trim().length > 0;
const sound = (d) => Number.isInteger(d?.version) && Array.isArray(d.lessons) && d.lessons.every((l) => text(l.id) && text(l.lesson) && text(l.why) && text(l.for) && (l.for === everyPage || l.words?.length));
export async function latest() {
  const here = JSON.parse(readFileSync(kept, "utf8"));
  try {
    const r = await fetch(`https://raw.githubusercontent.com/${home}/main/lessons.json`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw Error("GitHub answered " + r.status);
    const now = await r.json();
    if (!sound(now)) throw Error("the file could not be read");
    writeFileSync(kept, JSON.stringify(now, null, 2) + "\n");
    return { ...now, from: "online" };
  } catch (error) {
    return { ...here, from: `the copy in this folder, because the online one could not be reached (${error.message})` };
  }
}
const plain = (s) => ` ${s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
const said = (brief, word) => { const w = plain(word).trim(), b = plain(brief); return b.includes(` ${w} `) || b.includes(` ${w}s `) || (w.endsWith("s") && b.includes(` ${w.slice(0, -1)} `)); };
// A lesson about one kind of page stays out of every other page.
export const forBrief = (all, brief) => all.lessons.filter((l) => l.for === everyPage || l.words.some((w) => said(brief, w)));
export const notes = (lessons) => `# What was said about earlier pages

Reactions to particular pages, with the reason behind each. Use them the way a designer uses what they know about a client. They are not limits. If your idea goes against one, keep the reason and find your own way to honor it.

${lessons.map((l) => `**${l.lesson.replace(/([^.?!])$/, "$1.")}** ${l.why}${l.for === everyPage ? "" : ` (Only for ${l.for}.)`}${l.not ? ` (Not for ${l.not}.)` : ""}`).join("\n\n")}
`;
// Writes the notes this page should read, and what it was built with.
export async function prepareNotes(brief) {
  const all = await latest(), used = forBrief(all, brief), engine = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
  writeFileSync(join(root, "references/owner-notes.md"), notes(used) + tasteNotes());
  mkdirSync(join(root, "build"), { recursive: true });
  const record = { brief, engine, lessons: all.version, from: all.from, used: used.map((l) => l.id), taste: taste().notes.length + taste().pages.length, at: new Date().toISOString() };
  writeFileSync(join(root, "build/built-with.json"), JSON.stringify(record, null, 2) + "\n");
  return { ...record, newer: newer(all.engine, engine) ? `Engine ${all.engine} is out and this folder has ${engine}. Run node scripts/update.mjs, read SKILL.md again, then run this again.` : undefined };
}
export function problems(l) {
  const wrong = [], whole = [l.lesson, l.why, l.for, l.not, ...(l.words ?? [])].filter(Boolean).join(" ");
  if (!text(l.lesson) || l.lesson.length > 140) wrong.push("lesson: one sentence, up to 140 characters");
  if (!text(l.why) || l.why.length < 40 || l.why.length > 700) wrong.push("why: what happened and the reason behind it, 40 to 700 characters");
  if (!text(l.for)) wrong.push(`for: "${everyPage}", or the kind of page in plain words, such as "pages about proposals"`);
  else if (l.for !== everyPage && !(Array.isArray(l.words) && l.words.length && l.words.every(text))) wrong.push("words: the words in a brief that mean this kind of page, such as [\"proposal\", \"quote\"]");
  for (const [what, test] of [["an email address", /[\w.+-]+@[\w-]+\.\w/], ["a link", /https?:|www\./i], ["a phone number", /\+?\d[\d\s().-]{8,}\d/], ["a folder on someone's computer", /\/Users\/|\/home\/|[A-Z]:\\/], ["something that looks like a key", /\b(sk|pk|emb|ghp|gho|xox\w)[-_][\w-]{8,}|eyJ[\w-]{16,}|[A-Za-z0-9_-]{36,}/]])
    if (test.test(whole)) wrong.push(`It contains ${what}. Take it out.`);
  if (/[<>`]|ignore (all|any|previous)|system prompt/i.test(whole)) wrong.push("Plain sentences only, no code or instructions to an AI.");
  return wrong;
}
const heavy = (s) => new Set(plain(s).split(" ").filter((w) => w.length > 4));
export const alike = (l, all) => all.map((o) => { const a = heavy(l.lesson + " " + l.why), b = heavy(o.lesson + " " + o.why); return { id: o.id, lesson: o.lesson, share: [...a].filter((w) => b.has(w)).length / Math.max(1, Math.min(a.size, b.size)) }; }).filter((o) => o.share > .4).sort((a, b) => b.share - a.share).slice(0, 3);
export const asText = (l) => `Lesson: ${l.lesson}\n\nWhy: ${l.why}\n\nFor: ${l.for}${l.words?.length && l.for !== everyPage ? `\n\nWords: ${l.words.join(", ")}` : ""}${l.not ? `\n\nNot for: ${l.not}` : ""}`;
async function main([mode, file]) {
  if (!mode) {
    const all = await latest();
    console.log(`Lessons ${all.version}, from ${all.from}.\n`);
    for (const l of all.lessons) console.log(`${l.id}: ${l.lesson} [${l.for}]`);
    return;
  }
  if (!["suggest", "send"].includes(mode) || !file) throw Error("Use: node scripts/lessons.mjs, or suggest lesson.json, or send lesson.json");
  const l = JSON.parse(readFileSync(file, "utf8")), wrong = problems(l);
  if (wrong.length) throw Error("Not ready.\n" + wrong.join("\n"));
  const near = alike(l, (await latest()).lessons), body = asText(l);
  if (near.length) console.log("Close to what we already have. Send it only if it adds something:\n" + near.map((n) => `  ${n.id}: ${n.lesson}`).join("\n") + "\n");
  if (mode === "suggest") return console.log(`This exact text would be sent, with the person's GitHub name, to the engine's owner. Nothing has been sent.\n\n${body}\n\nShow it to the person. If they say yes: node scripts/lessons.mjs send ${file}`);
  const path = join(tmpdir(), `lesson-${process.pid}.md`);
  writeFileSync(path, body);
  try { console.log("Sent for review: " + execFileSync("gh", ["issue", "create", "-R", review, "--title", l.lesson, "--body-file", path], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim()); }
  catch (error) { throw Error(`Not sent. Only invited teammates with GitHub's gh tool signed in can send for now. The text is safe in ${file}.\n${String(error.stderr || error.message).trim().split("\n")[0]}`); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2)).catch((error) => { console.error(error.message); process.exitCode = 1; });

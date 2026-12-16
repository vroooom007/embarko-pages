// What this person likes, kept on their own computer and used on every page they make. Never sent anywhere.
//   node scripts/taste.mjs                                  what is remembered
//   node scripts/taste.mjs like "soft drawn scenes" "they feel calm"
//   node scripts/taste.mjs dislike "three lines under a heading" "nobody reads them"
//   node scripts/taste.mjs keep <slug> "what they liked"    keeps a page they liked as a reference
//   node scripts/taste.mjs forget <number or page>
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homedir } from "node:os";
import { join } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url)), dir = process.env.EMBARKO_PAGES_HOME || join(homedir(), ".embarko-pages"), file = join(dir, "taste.json");
export const where = file;
export const taste = () => { try { const t = JSON.parse(readFileSync(file, "utf8")); return { notes: t.notes ?? [], pages: t.pages ?? [] }; } catch { return { notes: [], pages: [] }; } };
const save = (t) => { mkdirSync(dir, { recursive: true }); writeFileSync(file, JSON.stringify(t, null, 2) + "\n"); };
export const tasteNotes = (t = taste()) => (t.notes.length || t.pages.length ? `
# What this person likes

From the person you are working for. Where it differs from the notes above, theirs wins on their page. What is true, readable and accessible still holds.

${[...t.notes.map((n) => `- ${n.likes ? "Likes" : "Doesn’t like"}: ${n.what}${n.why ? ` Why: ${n.why}` : ""}`), ...t.pages.map((p) => `- Liked the page ${p.slug}${p.why ? `: ${p.why}` : ""}. Picture: ${join(dir, "pages", p.slug + ".jpg")}. Learn what they liked in it. Do not repeat it.`)].join("\n")}
` : "");
function main([mode, a, b]) {
  const t = taste(), today = new Date().toISOString().slice(0, 10);
  if (!mode) return console.log(t.notes.length || t.pages.length ? [...t.notes.map((n, i) => `${i + 1}. ${n.likes ? "Likes" : "Doesn’t like"}: ${n.what}`), ...t.pages.map((p) => `Page ${p.slug}${p.why ? ": " + p.why : ""}`)].join("\n") + `\n\nKept in ${file}` : "Nothing remembered yet.");
  if (["like", "dislike"].includes(mode) && a?.trim()) {
    const same = t.notes.findIndex((n) => n.what.toLowerCase() === a.trim().toLowerCase());
    if (same >= 0) t.notes.splice(same, 1); // they changed their mind, or said it again
    t.notes.push({ likes: mode === "like", what: a.trim(), why: b?.trim() || undefined, at: today });
  } else if (mode === "keep" && /^[a-z][a-z0-9-]+$/.test(a ?? "")) {
    const sheet = join(root, "build/review", a, "sheet.jpg");
    if (!existsSync(sheet)) throw Error("Render the page first: " + a);
    mkdirSync(join(dir, "pages"), { recursive: true });
    copyFileSync(sheet, join(dir, "pages", a + ".jpg"));
    copyFileSync(join(root, "landings", a + ".mjs"), join(dir, "pages", a + ".mjs"));
    t.pages = [...t.pages.filter((p) => p.slug !== a), { slug: a, why: b?.trim() || undefined, at: today }];
  } else if (mode === "forget" && a) {
    if (/^\d+$/.test(a) && t.notes[a - 1]) t.notes.splice(a - 1, 1);
    else if (t.pages.some((p) => p.slug === a)) { t.pages = t.pages.filter((p) => p.slug !== a); for (const e of [".jpg", ".mjs"]) rmSync(join(dir, "pages", a + e), { force: true }); }
    else throw Error("Nothing called " + a);
  } else throw Error('Use: like "what" "why", dislike "what" "why", keep <page>, forget <number or page>, or nothing to see the list');
  save(t);
  console.log("Remembered on this computer only: " + file);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; }

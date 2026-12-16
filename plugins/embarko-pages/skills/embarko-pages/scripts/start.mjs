// Puts the engine in the person's own folder, or brings their copy up to date. Their pages are kept.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";
const engine = fileURLToPath(new URL("../engine/", import.meta.url)), to = resolve(process.argv[2] ?? "embarko-pages");
const about = (dir) => { try { return JSON.parse(readFileSync(join(dir, "package.json"), "utf8")); } catch { return {}; } };
const now = about(engine), had = about(to);
if (existsSync(to) && readdirSync(to).length && had.name !== now.name) {
  console.error(`${to} already has something else in it. Run this again with another folder at the end.`);
  process.exit(1);
}
mkdirSync(to, { recursive: true });
if (had.version !== now.version) cpSync(engine, to, { recursive: true });
console.log(`${had.version === now.version ? "Already up to date" : had.version ? `Updated from ${had.version}` : "Ready"}: engine ${now.version} in ${to}`);
if (!existsSync(join(to, "node_modules/playwright"))) console.log("First time here: run npm install in that folder.");
console.log("Next: read SKILL.md in that folder and follow it.");

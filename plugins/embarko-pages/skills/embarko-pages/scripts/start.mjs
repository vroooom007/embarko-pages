// Puts the engine in the person's own folder, or brings their copy up to date. Their pages are kept.
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { bringUpToDate } from "../engine/scripts/update.mjs";
try {
  console.log(await bringUpToDate(resolve(process.argv[2] ?? "embarko-pages"), fileURLToPath(new URL("../engine", import.meta.url))));
  console.log("Next: read SKILL.md in that folder and follow it.");
} catch (error) { console.error(error.message); process.exitCode = 1; }

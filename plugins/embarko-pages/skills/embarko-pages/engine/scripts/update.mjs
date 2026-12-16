// Brings this folder up to the newest engine on GitHub. Pages people made are kept.
//   node scripts/update.mjs
// It only ever takes the engine from the owner's public repository, and only when the version there is higher.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
export const home = "vroooom007/embarko-pages";
const about = (dir) => { try { return JSON.parse(readFileSync(join(dir, "package.json"), "utf8")); } catch { return {}; } };
export const newer = (a, b) => { const [x, y] = [a, b].map((v) => String(v ?? "0").split(".").map(Number)); for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0); return false; };
async function online(than) {
  const ask = async (url, ms) => { const r = await fetch(url, { signal: AbortSignal.timeout(ms) }); if (!r.ok) throw Error("GitHub answered " + r.status); return r; };
  const { engine } = await (await ask(`https://raw.githubusercontent.com/${home}/main/lessons.json`, 8000)).json();
  if (!newer(engine, than)) return null;
  const box = mkdtempSync(join(tmpdir(), "embarko-pages-")), file = join(box, "engine.tar.gz");
  writeFileSync(file, Buffer.from(await (await ask(`https://codeload.github.com/${home}/tar.gz/refs/heads/main`, 60000)).arrayBuffer()));
  execFileSync("tar", ["-xzf", "engine.tar.gz"], { cwd: box });
  const dir = join(box, readdirSync(box).find((f) => f !== "engine.tar.gz"), "plugins/embarko-pages/skills/embarko-pages/engine");
  if (about(dir).name !== "embarko-pages") throw Error("the download was not the engine");
  return { dir, done: () => rmSync(box, { recursive: true, force: true }) };
}
// to: the working folder. packed: the engine that came with the plugin, used when GitHub has nothing newer.
export async function bringUpToDate(to, packed) {
  const had = about(to).version, other = existsSync(to) && readdirSync(to).length && about(to).name !== "embarko-pages";
  if (other) throw Error(`${to} already has something else in it. Use another folder.`);
  let from = packed && newer(about(packed).version, had) ? packed : null, got = null, note = "";
  try { got = await online(from ? about(from).version : had); } catch (error) { note = ` GitHub could not be checked (${error.message}).`; }
  if (got) from = got.dir;
  if (from) { mkdirSync(to, { recursive: true }); cpSync(from, to, { recursive: true }); }
  got?.done();
  const now = about(to).version;
  return `${!had ? `Ready: engine ${now}` : from ? `Updated from ${had} to ${now}` : `Engine ${now}, nothing newer`} in ${to}.${note}${existsSync(join(to, "node_modules/playwright")) ? "" : "\nFirst time here: run npm install in that folder."}`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  bringUpToDate(fileURLToPath(new URL("../", import.meta.url)).replace(/[\\/]$/, "")).then(console.log, (error) => { console.error(error.message); process.exitCode = 1; });

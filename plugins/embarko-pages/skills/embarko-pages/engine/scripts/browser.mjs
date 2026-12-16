// One Chromium for every script. Looks for Playwright here first, then beside the engine, and
// uses Chrome, Edge or Brave if Playwright's own browser was never downloaded.
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { pathToFileURL } from "node:url";
import { join, resolve } from "node:path";
async function playwright() {
  for (const from of [process.env.PLAYWRIGHT_MODULE && pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href, "playwright", "../tools/node_modules/playwright/index.mjs"].filter(Boolean)) {
    const found = await import(from).catch(() => null);
    if (found) return found.chromium ?? found.default.chromium;
  }
  throw Error("Playwright is missing. Run npm install in this folder.");
}
// Browsers already on this computer: ones Playwright downloaded for another project, then Brave.
function already() {
  const home = homedir(), win = process.env.LOCALAPPDATA, cache = process.env.PLAYWRIGHT_BROWSERS_PATH || (process.platform === "darwin" ? join(home, "Library/Caches/ms-playwright") : win ? join(win, "ms-playwright") : join(home, ".cache/ms-playwright"));
  const find = (dir, deep = 0) => (deep > 2 || !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? find(join(dir, f.name), deep + 1) : /^(chrome-headless-shell|headless_shell)(\.exe)?$/.test(f.name) ? [join(dir, f.name)] : [])));
  const downloaded = existsSync(cache) ? readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort((a, b) => b.split("-")[1] - a.split("-")[1]).flatMap((d) => find(join(cache, d))) : [];
  const brave = ["/Applications/Brave Browser.app/Contents/MacOS/Brave Browser", "/usr/bin/brave-browser", "/usr/bin/chromium", "/usr/bin/chromium-browser", ...["PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"].filter((k) => process.env[k]).map((k) => join(process.env[k], "BraveSoftware/Brave-Browser/Application/brave.exe"))];
  return [...downloaded, ...brave.filter(existsSync)];
}
export async function launchBrowser() {
  const chromium = await playwright();
  if (process.env.CHROMIUM_PATH) return chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  let first;
  for (const option of [{}, { channel: "chrome" }, { channel: "msedge" }, ...already().map((executablePath) => ({ executablePath }))]) {
    try { return await chromium.launch(option); } catch (error) { first ??= error; }
  }
  if (!/Executable doesn.t exist/i.test(first.message)) throw first;
  throw Error("No browser found. Install Google Chrome, Edge or Brave, or run npx playwright install chromium.");
}

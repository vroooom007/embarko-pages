// One Chromium for every script. Looks for Playwright here first, then beside the engine, and
// uses Google Chrome if Playwright's own browser was never downloaded.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
async function playwright() {
  for (const from of [process.env.PLAYWRIGHT_MODULE && pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href, "playwright", "../tools/node_modules/playwright/index.mjs"].filter(Boolean)) {
    const found = await import(from).catch(() => null);
    if (found) return found.chromium ?? found.default.chromium;
  }
  throw Error("Playwright is missing. Run npm install in this folder.");
}
export async function launchBrowser() {
  const chromium = await playwright();
  try {
    return await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  } catch (error) {
    if (!/Executable doesn.t exist/i.test(error.message)) throw error;
    return chromium.launch({ channel: "chrome" }).catch(() => { throw Error("No browser found. Install Google Chrome, or run npx playwright install chromium."); });
  }
}

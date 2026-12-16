// Opens a page the way a visitor does: every button, every step, every question, by keyboard and by touch.
import assert from "node:assert/strict";
import { landingIds } from "./landings.mjs";
import { houseTask, houseClose } from "./house-journey.mjs";
export { launchBrowser } from "./browser.mjs";
// Says what is too wide, not only that something is.
const wide = (p) => p.evaluate(() => { if (Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) <= innerWidth) return ""; const out = [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && ![...e.children].some((c) => c.getBoundingClientRect().right > innerWidth + 1)).slice(0, 3).map((e) => (e.closest("section")?.id ? "#" + e.closest("section").id + " " : "") + e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).join(".") : "")); return "Horizontal overflow. Look at " + (out.join(", ") || "something positioned outside its box"); });
export const trials = {};
export const tasks = Object.fromEntries(landingIds.map((id) => [id, (p, capture) => houseTask(id, p, capture)]));
export async function verifyJourney(browser, slug, width, task = tasks[slug], options = {}) {
  const p = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: width < 600, reducedMotion: "reduce" }), errors = [];
  p.setDefaultTimeout(3000);
  try {
    p.on("pageerror", (err) => errors.push(err.message));
    await p.route(/^https?:/, (route) => route.abort());
    await p.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text) => { if (window.denyCopy) throw Error("Simulated denial"); window.copied = text; } } }));
    await p.goto(options.url ?? new URL("../browser/" + slug + ".html", import.meta.url).href);
    await p.evaluate(() => document.fonts.ready);
    const layout = async () => assert.equal(await wide(p), "");
    const capture = async (state) => { await layout(); if (options.capture) await options.capture(p, state); };
    await layout();
    assert.equal(await p.locator("main h1").count(), 1);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].filter((a) => a.hash && !document.getElementById(a.hash.slice(1))).map((a) => a.hash)), [], "Broken local links");
    await capture("initial");
    await task(p, capture);
    await layout();
    await houseClose(slug, p);
    await layout();
    assert.deepEqual(errors, []);
    return { slug, width, result: "passed" };
  } finally {
    await p.close();
  }
}

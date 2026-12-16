// One image that shows the page as a reviewer should first see it.
// node scripts/sheet.mjs <slug>            review sheet for one page
// node scripts/sheet.mjs --exemplars       refresh library/exemplars
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { randomInt } from "node:crypto";
import { launchBrowser } from "./browser.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
const b64 = (f) => "data:image/jpeg;base64," + readFileSync(f).toString("base64");
async function compose(browser, columns, { height, out, code, quality = 84 }) {
  const p = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  try {
    await p.setContent(`<style>*{box-sizing:border-box;margin:0}body{background:#6f6f6f;font:600 15px system-ui;color:#fff}main{position:relative;padding-bottom:70px!important;display:inline-flex;gap:14px;padding:12px;align-items:start}figure{display:grid;gap:6px}.w{overflow:hidden;background:#fff;max-height:${height}px}img{display:block}</style>
      <main>${code ? `<figure style="position:absolute;right:26px;bottom:24px;background:#111;padding:12px 16px;border-radius:6px;font-size:20px">${code}</figure>` : ""}${columns.map(({ label, file, width, blur, from }) => `<figure><figcaption style="min-height:1.2em">${label}</figcaption><div class="w" style="width:${width}px"><img src="${b64(file)}" width="${width}" style="margin-top:-${from ?? 0}px;${blur ? `filter:blur(${blur}px)` : ""}"></div></figure>`).join("")}</main>`);
    await p.waitForFunction(() => [...document.images].every((i) => i.complete));
    const jpeg = await p.locator("main").screenshot({ type: "jpeg", quality });
    writeFileSync(out, jpeg);
  } finally {
    await p.close();
  }
}
const size = (f) => { // JPEG size without a library
  const b = readFileSync(f); let i = 2;
  while (i < b.length) { const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }; i += 2 + n; }
};
// A long page, cut into columns so it stays readable.
function slices(file, label, width, height) {
  const { w, h } = size(file), tall = (height * w) / width, n = Math.ceil(h / tall);
  return Array.from({ length: n }, (_, i) => ({ label: i ? "" : label, file, width, from: (i * tall * width) / w }));
}
export async function reviewSheet(browser, slug, dir = root + "build/review/" + slug + "/") {
  const has = (n) => existsSync(dir + n + ".jpg"), f = (n) => dir + n + ".jpg";
  if (!has("1440-initial") || !has("390-initial")) return null;
  const same = (a, b) => readFileSync(f(a)).equals(readFileSync(f(b)));
  const code = randomInt(1000, 9999).toString(), out = dir + "sheet.jpg", phone = dir + "sheet-phone.jpg";
  const steps = [2, 3, 4].filter((i) => has("1440-step-" + i));
  // Half the code is printed on each sheet, so a review can prove both were opened.
  await compose(browser, [
    { label: "Squint", file: f("1440-initial"), width: 130, blur: 2 },
    ...slices(f("1440-initial"), "Desktop, top to bottom", 600, 1060),
    ...(has("1440-changed") && !same("1440-initial", "1440-changed") ? slices(f("1440-changed"), "After the visitor acts", 600, 1060).slice(0, 2) : []),
  ], { height: 1060, out, code: "Look code, first two digits: " + code.slice(0, 2) });
  if (steps.length) await compose(browser, steps.map((i) => ({ label: "Step " + i, file: f("1440-step-" + i), width: 760 })), { height: 800, out: dir + "steps.jpg" });
  await compose(browser, [
    ...slices(f("390-initial"), "Phone, top to bottom", 300, 1060),
    { label: "320px", file: f(has("320-changed") ? "320-changed" : "390-initial"), width: 150 },
  ], { height: 1060, out: phone, code: "Look code, last two digits: " + code.slice(2) });
  // The large screen on its own sheet. Space that looks fine at 1440 can fall apart here.
  const wide = has("1728-initial") ? dir + "sheet-wide.jpg" : null;
  if (wide) await compose(browser, slices(f("1728-initial"), "Large screen, 1728px", 720, 1060), { height: 1060, out: wide });
  return { out, phone, wide, code };
}
// The whole page in pieces you can read at full size.
export async function views(browser, slug, dir = root + "build/review/" + slug + "/") {
  rmSync(dir + "views", { recursive: true, force: true });
  mkdirSync(dir + "views", { recursive: true });
  for (const [file, kind, width, tall, across] of [["1728-initial", "large", 1728, 1400, 1], ["1440-initial", "desktop", 1440, 1300, 1], ["390-initial", "phone", 390, 1300, 4]]) {
    if (!existsSync(dir + file + ".jpg")) continue;
    const { w, h } = size(dir + file + ".jpg"), n = Math.ceil((h * width) / w / tall);
    for (let i = 0; i * across < n; i++)
      await compose(browser, Array.from({ length: Math.min(across, n - i * across) }, (_, k) => ({ label: "", file: dir + file + ".jpg", width, from: (i * across + k) * tall })), { height: tall, out: `${dir}views/${kind}-${i + 1}.jpg`, quality: 80 });
  }
}
export async function exemplarSheets(browser, ids) {
  const dir = root + "library/exemplars/";
  mkdirSync(dir, { recursive: true });
  for (const id of ids) {
    const from = root + "build/review/" + id + "/";
    await compose(browser, slices(from + "1440-initial.jpg", id, 640, 1300), { height: 1300, out: dir + id + ".jpg" });
    await compose(browser, slices(from + "390-initial.jpg", id + ", phone", 280, 1300), { height: 1300, out: dir + id + "-phone.jpg" });
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { exemplars } = await import("./direct.mjs");
  const browser = await launchBrowser();
  try {
    if (process.argv[2] === "--exemplars") await exemplarSheets(browser, exemplars);
    else console.log((await reviewSheet(browser, process.argv[2])).out);
  } finally {
    await browser.close();
  }
}

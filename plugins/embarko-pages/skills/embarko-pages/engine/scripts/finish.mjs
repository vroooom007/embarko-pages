// Review the actual standalone bundle, keeping research files outside the page.
import {
  readFileSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
  existsSync,
} from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { readZip } from "./zip.mjs";
import assert from "node:assert/strict";
import { inspectDesign } from "./design-review.mjs";
import { landingIds } from "./landings.mjs";
import { reviewSheet, views } from "./sheet.mjs";
import { exemplars } from "./direct.mjs";
import { presence, likeness } from "./presence.mjs";
import { inspectDiscovery, words } from "./discovery.mjs";
import { legacy, isHouse } from "./eras.mjs";
import { inspectClarity } from "./clarity.mjs";
import { kitQuestions } from "../kit/house.mjs";
import { loadLanding } from "./landings.mjs";
import { pageMarkdown } from "./markdown.mjs";
import { inspectEffect } from "./inspect-effect.mjs";
import { bundles } from "./assets.mjs";
import { launchBrowser, verifyJourney, tasks, trials } from "./journeys.mjs";

const slug = process.argv[2];
if (!Object.hasOwn(bundles, slug))
  throw Error("Choose a registered page: " + Object.keys(bundles).join(", "));
const root = fileURLToPath(new URL("../", import.meta.url));
const zip = join(root, "build", slug + ".zip");
const out = join(root, "build/review", slug);
const files = bundles[slug].map((f) => [
  f,
  f === slug + ".html" ? "index.html" : f,
]);
const issues = [];
const results = [];
const design = [];
const interactionFlags = [];
const receipt = join(out, "checks.json");
if (
  !readFileSync(join(root, "browser/index.html"), "utf8").includes(
    'href="' + slug + '.html"',
  )
)
  issues.push("Add the preview to browser/index.html");
const task = tasks[slug] ?? trials[slug];
if (!task) issues.push("Register a task in scripts/journeys.mjs");
if (!tasks[slug] && trials[slug])
  issues.push("Frozen trial. A release requires a full journey in tasks.");
mkdirSync(out, { recursive: true });
writeFileSync(receipt, JSON.stringify({ slug, status: "incomplete" }));
const tmp = mkdtempSync(join(out, "bundle-"));
if (landingIds.includes(slug) && !legacy.includes(slug)) {
  const spec = await loadLanding(slug);
  const html = readFileSync(join(root, "browser", slug + ".html"), "utf8");
  const read = inspectDiscovery(html, isHouse(slug) ? { lines: kitQuestions(spec).map((q) => words(q[1])), hooks: [], search: spec.search } : { subject: spec.subject, access: spec.access });
  issues.push(...read.issues);
  interactionFlags.push(...read.advice);
}
let browser, sheet;
try {
  const packed = readZip(zip);
  assert.deepEqual([...packed.keys()].sort(), files.map(([, name]) => name).sort(), "Stale ZIP. Run node scripts/build-pages.mjs");
  for (const [source, name] of files) {
    assert(/^[\w.-]+$/.test(name) && !name.startsWith("-"));
    const bytes = readFileSync(join(root, "browser", source));
    assert(bytes.equals(packed.get(name)), "Rebuild stale file " + source);
    writeFileSync(join(tmp, name), bytes);
  }
  if (task) {
    browser = await launchBrowser();
    for (const width of [390, 1440, 320]) {
      try {
        const previousIssues = issues.length;
        const effect = inspectEffect(
          width,
          (note) => isHouse(slug) || issues.push(width + "px: " + note),
          (note) => interactionFlags.push(note),
        );
        console.log(
          await verifyJourney(browser, slug, width, task, {
            url: pathToFileURL(join(tmp, "index.html")).href,
            async capture(p, state) {
              assert(
                /^[a-z0-9-]+$/.test(state),
                "Invalid local screenshot name",
              );
              if (/^step-/.test(state)) {
                await p.evaluate(() => document.documentElement.classList.add("eb-still"));
                await p.locator("[data-story]").screenshot({ path: join(out, width + "-" + state + ".jpg"), animations: "disabled", quality: 87 });
                await p.evaluate(() => document.documentElement.classList.remove("eb-still"));
                return;
              }
              // The keyboard test leaves a focus ring. Reviewers took it for a design fault, so pictures are taken without it.
              await p.evaluate(() => { scrollTo({ top: 0, behavior: "instant" }); document.documentElement.classList.add("eb-still"); });
              // Keep visual evidence available even if a mobile check fails.
              await p.screenshot({
                path: join(out, width + "-" + state + ".jpg"),
                fullPage: true,
                animations: "disabled",
                quality: 87,
              });
              await p.evaluate(() => document.documentElement.classList.remove("eb-still"));
              if (
                landingIds.includes(slug) &&
                ["initial", "changed"].includes(state)
              ) {
                const audit = await inspectDesign(p, state);
                design.push(audit);
                if (isHouse(slug)) {
                  const seen = await inspectClarity(p);
                  audit.clarity = seen.totals;
                  audit.review = [...audit.review.filter((r) => !/densest passage|wall of text|label contrast/i.test(r)), ...seen.advice];
                  audit.issues.push(...seen.faults);
                  if (state === "initial") await onPhones(slug, width, seen.totals);
                  if (state === "initial" && width === 1440) writeFileSync(join(out, "page.md"), await pageMarkdown(p));
                }
                for (const finding of audit.issues)
                  issues.push(width + "px: " + finding);
              }
              await effect.observe(p, state);
              if (state === "initial") {
                const first = await p
                  .locator(
                    "main :is(button,label:has(input:not([type=range])),input[type=range],summary,select,[data-choice]):visible",
                  )
                  .first()
                  .boundingBox({ timeout: 800 })
                  .catch(() => null);
                if (first && first.y >= 850)
                  console.warn(
                    width +
                      "px: first control at " +
                      Math.round(first.y) +
                      "px. Inspect the first screen.",
                  );
              }
              if (state === "changed") {
                const target = await p.evaluate(() => {
                  const proof = document.querySelector("[data-proof]");
                  const section =
                    proof?.closest("section") ||
                    document.querySelectorAll("main section")[1];
                  if (!section) return null;
                  const top = Math.max(
                    0,
                    Math.floor(section.getBoundingClientRect().top + scrollY),
                  );
                  return {
                    x: 0,
                    y: top,
                    width: innerWidth,
                    height: document.documentElement.scrollHeight - top,
                  };
                });
                if (target?.height > 0)
                  await p.screenshot({
                    path: join(out, width + "-body.jpg"),
                    fullPage: true,
                    clip: target,
                    animations: "disabled",
                    quality: 87,
                  });
              }
            },
          }),
        );
        effect.done();
        if (issues.length === previousIssues) results.push(width);
      } catch (error) {
        issues.push(width + "px: " + error.message);
      }
    }
  }
  if (browser && landingIds.includes(slug)) {
    const shot = join(out, "1440-changed.jpg");
    if (existsSync(shot)) {
      const look = await presence(browser, readFileSync(shot), { endAt: 1300 });
      const { map, ...seen } = look;
      const alike = [];
      if (isHouse(slug)) {
        design.push({ state: "color", ...seen, issues: [], review: [] });
      } else {
      for (const id of exemplars) {
        const other = join(root, "library/exemplars", id + ".map.json");
        if (id !== slug && existsSync(other)) alike.push([id, +likeness(map, JSON.parse(readFileSync(other, "utf8"))).toFixed(2)]);
      }
      alike.sort((a, b) => b[1] - a[1]);
      design.push({ state: "picture", ...seen, alike: alike.slice(0, 2), issues: [], review: [] });
      if (alike[0]?.[1] > 0.57)
        interactionFlags.push(
          `From a distance this has the same arrangement as the ${alike[0][0]} exemplar (${alike[0][1]} of 1). Put the two sheets side by side. If the bands fall in the same places, change the first scene's frame.`,
        );
      if (look.vivid < 4 && look.deep < 15)
        interactionFlags.push(
          `Almost everything is white or pale (${look.vivid}% strong color in the first two screens). Nobody will remember this page. Make the picture larger and let one color from the subject cover real area, or explain why this subject is pale.`,
        );
      }
    }
    // Between a phone and a desktop, and on a large screen. Nobody looked there, and the owner did.
    if (isHouse(slug))
      for (const width of [768, 1024, 1240, 1728]) {
        const p = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
        await p.goto(pathToFileURL(join(tmp, "index.html")).href);
        await p.evaluate(() => document.fonts.ready);
        const seen = await inspectClarity(p), found = [...(await inspectDesign(p, "between")).issues, ...seen.faults];
        if (width === 1728) interactionFlags.push(...seen.advice.filter((a) => !design.some((d) => d.review?.includes(a))).map((a) => "On a large screen, " + a));
        if (await p.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth)) found.push("wider than the screen");
        for (const f of found) issues.push(width + "px: " + f);
        await p.screenshot({ path: join(out, width + "-initial.jpg"), fullPage: true, animations: "disabled", quality: 80 });
        await p.close();
      }
    sheet = await reviewSheet(browser, slug).catch(() => null);
    await views(browser, slug).catch(() => null);
    if (isHouse(slug)) interactionFlags.push(...(await tooLike(slug)));
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
  await browser?.close();
}
// Where people open the thing decides which screen they should see it on, on every screen.
async function onPhones(slug, width, { phones, windows, firstPhone }) {
  const { opened } = await loadLanding(slug);
  if (opened === "laptop" || width === 320) return;
  const here = width < 760 ? "On a phone" : "On a desktop";
  if (!phones) issues.push(`${width}px: you say people open this on ${opened === "both" ? "a phone as well as a laptop" : "a phone"}. ${here}, the page never shows it on one. Use phone(), or screens() to show both.`);
  else if (opened === "phone" && firstPhone > 1) interactionFlags.push(`${here}, the first phone comes in section ${firstPhone + 1}. People mostly open this on a phone, so let them see that near the top.`);
  if (width < 760 && windows > phones + 2) interactionFlags.push(`On a phone, visitors see ${windows} laptop windows and ${phones} ${phones === 1 ? "phone" : "phones"}. Show them the phone version where you can. screens() swaps by itself.`);
}
// A first page is easy to build by following the example section by section. A visitor of two pages would notice.
async function tooLike(slug) {
  const shape = (spec) => (spec.html.match(/<section[\s\S]*?<\/section>|\{\{\w+\}\}/g) ?? []).map((s) => ["eb-story", "eb-cells", "eb-works", "eb-asks", "eb-chat", "eb-win", "eb-phone"].find((c) => s.includes(c)) ?? (s.startsWith("{{") ? "" : "own")).filter(Boolean);
  const mine = shape(await loadLanding(slug)), notes = [];
  for (const id of exemplars) {
    if (id === slug) continue;
    const other = shape(await loadLanding(id)), grid = Array.from({ length: mine.length + 1 }, () => Array(other.length + 1).fill(0));
    for (let i = 1; i <= mine.length; i++) for (let j = 1; j <= other.length; j++) grid[i][j] = mine[i - 1] === other[j - 1] ? grid[i - 1][j - 1] + 1 : Math.max(grid[i - 1][j], grid[i][j - 1]);
    const same = grid[mine.length][other.length] / Math.max(mine.length, other.length);
    if (same > 0.8) notes.push(`Your page tells its story in the same order as the ${id} example: ${mine.map((m) => m.replace("eb-", "")).join(", ")}. Is that the order your visitor needs? Their biggest doubt may belong first, or a part may not be needed at all.`);
  }
  return notes;
}
const flags = [
  ...new Set([...interactionFlags, ...design.flatMap((item) => item.review)]),
];
if (isHouse(slug)) {
  const seen = design.find((d) => d.clarity?.headings?.length)?.clarity;
  if (seen) console.log("\nYour headings, as someone scanning reads them. Do they say what each part is about?\n" + seen.headings.join("\n"));
  const wide = design.filter((d) => d.clarity?.air?.length).map((d) => d.clarity).sort((a, b) => b.usual - a.usual)[0];
  if (wide) console.log("\nSpace between sections on a desktop, in px. The website leaves about " + wide.usual + ".\n" + wide.air.join("  ") + "\n");
}
if (flags.length) console.warn("Advice. Act on it, or say in your review why you kept it:\n- " + flags.join("\n- "));
const status = issues.length ? "failed" : "automated checks passed";
writeFileSync(
  receipt,
  JSON.stringify(
    {
      slug,
      status,
      widthsPassed: results,
      packageSha256: createHash("sha256").update(readFileSync(zip)).digest("hex"),
      readyForPreview: false,
      ...(sheet ? { sheetCode: createHash("sha256").update(sheet.code).digest("hex") } : {}),
      issues: [...new Set(issues)],
      design,
      flags,
      visualReview:
        "Pending. Inspect the screenshots. Fix problems and rerun before reporting completion.",
    },
    null,
    2,
  ),
);
console.log(status, receipt);
if (sheet) console.log("Open these first:", sheet.out, sheet.phone ?? "", sheet.wide ?? "");
console.log(
  issues.length
    ? "Not finished. Fix landings/" + slug + ".mjs and run this again."
    : "Now look. Open all the sheets (and steps.jpg if there is one), then read the page at full size in " +
        join(out, "views") +
        ". Write down the three weakest things, fix them and render again. Each sheet carries half of a look code. scripts/review.mjs asks for both halves together, desktop first.",
);
if (issues.length) {
  console.error([...new Set(issues)].join("\n"));
  process.exitCode = 1;
}

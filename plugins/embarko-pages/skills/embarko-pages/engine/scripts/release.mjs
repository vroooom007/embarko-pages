// Prepare approved files for the host. Does not upload, publish or notify anyone.
// node scripts/release.mjs <slug> --origin https://embarko.ai --path /use-cases/product-catalogue --approved-by "Name"
import assert from "node:assert/strict";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { bundles } from "./assets.mjs";
import { loadLanding } from "./landings.mjs";
import { metadata, checkRelease } from "./metadata.mjs";
import { inspectDiscovery, words } from "./discovery.mjs";
import { pageMarkdown } from "./markdown.mjs";
import { isHouse } from "./eras.mjs";
import { kitQuestions } from "../kit/house.mjs";
import { launchBrowser } from "./journeys.mjs";
const root = fileURLToPath(new URL("../", import.meta.url)), checked = JSON.parse(readFileSync(root + "products/embarko-docs/synced.json", "utf8")).on;
export async function prepareRelease(slug, release, { out = root + "build/release/" + slug + "/", requireReview = true, today = new Date() } = {}) {
  const { url } = checkRelease(release);
  const spec = await loadLanding(slug);
  if (requireReview) {
    const receipt = JSON.parse(readFileSync(root + "build/review/" + slug + "/checks.json", "utf8"));
    assert(receipt.readyForPreview === true, "Finish the checks and the visual review first");
    assert((today - new Date(checked)) / 864e5 < 45, "The copy of Embarko's docs here is older than 45 days. Update the engine first.");
  }
  const preview = readFileSync(root + "browser/" + slug + ".html", "utf8");
  const html = preview.replace(/<!-- meta -->[\s\S]*?<!-- \/meta -->/, () => metadata({ title: spec.title + " | Embarko", description: spec.description, name: spec.subject?.replace(/^./, (c) => c.toUpperCase()), search: spec.search, questions: isHouse(slug) ? [...spec.questions, ...kitQuestions(spec)] : undefined }, release));
  const { issues } = inspectDiscovery(html, isHouse(slug) ? { lines: kitQuestions(spec).map((q) => words(q[1])), hooks: [], mode: "release", search: spec.search } : { subject: spec.subject, access: spec.access, mode: "release" });
  assert.deepEqual(issues, []);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const f of bundles[slug]) if (!f.endsWith(".html")) copyFileSync(root + "browser/" + f, out + f);
  writeFileSync(out + "index.html", html);
  writeFileSync(out + "release.json", JSON.stringify({ slug, url, approvedBy: release.approvedBy, prepared: today.toISOString(), sitemap: { loc: url, lastmod: today.toISOString().slice(0, 10) }, host: ["Serve at exactly this address with status 200", "Redirect the trailing-slash form to it", "Do not send X-Robots-Tag: noindex", "Do not block the path in robots.txt", "Add the line in sitemap-entry.xml to sitemap.xml", "Add the line in llms-entry.txt to llms.txt", "Serve page.md at this address with .md at the end, as text/markdown", "Serve social.jpg at this address plus /social.jpg", "Link to it from the use cases page"] }, null, 2));
  writeFileSync(out + "sitemap-entry.xml", `<url><loc>${url}</loc><lastmod>${today.toISOString().slice(0, 10)}</lastmod></url>\n`);
  writeFileSync(out + "llms-entry.txt", `- [${spec.title}](${url}.md): ${spec.description}\n`);
  return { out, html, url };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [slug, ...rest] = process.argv.slice(2);
  const get = (k) => rest[rest.indexOf("--" + k) + 1 || rest.length];
  const { out, url } = await prepareRelease(slug, { origin: get("origin"), path: get("path"), approvedBy: get("approved-by") });
  const browser = await launchBrowser();
  try {
    const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await p.goto("file://" + out + "index.html");
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: out + "social.jpg", type: "jpeg", quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630 } });
    writeFileSync(out + "page.md", await pageMarkdown(p, { url }));
  } finally {
    await browser.close();
  }
  assert(existsSync(out + "social.jpg"));
  console.log("Prepared for", url, "in", out, "\nNothing was uploaded.");
}

// Turns landings/<slug>.mjs into browser/<slug>.html and build/<slug>.zip. Nothing is sent anywhere.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadLanding, landingIds } from "./landings.mjs";
import { renderHouse } from "./house-page.mjs";
import { metadata } from "./metadata.mjs";
import { bundles } from "./assets.mjs";
import { writeZip } from "./zip.mjs";
const slug = process.argv[2], browser = new URL("../browser/", import.meta.url), build = new URL("../build/", import.meta.url);
if (!landingIds.includes(slug)) throw Error("Create landings/<slug>.mjs first. See landings/README.md");
const page = renderHouse(slug, await loadLanding(slug), browser), files = bundles[slug];
writeFileSync(new URL(slug + ".html", browser), `<!doctype html>
<!-- Generated from landings/${slug}.mjs. Edit that file. -->
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${metadata(page)}
${files.filter((f) => f.endsWith(".css")).map((f) => `<link rel="stylesheet" href="${f}">`).join("")}
${files.filter((f) => f.endsWith(".js")).map((f) => `<script defer src="${f}"></script>`).join("")}
</head><body class="v7"><div class="site c"${page.palette ? ` style="${page.palette}"` : ""}><div class="v7-body">${page.head}<main id="main">${page.body}</main>${page.foot}</div></div></body></html>`);
writeFileSync(new URL("index.html", browser), `<!doctype html><html lang="en"><meta charset="utf-8"><title>Your pages</title><ul>${landingIds.map((id) => `<li><a href="${id}.html">${id}</a></li>`).join("")}</ul></html>`);
mkdirSync(build, { recursive: true });
writeZip(new URL(slug + ".zip", build), files.map((f) => [f === slug + ".html" ? "index.html" : f, readFileSync(new URL(f, browser))]));
console.log("Built browser/" + slug + ".html and build/" + slug + ".zip");

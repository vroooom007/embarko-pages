import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { landingIds } from "./landings.mjs";
const slug = process.argv[2];
if (!landingIds.includes(slug))
  throw Error("Create landings/<slug>.mjs first. See landings/README.md");
const review = new URL("../build/review/" + slug + "/", import.meta.url);
mkdirSync(review, { recursive: true });
writeFileSync(
  new URL("checks.json", review),
  JSON.stringify({ slug, status: "incomplete" }),
);
// Which engine and lessons this page was made with, when the direct step recorded them.
const made = new URL("../build/built-with.json", import.meta.url);
if (existsSync(made)) copyFileSync(made, new URL("built-with.json", review));
for (const file of ["build-pages", "finish"]) {
  try {
    execFileSync(
      process.execPath,
      [fileURLToPath(new URL(file + ".mjs", import.meta.url)), slug],
      { stdio: "inherit" },
    );
  } catch (error) {
    process.exit(error.status || 1);
  }
}

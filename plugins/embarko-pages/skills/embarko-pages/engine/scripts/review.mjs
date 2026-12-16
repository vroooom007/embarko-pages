// A reviewer statement, separate from automated results. Never marks a deployment ready.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, statSync } from "node:fs";

const [slug, code, phone, desktop, interaction, fixed] = process.argv.slice(2);
assert(/^[a-z][a-z0-9-]+$/.test(slug ?? ""), "Use the landing slug");
const dir = new URL("../build/review/" + slug + "/", import.meta.url);
const file = new URL("checks.json", dir);
const checks = JSON.parse(readFileSync(file, "utf8"));
assert.equal(checks.slug, slug);
assert.equal(
  checks.status,
  "automated checks passed",
  "Fix failures and rerender first",
);
assert.deepEqual(checks.issues, []);
assert.deepEqual(
  [...checks.widthsPassed].sort((a, b) => a - b),
  [320, 390, 1440],
);
if (checks.sheetCode)
  assert.equal(
    createHash("sha256").update(String(code).trim()).digest("hex"),
    checks.sheetCode,
    "That is not the look code on the latest sheets. Half is on sheet.jpg and half on sheet-phone.jpg. Open both after the final render and read it there.",
  );
const zip = new URL("../../" + slug + ".zip", dir);
assert.equal(
  createHash("sha256").update(readFileSync(zip)).digest("hex"),
  checks.packageSha256,
  "Rerender the current package",
);
const source = new URL("../landings/" + slug + ".mjs", import.meta.url);
assert(
  statSync(source).mtimeMs <= statSync(file).mtimeMs,
  "Source changed. Rerender before review.",
);
for (const w of checks.widthsPassed)
  for (const state of ["initial", "changed"])
    assert(statSync(new URL(w + "-" + state + ".jpg", dir)).size > 0);
const observations = [phone, desktop, interaction, fixed];
assert(
  observations.every((s) => s?.trim().length >= 20) &&
    new Set(observations).size === 4,
  "Record four different notes: the phone, the desktop, what a visitor understands or what the control changes, and what you fixed or removed after looking at the sheet.",
);
checks.visualReview = {
  status: "reviewer attested",
  phone,
  desktop,
  interaction,
  fixed,
};
checks.readyForPreview = true;
writeFileSync(file, JSON.stringify(checks, null, 2));
console.log("Visual review recorded for", slug);

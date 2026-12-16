// One authored module per page. Registry discovery only reads filenames.
import { readdirSync } from "node:fs";
import assert from "node:assert/strict";
export const landingIds = readdirSync(new URL("../landings/", import.meta.url))
  .filter((f) => f.endsWith(".mjs"))
  .map((f) => f.slice(0, -4))
  .sort();
for (const id of landingIds)
  assert(/^[a-z][a-z0-9-]+$/.test(id), "Invalid landing slug " + id);
export const loadLanding = async (id) => {
  assert(landingIds.includes(id));
  return (await import(new URL("../landings/" + id + ".mjs", import.meta.url)))
    .default;
};

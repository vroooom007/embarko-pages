// The files each page needs to work on its own.
import { landingIds } from "./landings.mjs";
export const foundation = ["embarko.css", "inter-latin.woff2", "literata-latin.woff2", "inter-OFL.txt", "literata-OFL.txt"];
if (landingIds.includes("index")) throw Error("Choose another name than index for your page");
export const bundles = Object.fromEntries(landingIds.map((slug) => [slug, [...foundation, "site.css", "house.css", "house.js", "landing-" + slug + ".css", "landing-" + slug + ".js", slug + ".html"]]));

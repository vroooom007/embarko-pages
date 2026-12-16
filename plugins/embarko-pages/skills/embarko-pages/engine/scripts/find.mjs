// node scripts/find.mjs direct "the brief"       what to read and look at first
// node scripts/find.mjs product "a question"     the answer from Embarko's docs and prices
import { direct } from "./direct.mjs";
import { askProduct } from "./product.mjs";
const [mode, ...rest] = process.argv.slice(2), text = rest.join(" ").trim();
if (mode === "direct" && text) console.log(JSON.stringify(await direct(text), null, 2));
else if (mode === "product") console.log(JSON.stringify(askProduct(text), null, 2));
else { console.error('Use: node scripts/find.mjs direct "the brief", or product "a question"'); process.exitCode = 1; }

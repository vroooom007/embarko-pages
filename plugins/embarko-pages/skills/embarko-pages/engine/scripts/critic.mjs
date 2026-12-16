// Prepare a blind comparison for a fresh reviewer. Pictures only.
// node scripts/critic.mjs <name> <folder-with-screenshots> [more folders]
import assert from "node:assert/strict";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const args = process.argv.slice(2), at = args.indexOf("--brief"), brief = at < 0 ? "" : args.splice(at, 2)[1];
const [name, ...folders] = args;
assert(/^[a-z0-9-]+$/.test(name ?? ""), "Give the page: node scripts/critic.mjs <slug> --brief \"the brief\", or a name and two or more folders");
// One page: the builder's own second opinion. Several: a blind comparison.
const alone = !folders.length;
if (alone) folders.push(fileURLToPath(new URL("../build/review/" + name + "/", import.meta.url)));
const base = fileURLToPath(new URL("../build/critic/", import.meta.url));
const out = join(base, name);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
// A stable shuffle, so the order says nothing about the round.
const order = folders
  .map((f) => ({ f, k: createHash("sha256").update(name + f).digest("hex") }))
  .sort((a, b) => a.k.localeCompare(b.k))
  .map((x) => x.f);
const key = {};
// Long pages are cut into pictures a reviewer can read at full size.
const { launchBrowser } = await import("./browser.mjs");
const browser = await launchBrowser();
const cut = async (file, letter, kind, width, tall, across) => {
  const data = "data:image/jpeg;base64," + readFileSync(file).toString("base64");
  const p = await browser.newPage({ viewport: { width: width * across + 12 * (across - 1), height: tall } });
  await p.setContent(`<style>body{margin:0;display:flex;gap:12px;background:#777}div{width:${width}px;height:${tall}px;overflow:hidden;flex:none}img{display:block;width:${width}px}</style><img id="m" src="${data}" style="position:absolute;visibility:hidden">`);
  await p.waitForFunction(() => document.querySelector("#m").complete);
  const height = await p.evaluate(() => document.querySelector("#m").getBoundingClientRect().height);
  for (let i = 0, n = 1; i * tall < height; i += across, n++) {
    await p.evaluate(({ i, across, tall, data }) => { document.querySelectorAll("div").forEach((d) => d.remove()); for (let k = i; k < i + across; k++) document.body.insertAdjacentHTML("beforeend", `<div><img src="${data}" style="margin-top:-${k * tall}px"></div>`); }, { i, across, tall, data });
    await p.waitForTimeout(150);
    await p.screenshot({ path: join(out, `${letter}-${kind}-${n}.jpg`), type: "jpeg", quality: 82 });
  }
  await p.close();
};
for (const [i, folder] of order.entries()) {
  const letter = String.fromCharCode(65 + i);
  key[letter] = folder;
  await cut(join(folder, existsSync(join(folder, "1728-initial.jpg")) ? "1728-initial.jpg" : "1440-initial.jpg"), letter, "desktop", 1440, 1500, 1);
  await cut(join(folder, "390-initial.jpg"), letter, "phone", 390, 1500, 4);
  for (const n of [2, 3]) if (existsSync(join(folder, `1440-step-${n}.jpg`))) copyFileSync(join(folder, `1440-step-${n}.jpg`), join(out, `${letter}-how-it-works-step-${n}.jpg`));
}
await browser.close();
// The page's own description of who it is for. The reviewer reads as this person.
async function person() {
  const { loadLanding } = await import("./landings.mjs");
  const who = (await loadLanding(name).catch(() => null))?.audience;
  if (!who) return "First decide who this page is for, and read it as that person.";
  return `**Become this person before you look.** ${who.person} Today: ${who.today} What hurts: ${who.pain} They say: ${who.words.map((w) => `“${w}”`).join(" ")} They want: ${who.wants} They worry: ${who.doubts}\n`;
}
if (alone) {
  const seen = JSON.parse(readFileSync(join(folders[0], "checks.json"), "utf8")).design.find((d) => d.clarity?.headings)?.clarity;
  const notes = readFileSync(new URL("../references/owner-notes.md", import.meta.url), "utf8").split("\n").slice(2).join("\n");
  writeFileSync(join(out, "ASK.md"), `# A second opinion on one landing page

The brief was: “${brief || name}”. The page belongs to Embarko, where people put what they build with AI online. Most visitors land here first, from a search or a shared link, and have never heard of it. The header, the list of questions, the blue closing card and the footer are shared by the whole website. Everything between is this page's.

The pictures run from top to bottom: A-desktop first, then A-phone, with phone columns read left to right. Open every one at full size. You did not make this and nobody needs you to be kind. Work in this order and write it down.

${await person()}
1. **Eight seconds.** From the first desktop picture only: what is this, who is it for, what would you press?
2. **Headings alone.** They are listed below. Read them as that person. For each: clear the first time, or did you have to work it out? Is it about their problem or the feature in front of them, or is it a slogan? Rewrite the ones that fail, in their words.
3. **Section by section.** One line each: what does it teach about making, using or sharing the thing in the brief with Embarko? Name any section that has become about the example business and no longer about the visitor.
4. **Layout.** What does not line up? Where is ground left empty while words are squeezed into a narrow column, or two things that belong together stand far apart? Which card or note does nothing? Where does a heading or its line run long?
5. **Color and air.** Where does color help and where is it just loud or repeated? Where is it crowded, and where is it empty?
6. **Belief.** Is the finished app always seen the way a person opens it, in a browser or on a phone? Is every talk with an AI in a chat window? Does any claim sound untrue?
7. **Would they start?** As that person: did you like it, do you understand what is being offered and why it beats what you do today, and what nearly made you leave?

Then give **two things that must not be lost** and the **five changes that would help most**, the biggest first, each with the picture's name and what you would do. Suggest, do not prescribe. The designer decides.

## The headings

${(seen?.headings ?? []).join("\n")}

## What the owner has said about earlier pages

${notes}`);
  console.log("Give a fresh agent this folder and one sentence: Read ASK.md and follow it. Open every picture at full size.\n" + out);
  process.exit();
}
writeFileSync(join(base, name + ".key.json"), JSON.stringify(key, null, 2));
writeFileSync(
  join(out, "ASK.md"),
  `# Review ${order.length} landing pages

Each one belongs to Embarko and is the first page a stranger sees. They came from a search or a link, and have never heard of Embarko. The header, the list of questions, the blue closing card and the footer are shared by the whole website. Judge everything between them.

The pictures run from top to bottom: desktop pieces first, then phone columns read left to right. Open every one at full size. Judge only what you can see. Do not look outside this folder.

**For each page**, in this order:
1. Eight seconds. Looking only at the first desktop picture: what is this, who is it for, what would you do next?
2. After the whole page. In two sentences, what does Embarko do for this visitor? List any question they would still have that should stop them.
3. What would you describe to a friend tomorrow? Write "nothing" if so.
4. The strongest section and the weakest, with why. Name any section that is filler.
5. The four worst visible problems, with the picture's name and where. Look for overlaps, cut words, crude drawing, dead space, repeated layouts, crowding, small text, claims that sound untrue, and phone layouts that bury what matters.
6. Scores from 1 to 10, where 5 is a competent template and 9 is work a good studio would put in its portfolio: **Picture**, **Story** (does it carry a stranger from problem to start), **Possibilities** (do they see what they could have), **Clarity**, **Craft**, **Own character**, **Belongs** (clean, calm, a serious software company, not a toy).

**Then** rank the pages with one reason each. Say which feels too empty and which feels too busy, if any.

Be specific and unkind where it is earned. Do not average away a serious fault. Write the answer to ANSWER.md in this folder.
`,
);
console.log(out);

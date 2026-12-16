import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { copyButton, houseHeader, houseFooter, houseEnd, embarkoBlock, embarkoParts, moreBlock, paletteStyles } from "../kit/house.mjs";
// What the page is built from. Every message says what is missing for a visitor, not what to copy.
export function checkHouse(slug, spec) {
  const v = spec.vision, say = (ok, text) => assert(ok, slug + ": " + text);
  for (const key of ["title", "description", "subject", "name", "address", "make", "closing", "html", "css"]) say(typeof spec[key] === "string" && spec[key].trim(), "add " + key);
  say(["private", "public", "client", "classroom"].includes(spec.access), "access is private, public, client or classroom");
  say(v, "add the vision. Read references/team.md first.");
  const who = spec.audience;
  say(who, "add the audience: the one person this page is for. Read “who lands here” in references/team.md.");
  for (const key of ["person", "today", "pain", "wants", "doubts"]) say(typeof who[key] === "string" && who[key].trim().length >= 20, `audience.${key} needs one specific sentence`);
  say(Array.isArray(who.words) && who.words.length >= 3, "audience.words has at least three things this person would really say");
  for (const key of ["visitor", "arrives", "before", "promise", "world", "signature"]) say(typeof v[key] === "string" && v[key].trim().length >= 20, `vision.${key} needs one specific sentence`);
  say(Array.isArray(v.rejected) && v.rejected.length >= 2, "vision.rejected names at least two other concepts you drew up and why they lost");
  say(Array.isArray(spec.questions) && spec.questions.length >= 3, "answer at least three questions about this subject. The kit adds the ones about Embarko.");
  say(!/<(html|head|body|main|header|footer|script|style|form)\b/i.test(spec.html), "write sections only");
  say(/\{\{action\}\}/.test(spec.html.split("</section>")[0]), "put {{action}} in the first section. Use it again wherever someone may be ready.");
  say(spec.embarko || /id="embarko"/.test(spec.html), 'a stranger has to learn what Embarko does. List parts in embarko (' + embarkoParts.join(", ") + ') or design your own section with id="embarko".');
  if (spec.embarko) for (const k of spec.embarko) say(embarkoParts.includes(k), "no Embarko part called " + k);
  // A conversation is always shown in a chat window, so people see what they would do.
  const loose = spec.html.replace(/<div class="eb-chat [\s\S]*?<div class="eb-box"[\s\S]*?<\/div><\/div><\/div>/g, "");
  say(!/>\s*(You|Your AI|Claude|ChatGPT|Gemini|Cursor)\s*:/i.test(loose) && !/class="[^"]*(bubble|chat-|message|msg)[^"]*"/i.test(loose), "you show someone talking outside a chat window. Use chat() so visitors see where to type.");
  if (spec.html.includes("data-choice") || spec.journey) say(typeof spec.journey === "function" && spec.html.includes("data-result"), "a control needs data-choice, data-result and a journey");
  say([...spec.html.matchAll(/data-step="(\d+)"/g)].every((m) => +m[1] >= 1 && +m[1] <= 6), "data-step goes from 1 to 6");
  say(!/(^|[}\s,])(body|html|nav|footer|\.(nv|fo|ps|fq|cta)[\w-]*)\b[^{}]*\{/.test(spec.css.replace(/\/\*[\s\S]*?\*\//g, "")), "leave the website's header, questions, closing card and footer alone. Everything between them is yours.");
  // Length comes from the visitor. Each question they arrive with has a place that answers it.
  const page = housePage(spec), ids = new Set([...page.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  say(Array.isArray(spec.answers) && spec.answers.length >= 8, "answers lists at least eight questions a stranger arrives with, each with the id of the section that answers it");
  for (const [q, id] of spec.answers) say(ids.has(id), `nothing on the page has id "${id}", so “${q}” is not answered`);
  const later = spec.answers.filter(([, id]) => id === "questions");
  say(later.length <= spec.answers.length / 3, `${later.length} of ${spec.answers.length} questions are only answered in the list at the bottom. Most people never open it. Answer them on the page.`);
}
export function housePage(spec) {
  const kit = (html) => html.replace("<section ", "<section data-kit ");
  let html = spec.html.replaceAll("{{action}}", copyButton());
  for (const [slot, block] of [["{{embarko}}", spec.embarko && kit(embarkoBlock(spec))], ["{{more}}", spec.more !== false && kit(moreBlock(spec))]])
    html = html.includes(slot) ? html.replace(slot, block || "") : html + (block || "");
  return html + houseEnd(spec);
}
// Checks the file, writes its styles and script, and gives back the page.
export function renderHouse(slug, spec, folder) {
  checkHouse(slug, spec);
  writeFileSync(new URL("landing-" + slug + ".css", folder), spec.css);
  // Its own scope. A page once named a variable "top", which browsers own, and its script died quietly.
  writeFileSync(new URL("landing-" + slug + ".js", folder), spec.js ? `(() => {\n${spec.js}\n})();\n` : "");
  return { house: true, palette: paletteStyles(spec.palette), title: spec.title + " | Embarko", description: spec.description, head: houseHeader(), body: housePage(spec), foot: houseFooter() };
}

// Can a search engine, an answer engine or someone's AI read this page without
// running it? Works on raw HTML, so nothing here depends on JavaScript.
const { facts } = await import("../kit/facts.mjs").catch(() => ({})); // older pages only
const decode = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&amp;/g, "&");
export const words = (html) =>
  decode(html.replace(/<(script|style|template|textarea)\b[\s\S]*?<\/\1>/gi, " ").replace(/<svg\b([^>]*)>[\s\S]*?<\/svg>/gi, (_, a) => " " + (a.match(/aria-label="([^"]*)"/)?.[1] ?? "") + " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const inside = (html, attribute) => {
  const open = html.match(new RegExp(`<(\\w+)\\b[^>]*\\b${attribute}(?:[\\s=>])[^>]*>`));
  if (!open) return null;
  // Walk to the matching close of the same element.
  const tag = new RegExp(`<(/?)${open[1]}\\b[^>]*>`, "g");
  tag.lastIndex = open.index;
  let depth = 0, m;
  while ((m = tag.exec(html))) {
    depth += m[1] ? -1 : 1;
    if (!depth) return html.slice(open.index + open[0].length, m.index);
  }
  return html.slice(open.index);
};
export function inspectDiscovery(html, { subject, access, lines, hooks = ["data-result", "data-proof"], mode = "preview", others = [] }) {
  const issues = [];
  const say = (ok, text) => ok || issues.push(text);
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? "";
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? "";
  const text = words(main);
  say(title.length >= 20 && title.length <= 60, `Title is ${title.length} characters. Aim for 20 to 60 including “| Embarko”.`);
  say(description.length >= 70 && description.length <= 160, `Description is ${description.length} characters. Aim for 70 to 160. Say who opens it and what they can do.`);
  for (const o of others) {
    say(o.title !== title, `Same title as ${o.slug}.`);
    say(o.description !== description, `Same description as ${o.slug}.`);
  }
  say(/<html[^>]+lang="/.test(html), "Set the page language.");
  const levels = [...main.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
  say(levels.filter((n) => n === 1).length === 1, "Use exactly one h1.");
  levels.reduce((a, b) => (say(b <= a + 1, `Heading jumps from h${a} to h${b}.`), b), 0);
  say(/embarko/i.test(text.slice(0, 900)), "Name Embarko in the first 150 words.");
  for (const hook of hooks) {
    const part = inside(main, hook);
    say(part && words(part).length >= 12, `${hook} is empty until JavaScript runs. Write its starting state into the html so it can be read without it.`);
  }
  for (const line of lines ?? []) say(text.includes(line), `Missing a required fact: “${line.slice(0, 60)}…”`);
  if (subject) {
    const f = facts({ subject, access });
    for (const line of [f.answer, ...f.rows.map((r) => r[1])]) say(text.includes(line), `Missing a required fact: “${line.slice(0, 60)}…”`);
  }
  for (const [tag] of main.matchAll(/<img\b[^>]*>/g)) say(/\balt="/.test(tag), "Every image needs alt text, or alt=\"\" if it is decoration.");
  for (const m of main.matchAll(/<(tbody|ul|ol|dl)\b[^>]*>\s*<\/\1>/g)) say(false, `An empty ${m[1]} waits for JavaScript. Write its starting rows into the html.`);
  const labels = [...main.matchAll(/<svg\b[^>]*aria-label="([^"]+)"/g)].map((m) => m[1]);
  say(new Set(labels).size === labels.length, "Two pictures carry the same label, so a reader hears it twice. Label one. Give the other aria-hidden=\"true\".");
  for (const [tag] of main.matchAll(/<svg\b[^>]*>/g)) say(/aria-hidden="true"|role="img"/.test(tag), "Give each svg role=\"img\" with a label, or aria-hidden=\"true\".");
  for (const m of main.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    const name = m[1].match(/aria-label="([^"]+)"/)?.[1] ?? words(m[2]);
    say(name && !/^(click here|here|read more|learn more|link)$/i.test(name.trim()), `Link text “${name}” says nothing on its own.`);
  }
  // Text written for machines and kept from people.
  for (const m of main.matchAll(/style="[^"]*(?:font-size:\s*0|text-indent:\s*-\d{3,}|color:\s*transparent)[^"]*"/g)) say(false, "Remove text hidden from readers: " + m[0].slice(0, 60));
  if (mode === "preview") {
    say(/noindex/.test(robots), "A preview must say noindex.");
    say(!canonical, "A preview must not claim a canonical address.");
  } else {
    say(/^index,/.test(robots) && !/noindex/.test(robots), "A release must allow indexing.");
    say(/^https:\/\/[^/]+\/[a-z0-9/-]+$/.test(canonical ?? ""), "A release needs one absolute https canonical address.");
    say(html.includes(`<meta property="og:url" content="${canonical}"`), "og:url must match the canonical address.");
    try {
      const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]);
      say(ld.url === canonical && ld.name === title && ld.description === description, "Structured data must match the visible title, description and address.");
    } catch {
      say(false, "Structured data is missing or does not parse.");
    }
  }
  return { issues, title, description, text };
}

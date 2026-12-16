// The page as plain Markdown, for someone's AI. Taken from what visitors see, so the two cannot disagree.
// Runs in the open page. Pictures of the app become one line that says what they show.
export const pageMarkdown = (p, { url = "" } = {}) => p.evaluate((url) => {
  const out = [], clean = (t) => t.replace(/\s+/g, " ").trim(), frames = ".eb-win,.eb-phone,.eb-chat,svg,img,.uc,.eb-drift";
  const text = (e) => { const c = e.cloneNode(true); c.querySelectorAll(frames + ",button,[aria-hidden=true],.eb-sr,script,style,textarea").forEach((x) => x.remove()); return clean(c.textContent); };
  const add = (line) => line && out.at(-1) !== line && out.push(line);
  const walk = (e) => {
    if (e.matches("script,style,textarea,button,[aria-hidden=true],.eb-sr,.eb-prompt,.uc")) return;
    if (e.matches(frames)) return add(e.getAttribute("aria-label") || e.alt ? `[Picture: ${clean(e.getAttribute("aria-label") || e.alt)}]` : "");
    if (/^H[1-4]$/.test(e.tagName)) return add("#".repeat(+e.tagName[1]) + " " + text(e));
    if (e.matches("details")) { add("### " + text(e.querySelector("summary"))); return add([...e.children].filter((c) => c.tagName !== "SUMMARY").map(text).join(" ")); }
    if (e.matches("a[href^=http]") && !e.querySelector(frames)) return add(`[${text(e)}](${e.href})`);
    if (e.matches("li") && !e.querySelector("h2,h3,p,ul,ol," + frames)) return add("- " + text(e));
    if (e.matches("p") && e.closest(".eb-stage") && text(e).split(" ").length < 5) return;
    if (e.matches("p")) { let t = text(e); for (const a of e.querySelectorAll("a[href^=http]")) t = t.replace(text(a), `[${text(a)}](${a.href})`); return add(t); }
    if (e.matches("[role=img],[role=group][aria-label],ol[aria-label],ul[aria-label],table")) return add(e.getAttribute("aria-label") || e.querySelector("caption") ? `[Picture: ${clean(e.getAttribute("aria-label") || e.querySelector("caption").textContent)}]` : "");
    if (!e.children.length) return add(text(e).split(" ").length > 4 ? text(e) : ""); // names and prices inside a drawing mean little alone
    for (const c of e.childNodes) c.nodeType === 1 ? walk(c)   : add(clean(c.textContent).split(" ").length > 4 ? clean(c.textContent) : "");
  };
  for (const s of document.querySelectorAll("main > *")) walk(s);
  const prompt = document.querySelector("#prompt")?.value;
  return [`> ${document.querySelector("meta[name=description]").content}`, url && `Page: ${url}`, ...out, prompt && "## The prompt to copy\n\n```text\n" + prompt.trim() + "\n```", "More about Embarko, for people’s AIs: https://embarko.ai/llms.txt"].filter(Boolean).join("\n\n").replace(/^(>[^\n]*)\n\n(Page:[^\n]*\n\n)?(# [^\n]+)/, (_, d, u = "", h) => `${h}\n\n${d}${u && "\n\n" + u.trim()}`) + "\n";
}, url);

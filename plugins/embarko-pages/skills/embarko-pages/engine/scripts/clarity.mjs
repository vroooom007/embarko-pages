// Two kinds of finding. Faults fail the page: nobody would defend them. Advice goes to the
// designer, who may keep the thing and say why. Nothing here sets a number of sections or words.
export async function inspectClarity(p) {
  return p.evaluate(() => {
    const faults = [], advice = [], wide = innerWidth > 760;
    const shown = (e) => { const s = getComputedStyle(e); return e.getClientRects().length && s.visibility === "visible" && +s.opacity > 0.15 && e.offsetWidth !== 1; };
    const main = document.querySelector("main"), sections = [...main.querySelectorAll(":scope > section")].filter(shown);
    const own = sections.filter((s) => !s.matches("[data-kit]"));
    const name = (s) => (s.id ? "#" + s.id : `“${(s.querySelector("h1,h2")?.innerText ?? "a section").slice(0, 34).replace(/\n/g, " ")}”`);
    const tiny = new Set(), caps = new Set(), broken = new Set(), sizes = new Set();
    for (const s of own) {
      const walk = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
      const pictures = new Map();
      while (walk.nextNode()) {
        const e = walk.currentNode.parentElement, text = walk.currentNode.textContent.trim();
        if (!/[\p{L}\p{N}]/u.test(text) || e.closest(".eb-sr,script,style,option,textarea") || (!e.closest("svg") && !shown(e))) continue;
        const m = e.closest("svg") ? e.getScreenCTM?.() : null, st = getComputedStyle(e);
        const px = parseFloat(st.fontSize) * (m ? Math.hypot(m.a, m.b) : 1);
        if (!e.closest(".eb-chat,.eb-bar,.cp")) sizes.add(Math.round(px));
        if (px < 11.7) tiny.add(`“${text.slice(0, 22)}” ${px.toFixed(0)}px`);
        if (st.textTransform === "uppercase" && text.length > 3) caps.add(text.slice(0, 20));
        const pic = e.closest(".eb-win,.eb-phone,.eb-stage");
        if (pic && !e.closest(".eb-chat")) pictures.set(pic, (pictures.get(pic) ?? 0) + 1);
        if (pic && !m && text.length <= 16 && /^\S+\s\S+$/.test(text) && !e.closest("p,.eb-chat,label")) {
          const r = document.createRange(); r.selectNodeContents(walk.currentNode);
          if (new Set([...r.getClientRects()].map((b) => Math.round(b.top / 6))).size > 1) broken.add(text);
        }
      }
      for (const [, n] of pictures) if (n > (wide ? 48 : 36)) advice.push(`${name(s)}: one picture holds ${n} pieces of text. Would fewer, larger ones say it sooner?`);
      const controls = [...s.querySelectorAll("button,input,select,textarea,summary,[tabindex='0']")].filter((e) => (shown(e) || e.labels?.length) && !e.closest(".cp,[data-story],.eb-asks"));
      if (controls.length > 8) advice.push(`${name(s)}: ${controls.length} things to press. Can a visitor tell which one matters?`);
    }
    const homes = own.filter((s) => s.querySelector("[data-choice]"));
    if (homes.length > 2) advice.push(`${homes.length} sections ask the visitor to operate something. Keep the one or two that teach the most.`);
    // Holes: a tall run of page with nothing on it.
    const says = [...main.querySelectorAll("div,span,b,small,td,th,figcaption")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()));
    const boxes = [...main.querySelectorAll("h1,h2,h3,p,li,button,svg,img,.eb-stage,.eb-win,.eb-phone,.eb-chat,summary,.cta-p,section.eb-full"), ...says].filter(shown).map((e) => e.getBoundingClientRect()).map((b) => [b.top + scrollY, b.bottom + scrollY]).sort((a, b) => a[0] - b[0]);
    let end = boxes[0]?.[1] ?? 0;
    for (const [a, b] of boxes) { if (a - end > (wide ? 330 : 240)) faults.push(`${Math.round(a - end)}px of empty page, ${Math.round(end)}px from the top. Close the gap or put something worth seeing there.`); end = Math.max(end, b); }
    // Air. Measured between what people see, whatever the margins say.
    const usual = parseFloat(getComputedStyle(document.querySelector(".v7") ?? main).getPropertyValue("--sect")) || 184;
    const ink = (s) => [...s.querySelectorAll("h1,h2,h3,p,li,button,svg,img,table,.eb-stage,.eb-win,.eb-phone,.eb-chat")].filter((e) => shown(e) && !e.closest(".eb-sr,.eb-pause")).map((e) => e.getBoundingClientRect()).filter((b) => b.width > 1 && b.height > 1);
    const spans = sections.map((s) => { const b = ink(s), full = s.matches(".eb-full"), r = s.getBoundingClientRect(); return { s, full, top: Math.min(...b.map((x) => x.top)), end: Math.max(...b.map((x) => x.bottom)), r }; }).filter((x) => isFinite(x.top));
    const air = [];
    spans.slice(1).forEach((b, i) => {
      const a = spans[i], gap = Math.round(b.top - a.end);
      air.push(`${name(a.s)} ${gap} ${name(b.s)}`);
      if (gap < usual * 0.62) advice.push(`${name(a.s)} and ${name(b.s)} are ${gap}px apart. The website leaves about ${usual}. Each idea needs room to land.`);
    });
    for (const x of spans) { const h = x.s.querySelector("h2"), pic = [...x.s.querySelectorAll(".eb-stage,.eb-win,.eb-phone,.eb-chat")].find(shown); if (h && pic) { const g = pic.getBoundingClientRect().top - (h.parentElement.querySelector("p") ?? h).getBoundingClientRect().bottom; if (g > 0 && g < 28) advice.push(`${name(x.s)}: the picture starts ${Math.round(g)}px under the words. Give it some air.`); } }
    const headings = [...main.querySelectorAll("h1,h2,h3")].filter((h) => shown(h) && !h.closest(".eb-win,.eb-phone")).map((h) => (h.tagName === "H3" ? "    " : "") + h.innerText.replace(/\s+/g, " "));
    // The eye for layout. Only on wide screens, where space is left over.
    if (innerWidth >= 1280) for (const s of own) {
      const h = s.querySelector("h1,h2"), body = [...s.querySelectorAll(".eb-stage,.eb-win,.eb-phone,.eb-chat,.eb-cells")].filter((e) => shown(e) && !e.parentElement.closest(".eb-stage,.eb-win,.eb-phone,.eb-chat,.eb-cells"));
      const lines = (e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].filter((b) => b.width > 2).map((b) => Math.round(b.top / 8))).size; };
      const line = h?.parentElement.matches(".eb-words") || h?.nextElementSibling?.matches("p") ? h.parentElement.querySelector("p") : null;
      if (h && lines(h) > 2) advice.push(`${name(s)}: the heading runs over ${lines(h)} lines. Say it shorter, or give it the width that is free.`);
      if (line && shown(line) && lines(line) > 2) advice.push(`${name(s)}: the line under the heading runs over ${lines(line)} lines. One or two is plenty. What can it leave out?`);
      if (h && body.length) {
        const a = h.getBoundingClientRect(), first = Math.min(...body.map((e) => e.getBoundingClientRect().left)), under = body.every((e) => e.getBoundingClientRect().top >= a.bottom - 4), off = Math.round(first - a.left);
        if (under && getComputedStyle(h).textAlign !== "center" && off > 6 && off < 400) advice.push(`${name(s)}: the heading starts at ${Math.round(a.left)}px and what is under it at ${Math.round(first)}px. Let them share an edge, or center both.`);
      }
      // Empty ground inside a picture: between its parts, or all on one side.
      for (const st of s.querySelectorAll(".eb-stage")) {
        if (!shown(st) || st.matches(".is-fill")) continue;
        const b = st.getBoundingClientRect(), parts = [...st.querySelectorAll(".eb-win,.eb-phone,.eb-chat,svg,img,ul,ol,table,p,b")].filter((e) => shown(e) && !e.parentElement.closest(".eb-win,.eb-phone,.eb-chat")).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 30).map((r) => [r.left, r.right]).sort((x, y) => x[0] - y[0]);
        if (!parts.length || b.width < 700) continue;
        let edge = parts[0][1], gap = 0;
        for (const [l, r] of parts) { gap = Math.max(gap, l - edge); edge = Math.max(edge, r); }
        const left = Math.round(parts[0][0] - b.left), right = Math.round(b.right - edge);
        if (gap > 130) advice.push(`${name(s)}: ${Math.round(gap)}px of empty ground between two things that belong together. Bring them closer or make the picture smaller.`);
        else if (Math.abs(left - right) > 110) advice.push(`${name(s)}: the picture has ${left}px free on its left and ${right}px on its right. Center it, or use the space.`);
      }
      const cards = [...s.querySelectorAll("div,aside,figure,li")].filter((e) => shown(e) && !e.closest(".eb-stage,.eb-win,.eb-phone,.eb-chat,.eb-cells,.eb-asks") && getComputedStyle(e).boxShadow !== "none" && e.offsetWidth < 460 && e.offsetHeight < 280 && e.innerText.trim() && e.innerText.trim().split(/\s+/).length < 30);
      if (cards.length === 1) advice.push(`${name(s)}: a small card stands by itself, “${cards[0].innerText.trim().slice(0, 30).replace(/\n/g, " ")}”. What would a visitor miss without it?`);
    }
    // Cards whose picture is a scrap on a big colored ground. One is calm. A row of them is filler.
    if (wide) for (const s of own) {
      const small = [...s.querySelectorAll(".eb-cell .eb-stage:not(.is-fill)")].filter((st) => { if (!shown(st)) return false; const b = st.getBoundingClientRect(), parts = [...st.children].map((e) => e.getBoundingClientRect()).filter((r) => r.width); return parts.length && parts.reduce((n, r) => n + r.width * r.height, 0) / (b.width * b.height) < 0.34; });
      if (small.length > 2) advice.push(`${name(s)}: ${small.length} pictures are a small piece on a large colored ground. Show the thing itself, larger and in use, or tell fewer of them.`);
    }
    // Pictures carry a landing page. Measure how much of it they are.
    const height = own.reduce((n, s) => n + s.offsetHeight, 0) * innerWidth;
    const top = [...main.querySelectorAll(":scope > section:not([data-kit]) :is(.eb-stage,.eb-win,.eb-phone,.eb-chat,svg,img)")].filter((e) => shown(e) && !e.parentElement.closest(".eb-stage,.eb-win,.eb-phone,.eb-chat,svg") && e.getBoundingClientRect().width > 120);
    const seen = Math.round((top.reduce((n, e) => { const b = e.getBoundingClientRect(); return n + b.width * b.height; }, 0) / height) * 100);
    if (wide && seen < 26) advice.push(`Pictures cover ${seen}% of your sections. The website’s own pages sit between 30 and 55. It may read as an outline of a page.`);
    // The same arrangement again and again.
    const shape = (s) => { const w = s.querySelector("h1,h2"), pic = [...s.querySelectorAll(".eb-stage,.eb-win,.eb-phone,.eb-chat,svg,img")].find((e) => e.getBoundingClientRect().width > 200); if (!w || !pic) return "words only"; const a = w.getBoundingClientRect(), b = pic.getBoundingClientRect(); return a.bottom <= b.top + 2 ? (getComputedStyle(w).textAlign === "center" ? "centered words over a picture" : "words over a picture") : a.right <= b.left + 2 ? "words left, picture right" : b.right <= a.left + 2 ? "picture left, words right" : "words on the picture"; };
    const shapes = own.map(shape);
    if (wide) for (const s of new Set(shapes)) { const n = shapes.filter((x) => x === s).length; if (n > 3 && n > own.length / 2) advice.push(`${n} of ${own.length} sections are “${s}”. Give the page another rhythm.`); }
    // Two sections in a row that look like the same slide. Words, ground and what is shown all have to match.
    const shows = (s, i) => { const n = (q) => [...s.querySelectorAll(q)].filter((e) => shown(e) && !e.parentElement.closest(q)).length, chat = n(".eb-chat"), app = n(".eb-win,.eb-phone"); if (s.querySelector(".eb-cells")) return "a row of cards"; if (s.querySelector(".eb-rows")) return "steps beside a picture"; if (chat && app) return "a chat beside an app"; if (chat) return "a chat"; if (n(".eb-phone") > 1) return "a row of phones"; if (n(".eb-phone") && n(".eb-win")) return "a laptop and a phone"; if (n(".eb-phone")) return "a phone"; if (n(".eb-win")) return "an app window"; return "its own picture " + i; };
    const ground = (s) => { const own = getComputedStyle(s).backgroundColor, st = [...s.querySelectorAll(".eb-stage")].find(shown); return (/rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\)/.test(own) ? "" : own + " ") + (st ? "on " + ([...st.classList].find((c) => /^eb-(page|sky|lilac|peach|mint|sun|stone|sea|own)$/.test(c)) ?? "color") : "on white"); };
    if (wide) sections.slice(1).forEach((b, i) => {
      const a = sections[i], same = [shape(a) === shape(b), ground(a) === ground(b), shows(a, i) === shows(b, i + 1)];
      const pair = b.dataset.pair || a.dataset.pair, text = `${name(a)} and ${name(b)} come one after the other and look alike: ${shape(b)}, ${shows(b, i + 1).replace(/ \d+$/, "")}, ${ground(b)}.`;
      if (same.every(Boolean)) pair ? advice.push(text + " You marked them as a pair: " + pair) : faults.push(text + " Change how one is arranged, what it shows or its ground. If they are meant as a pair, say why in data-pair on the second.");
      else if (same[0] && same[2]) advice.push(text.replace(/, on [^,]*\.$/, ".") + " Only the color differs. Would another arrangement wake the reader up?");
    });
    const devices = (q) => [...main.querySelectorAll(q)].filter((e) => shown(e) || (e.closest("[data-story]") && e.getClientRects().length)), phones = devices(".eb-phone"), firstPhone = sections.findIndex((s) => phones.some((f) => s.contains(f)));
    if (tiny.size) faults.push(`Too small to read: ${[...tiny].slice(0, 5).join(", ")}. Use 13px or more.`);
    if (caps.size) faults.push(`All capitals: ${[...caps].slice(0, 4).join(", ")}. Use normal sentences.`);
    if (broken.size) advice.push(`Short names break over two lines: ${[...broken].slice(0, 5).map((t) => `“${t}”`).join(", ")}.`);
    if (sizes.size > 11) advice.push(`${sizes.size} text sizes (${[...sizes].sort((a, b) => a - b).join(", ")}px). Fewer look more deliberate.`);
    return { faults, advice, totals: { sections: sections.length, own: own.length, pictures: seen, sizes: sizes.size, shapes, phones: phones.length, windows: devices(".eb-win").length, firstPhone, usual, air, headings } };
  });
}

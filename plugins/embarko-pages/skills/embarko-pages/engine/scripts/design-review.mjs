import { inspectSection } from "./inspect-section.mjs";
import { reviewSection } from "./attention.mjs";
// Only older pages use these. The shared engine leaves them out.
const { header, footer } = await import("../kit/blocks.mjs").catch(() => ({ header: () => "", footer: () => "" }));

// Rendered geometry is only a signal. Inspect the frames for meaning.
export async function inspectDesign(p, state) {
  const page = await p.evaluate(
    ({ head, foot }) => {
      const issues = [],
        review = [];
      const q = (sel) => document.querySelector(sel);
      const token = (name) =>
        getComputedStyle(document.documentElement)
          .getPropertyValue("--eb-" + name)
          .trim();
      const probe = document.createElement("span");
      document.body.append(probe);
      probe.style.cssText =
        "position:fixed;visibility:hidden;font:500 var(--eb-display)/1 var(--eb-sans);color:var(--eb-ink)";
      const standard = getComputedStyle(probe);
      const h1 = q("main h1");
      // Pages on the website's own parts (class v7) carry the site's header and footer instead.
      const house = document.body.matches(".v7");
      if (house && !(q("nav.nv .nv-logo") && q("footer.fo .fo-big") && q("#questions .fq") && q("#start .cta-btn"))) issues.push("Restore the website's header, questions, closing card and footer.");
      for (const el of house ? [] : [q(".k-head"), q(".k-foot"), h1]) {
        if (!el || !el.getClientRects().length) {
          issues.push("Missing visible site header, footer or h1.");
          continue;
        }
        if (getComputedStyle(el).fontFamily !== standard.fontFamily)
          issues.push("Restore --eb-sans on " + el.tagName);
        const onDark = el === h1 && el.closest(".eb-on-dark");
        if (!onDark && getComputedStyle(el).color !== standard.color)
          issues.push("Restore --eb-ink on " + el.tagName);
      }
      if (!house && h1 && getComputedStyle(h1).fontSize !== standard.fontSize)
        issues.push("Use var(--eb-display) on the main title.");
      probe.remove();
      const template = document.createElement("template");
      template.innerHTML = head + foot;
      for (const cls of house ? [] : [".k-head", ".k-foot"]) {
        const el = q(cls),
          expected = template.content.querySelector(cls);
        if (
          !el ||
          !expected ||
          !el.querySelector(".k-logo") ||
          el.querySelector(".k-logo").innerHTML !==
            expected.querySelector(".k-logo").innerHTML ||
          (el.querySelector(".k-wrap") === null && cls === ".k-head")
        )
          issues.push("Restore the kit logo and shell in " + cls);
      }
      if (
        !house && q(".k-foot")?.outerHTML !==
        template.content.querySelector(".k-foot").outerHTML
      )
        issues.push("Use the unmodified kit footer.");
      if (!token("sans") || !document.fonts.check('500 18px "Embarko Inter"'))
        issues.push("Load the local Embarko Inter file.");
      // A page's styles must not leak into the parts the kit owns. Switch them off and compare.
      const own = [...document.styleSheets].find((s) => /landing-[\w-]+\.css/.test(s.href ?? "") || s.ownerNode?.hasAttribute?.("data-landing"));
      if (own) {
        const kitParts = [...document.querySelectorAll(house ? "nav.nv,footer.fo,.ps,.cta,[data-kit]" : ".k-head,.k-foot,.k-start,.k-facts")].flatMap((e) => [e, ...e.querySelectorAll("*")]).filter((e) => e.getClientRects().length && !e.matches("path,rect,option") && !e.closest(".k-sr"));
        const props = ["display", "position", "color", "backgroundColor", "fontSize", "fontFamily", "fontWeight", "paddingTop", "paddingLeft", "marginTop", "borderTopWidth", "borderRadius", "letterSpacing", "opacity", "textAlign"];
        const shot = () => kitParts.map((e) => { const st = getComputedStyle(e); return props.map((k) => st[k]); });
        const on = shot();
        own.disabled = true;
        const off = shot();
        own.disabled = false;
        const hit = kitParts.flatMap((e, i) => { const k = props.filter((_, j) => on[i][j] !== off[i][j]); return k.length ? [(e.getAttribute("class") || e.tagName.toLowerCase()) + " (" + k.slice(0, 3).join(", ") + ")"] : []; });
        if (hit.length)
          issues.push("This page’s styles change the shared header, facts, close or footer: " + [...new Set(hit)].slice(0, 4).join(", ") + ". Start every selector with a class from your own section, and leave the shared parts alone.");
      }
      const sections = [
        ...document.querySelectorAll("main>section:not(.k-start,.k-facts,[data-kit])"),
      ];
      const outlines = sections.map((el, i) => {
        const rect = el.getBoundingClientRect();
        const items = [...el.children].filter(
          (e) => e.getClientRects().length && e.offsetWidth > rect.width * 0.2,
        );
        const [a, b] = items.map((e) => e.getBoundingClientRect());
        const split =
          items.length === 2 &&
          Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) &&
          (a.right <= b.left + 1 || b.right <= a.left + 1);
        const first = items[0];
        const textFirst =
          !!first?.matches("h1,h2,h3,p") ||
          (!!first?.querySelector("h1,h2,h3") &&
            !first?.querySelector("svg,img,canvas,video,button,[data-proof]"));
        const id = el.id || "section " + (i + 1);
        const align = getComputedStyle(el).textAlign;
        return {
          id,
          selector:
            "main>section:nth-of-type(" +
            ([...document.querySelectorAll("main>section")].indexOf(el) + 1) +
            ")",
          shape: split
            ? textFirst
              ? "copy then visual"
              : "visual then copy"
            : align === "center"
              ? "centered"
              : "stacked",
          fraction: split ? a.width / rect.width : 0,
        };
      });
      if (innerWidth >= 900)
        outlines.slice(1).forEach((row, i) => {
          const last = outlines[i];
          if (
            row.fraction &&
            last.shape === row.shape &&
            Math.abs(row.fraction - last.fraction) < 0.14
          )
            (house ? review : issues).push(
              last.id +
                " and " +
                row.id +
                " repeat the same split. Change viewpoint and scale, stack the evidence or combine them.",
            );
        });
      // Check opaque label/background pairs. Complex painted surfaces need eyes.
      function labelContrast(el) {
        const style = getComputedStyle(el);
        const parse = (value) =>
          value
            .match(/^rgba?\(([\d., ]+)\)$/)?.[1]
            .split(",")
            .map(Number);
        const fg = parse(style.color);
        if (!fg || (fg[3] ?? 1) !== 1) return null;
        let bg;
        for (let node = el; node; node = node.parentElement) {
          const paint = getComputedStyle(node);
          if (Number(paint.opacity) < 1 || paint.filter !== "none") return null;
          if (bg) continue;
          if (paint.backgroundImage !== "none") return null;
          const color = parse(paint.backgroundColor);
          if (!color) return null;
          if (color[3] === 0) continue;
          if ((color[3] ?? 1) !== 1) return null;
          bg = color;
        }
        if (!bg) return null;
        const luminance = (rgb) =>
          rgb.slice(0, 3).reduce((sum, channel, i) => {
            const c = channel / 255;
            return (
              sum +
              [0.2126, 0.7152, 0.0722][i] *
                (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
            );
          }, 0);
        const a = luminance(fg),
          b = luminance(bg);
        const size = parseFloat(style.fontSize);
        const minimum =
          size >= 24 || (size >= 18.67 && +style.fontWeight >= 700) ? 3 : 4.5;
        return {
          ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
          minimum,
        };
      }
      // Every line of text, the kit's own included. A white heading on white once passed.
      const faint = new Set();
      for (const el of document.querySelectorAll("main :is(h1,h2,h3,p,li,dt,dd,summary,output,label,span,td,th)")) {
        if (!el.getClientRects().length || el.offsetWidth < 3 || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const c = labelContrast(el);
        if (c && c.ratio < c.minimum) faint.add(`“${el.innerText.trim().slice(0, 30)}” ${c.ratio.toFixed(1)}:1`);
      }
      if (faint.size) issues.push("Text is too faint against its background: " + [...faint].slice(0, 5).join(", ") + ".");
      const result = q("[data-result]")?.innerText ?? "";
      const proof = q("[data-proof]")?.innerText ?? "";
      const normalize = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();
      const duplicate = result
        .split(/[\n.!?]+/)
        .map(normalize)
        .find(
          (line) =>
            line.length >= 40 &&
            line.split(" ").length >= 8 &&
            normalize(proof).includes(line),
        );
      if (duplicate)
        issues.push(
          "Repeated explanation in result and proof. Show a new consequence or an actual detail instead of duplicating “" +
            duplicate +
            "”.",
        );
      // Something painted on top of a control or a line of text hides it, even
      // when keyboard and label checks pass. Hit-test the middle of each one.
      const home = scrollY;
      const covered = (el) => {
        el.scrollIntoView({ block: "center", behavior: "instant" });
        let b = el.getBoundingClientRect();
        const own = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
        if (own && !el.matches("button,a,summary")) { const r = document.createRange(); r.selectNodeContents(own); b = r.getClientRects()[0] ?? b; }
        if (!b.width || !b.height) return null;
        const x = Math.min(innerWidth - 2, Math.max(2, b.left + b.width / 2));
        const hit = document.elementFromPoint(x, b.top + b.height / 2);
        if (!hit || hit === el || el.contains(hit) || hit.contains(el)) return null;
        if (el.labels && [...el.labels].some((l) => l.contains(hit) || hit.contains(l))) return null;
        if (getComputedStyle(el).pointerEvents === "none") return null;
        return hit.getAttribute("class") || hit.tagName.toLowerCase();
      };
      for (const el of document.querySelectorAll(
        "main :is(h1,h2,h3,p,li,output,button,a,input,select,summary)",
      )) {
        const style = getComputedStyle(el);
        if (!el.getClientRects().length || style.visibility !== "visible") continue;
        if (el.matches("input") && (+style.opacity === 0 || el.offsetWidth < 3)) continue;
        if (el.offsetWidth < 3 || (!el.matches("input") && !el.innerText.trim())) continue;
        if (el.matches("li") && ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; // Cards in a pile may overlap. Their words may not.
        const by = covered(el);
        if (by)
          issues.push(
            `“${(el.innerText || el.labels?.[0]?.innerText || el.id || el.tagName).trim().slice(0, 40)}” is covered by ${by}. Give its container position:relative and a higher z-index, or move the picture.`,
          );
      }
      scrollTo({ top: home, behavior: "instant" });
      // Tiny labels sitting on top of a heading. Banned in the voice notes.
      for (const h of document.querySelectorAll("main > section:not(.k-start) :is(h1,h2,h3)")) {
        const top = h.getBoundingClientRect();
        if (!top.height) continue;
        const el = h.previousElementSibling;
        const b = el?.getBoundingClientRect();
        if (!b?.height || el.querySelector("svg,img,button,input") || b.height > 34 || top.top - b.bottom > 34 || b.bottom > top.top + 4) continue;
        const text = el.innerText.trim(), st = getComputedStyle(el);
        const caps = /[A-Z]{3}/.test(text) && text === text.toUpperCase();
        if (text && text.length < 48 && parseFloat(st.fontSize) < 17 && (caps || parseFloat(st.letterSpacing) > 0.4))
          issues.push(`Remove the small label “${text.slice(0, 40)}” above “${h.innerText.trim().slice(0, 40)}”. Put what matters in the heading.`);
      }
      // Text printed over other text.
      const runs = [];
      const walk = document.createTreeWalker(q("main"), NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (walk.nextNode()) {
        const el = walk.currentNode.parentElement;
        if (!walk.currentNode.textContent.trim() || el.closest("svg,[aria-hidden=true],.k-sr,[hidden],script,style,textarea,select") || (el.closest("details:not([open])") && !el.closest("summary"))) continue;
        const st = getComputedStyle(el);
        if (st.visibility !== "visible" || +st.opacity < 0.2 || el.closest("label")?.offsetWidth < 3 || el.offsetWidth < 3) continue;
        range.selectNodeContents(walk.currentNode);
        // Compare the letters, not the line boxes. Tight display type overlaps boxes safely.
        const tall = parseFloat(st.fontSize) * 0.62;
        for (const box of range.getClientRects())
          if (box.width > 4 && box.height > 4) {
            const mid = (box.top + box.bottom) / 2;
            runs.push({ el, r: { left: box.left, right: box.right, top: mid - tall / 2, bottom: mid + tall / 2, height: tall }, text: walk.currentNode.textContent.trim() });
          }
      }
      for (let i = 0; i < runs.length; i++)
        for (let j = i + 1; j < runs.length; j++) {
          const a = runs[i], b = runs[j];
          if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
          const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left),
            h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (w > 6 && h > Math.min(a.r.height, b.r.height) * 0.45)
            issues.push(`“${a.text.slice(0, 30)}” and “${b.text.slice(0, 30)}” are printed on top of each other. Give them separate space.`);
        }
      // Headings share the kit's left edge, or step well inside it. A near miss reads as an error.
      const edge = q(".k-head .k-wrap")?.getBoundingClientRect().left;
      if (edge > 8)
        for (const h of document.querySelectorAll("main > section:not(.k-start,.k-facts,[data-kit]) h2")) {
          const b = h.getBoundingClientRect();
          if (b.width && getComputedStyle(h).textAlign !== "center" && b.left >= 0 && b.left < edge - 4)
            issues.push(`“${h.innerText.trim().slice(0, 40)}” starts ${Math.round(edge - b.left)}px outside the page margin. Line it up with the logo, or put it in .eb-inner.`);
        }
      // Words inside a drawn picture. They shrink with it, and its edge can cut them.
      const tiny = new Set(), cut = new Set();
      for (const t of document.querySelectorAll("main > section:not(.k-start,.k-facts,[data-kit]) svg text")) {
        const words = t.textContent.trim(), st = getComputedStyle(t);
        const b = t.getBoundingClientRect();
        if (!/[\p{L}\p{N}]{2}/u.test(words) || !b.width || st.visibility !== "visible" || +st.opacity < 0.2) continue;
        const m = t.getScreenCTM();
        if (!m) continue;
        const px = parseFloat(st.fontSize) * Math.hypot(m.a, m.b);
        if (px < 10.5) tiny.add(`“${words.slice(0, 24)}” ${px.toFixed(0)}px`);
        let l = 0, r = innerWidth;
        for (let n = t.parentElement; n && n !== document.body; n = n.parentElement) {
          const o = getComputedStyle(n);
          if (o.overflowX === "visible" || (n.closest("svg") && n.tagName.toLowerCase() !== "svg")) continue;
          // A strip the visitor can scroll is not a cut.
          if (/auto|scroll/.test(o.overflowX) && n.scrollWidth > n.clientWidth + 4) { l = -Infinity; r = Infinity; break; }
          const c = n.getBoundingClientRect();
          l = Math.max(l, c.left); r = Math.min(r, c.right);
        }
        const seen = Math.min(r, b.right) - Math.max(l, b.left);
        if (seen > 4 && seen < b.width - Math.max(3, b.width * 0.06)) cut.add(`“${words.slice(0, 24)}”`);
      }
      if (tiny.size)
        issues.push(`Words in the picture are too small to read at this width: ${[...tiny].slice(0, 6).join(", ")}. Draw a closer crop for phones, enlarge them or leave them out.`);
      if (cut.size)
        issues.push(`The edge cuts words in the picture: ${[...cut].slice(0, 6).join(", ")}. Move them in or crop the art elsewhere.`);
      // A route through a room name, or one card half over another's words.
      const crossed = new Set();
      for (const svg of document.querySelectorAll("main > section:not(.k-start,.k-facts,[data-kit]) svg")) {
        const words = [...svg.querySelectorAll("text")].filter((t) => t.getClientRects().length && /[\p{L}\p{N}]{2}/u.test(t.textContent)).slice(0, 80);
        if (!words.length) continue;
        const marks = [...svg.querySelectorAll("path,line,polyline,polygon,circle,ellipse,rect")].slice(0, 1500).filter((e) => e.getClientRects().length && !e.closest("defs,clipPath,mask,pattern,symbol"));
        for (const t of words) {
          const b = t.getBoundingClientRect();
          if (!b.width || +getComputedStyle(t).opacity < 0.2) continue;
          const spots = Array.from({ length: 24 }, (_, i) => 0.04 + i * 0.04).flatMap((x) => [0.3, 0.5, 0.7].map((y) => [b.left + b.width * x, b.top + b.height * y]));
          for (const e of marks) {
            const covered = new Set();
            if (!(t.compareDocumentPosition(e) & 4)) continue;
            const r = e.getBoundingClientRect();
            if (r.right < b.left || r.left > b.right || r.bottom < b.top || r.top > b.bottom) continue;
            const st = getComputedStyle(e);
            if (st.filter !== "none") continue; // Paper grain, not a cover.
            let solid = +st.opacity;
            for (let n = e.parentElement; n && n !== svg; n = n.parentElement) solid *= +getComputedStyle(n).opacity;
            if (solid < 0.35 || st.visibility !== "visible") continue;
            const fill = !/^none|url|rgba\(.*, 0\)/.test(st.fill) && +st.fillOpacity * solid > 0.35;
            const line = !/^none|url|rgba\(.*, 0\)/.test(st.stroke) && +st.strokeOpacity * solid > 0.35 && parseFloat(st.strokeWidth) > 0;
            const m = e.getScreenCTM()?.inverse();
            if (!m || (!fill && !line)) continue;
            const dash = e.style.strokeDasharray;
            e.style.strokeDasharray = "none"; // A dashed line still crosses the word.
            spots.forEach(([x, y], i) => {
              const at = new DOMPoint(x, y).matrixTransform(m);
              if ((fill && e.isPointInFill(at)) || (line && e.isPointInStroke(at))) covered.add(i);
            });
            e.style.strokeDasharray = dash;
            if (covered.size && covered.size < spots.length) {
              crossed.add(`“${t.textContent.trim().slice(0, 24)}”`);
              break;
            }
          }
        }
      }
      if (crossed.size)
        issues.push(`Something is drawn over words in the picture: ${[...crossed].slice(0, 6).join(", ")}. Draw words last, or move them out of the way.`);
      if (innerWidth <= 430) {
        const c = q("[data-choice]")?.getBoundingClientRect(), r = q("[data-result]")?.getBoundingClientRect();
        if (c?.height && r?.height && (r.top - c.bottom > 520 || c.top - Math.min(r.bottom, r.top + 120) > 520))
          issues.push("On a phone the answer is a screen away from the control. Put the result next to what people press.");
      }
      // Drawn objects running into a button, title or line of text. Wide backdrops such as
      // a sky are fine. An object small enough to be a thing is not.
      const bumped = new Set();
      for (const el of document.querySelectorAll("main > section:not(.k-start,.k-facts,[data-kit]) :is(h1,h2,p,.k-actions a)")) {
        if (!el.getClientRects().length || !el.innerText.trim() || el.closest("[aria-hidden=true],.k-sr")) continue;
        const section = el.closest("main > section");
        const range = document.createRange();
        range.selectNodeContents(el);
        const boxes = el.matches(".eb-action") ? [el.getBoundingClientRect()] : [...range.getClientRects()];
        const marks = [...section.querySelectorAll("svg :is(path,polygon,rect,circle,ellipse)")].slice(0, 1500);
        for (const b of boxes) {
          if (b.width < 8 || b.height < 8) continue;
          const spots = Array.from({ length: 14 }, (_, i) => 0.04 + i * 0.07).flatMap((x) => [0.3, 0.6].map((y) => [b.left + b.width * x, b.top + b.height * y]));
          const hit = marks.find((e) => {
            if (el.contains(e) || e.closest("defs,clipPath,mask,pattern,symbol,.k-actions")) return false;
            const own = el.closest(".eb-phone,.eb-win,.eb-chat"); if (own && !own.contains(e)) return false; // The words sit on a screen of their own, in front.
            const r = e.getBoundingClientRect(), frame = e.ownerSVGElement.getBoundingClientRect();
            if (frame.right < b.left || frame.left > b.right || frame.bottom < b.top || frame.top > b.bottom) return false; // The picture's edge hides it.
            if (!r.width || r.width > innerWidth * 0.6 || r.right < b.left || r.left > b.right || r.bottom < b.top || r.top > b.bottom) return false;
            const st = getComputedStyle(e);
            if (st.visibility !== "visible" || st.filter !== "none" || /^none|url|rgba\(.*, 0\)/.test(st.fill) || +st.fillOpacity < 0.35) return false;
            let solid = +st.opacity;
            for (let n = e.parentElement; n && n !== section; n = n.parentElement) solid *= +getComputedStyle(n).opacity;
            const m = e.getScreenCTM()?.inverse();
            if (solid < 0.35 || !m) return false;
            // Paint outside the picture's own box is cropped, so nobody sees it.
            const box = e.ownerSVGElement && getComputedStyle(e.ownerSVGElement).overflow !== "visible" ? e.ownerSVGElement.getBoundingClientRect() : null;
            const under = spots.filter(([x, y]) => (!box || (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)) && e.isPointInFill(new DOMPoint(x, y).matrixTransform(m))).length;
            return under >= 2 && under < spots.length * 0.85; // All of it is paper behind the words.
          });
          if (hit) {
            bumped.add(`“${el.innerText.trim().slice(0, 30)}”`);
            break;
          }
        }
      }
      if (bumped.size)
        issues.push(`A drawn object runs into ${[...bumped].slice(0, 4).join(", ")}. Give the words clear space, in both states.`);
      // The main picture must still be a picture on a phone.
      if (innerWidth <= 430) {
        const scene = q("main > section:not(.k-start,.k-facts,[data-kit])");
        const tallest = Math.max(0, ...[...(scene?.querySelectorAll("svg,img,canvas") ?? [])].filter((e) => !e.closest(".eb-win,.eb-phone,.eb-chat")).map((e) => e.getBoundingClientRect()).filter((b) => b.width > innerWidth * 0.5).map((b) => b.height));
        if (tallest > 0 && tallest < innerWidth * 0.5 && !scene.querySelector(".eb-win,.eb-phone,.eb-chat"))
          issues.push(`The opening picture is only ${Math.round(tallest)}px tall on a phone. Crop closer or turn it upright instead of shrinking the desktop drawing.`);
      }
      const small = [];
      for (const el of document.querySelectorAll(
        "main :is(button,summary,input,select,a)",
      )) {
        if (!el.getClientRects().length) continue;
        if (el.matches("button:enabled") && el.innerText.trim()) {
          const contrast = labelContrast(el);
          const label = el.innerText.trim().slice(0, 45);
          if (!contrast)
            review.push("Visually verify label contrast for " + label);
          else if (contrast.ratio < contrast.minimum)
            issues.push(
              "Low button contrast on " +
                label +
                " (" +
                contrast.ratio.toFixed(2) +
                ":1). Set text and background together.",
            );
        }
        if (el.closest(".k-facts,.k-start,.k-actions,.ps,.cta")) continue; // The kit's own controls.
        const target = el.labels?.[0] ?? el;
        const r = target.getBoundingClientRect();
        if (r.height < 24 || r.width < 24)
          small.push(
            (target.innerText || el.ariaLabel || el.tagName)
              .trim()
              .slice(0, 45),
          );
        if (
          el.matches("button,select") &&
          !el.textContent.trim() &&
          !el.ariaLabel &&
          !el.hasAttribute("aria-labelledby")
        )
          issues.push("Label the " + el.tagName + " control.");
      }
      if (small.length)
        review.push("Check compact targets and spacing: " + small.join(", "));
      for (const el of document.querySelectorAll(
        "main :is(article,aside,figure,div,section)",
      )) {
        const box = el.getBoundingClientRect();
        if (!box.height || box.width < 150) continue;
        const style = getComputedStyle(el);
        const borders = ["Top", "Left", "Right", "Bottom"].map((side) =>
          parseFloat(style["border" + side + "Width"]),
        );
        if (
          Math.max(...borders) >= 4 &&
          borders.filter((b) => b >= 4).length === 1
        )
          issues.push(
            "Remove the single-edge accent on " +
              (el.id || el.className || el.tagName),
          );
        for (const pseudo of ["::before", "::after"]) {
          const s = getComputedStyle(el, pseudo);
          if (
            s.content === '""' &&
            !el.matches(".eb-tab") &&
            s.position === "absolute" &&
            s.backgroundColor !== "rgba(0, 0, 0, 0)" &&
            parseFloat(s.width) > 40 &&
            parseFloat(s.height) >= 3 &&
            (parseFloat(s.height) <= 10 || parseFloat(s.top) < 0)
          )
            review.push(
              "Inspect possible decorative ribbon on " +
                (el.id || el.className || el.tagName),
            );
        }
      }
      return { width: innerWidth, house, issues, review, outlines };
    },
    { head: header({ action: "Preview", links: [] }), foot: footer() },
  );
  for (const item of page.outlines) {
    const metrics = await p.evaluate(inspectSection, {
      section: item.selector,
    });
    const density = reviewSection(metrics);
    item.words = metrics.words;
    item.longest = density.longestBlock;
    item.lines = density.proseLines;
    for (const finding of density.findings)
      page.review.push(item.id + " · " + finding);
    if (!page.house && (item.longest >= 9 || item.lines >= 18 || item.words >= 150))
      page.issues.push(
        item.id +
          " reads as a wall of text. Move evidence into the UI and cut redundant prose.",
      );
  }
  return {
    ...page,
    state,
    issues: [...new Set(page.issues)],
    review: [...new Set(page.review)],
  };
}

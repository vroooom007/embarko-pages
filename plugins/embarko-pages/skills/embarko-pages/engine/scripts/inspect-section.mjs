// Pass this function to page.evaluate on a local preview. Keep it self-contained.
// Only return counts and geometry. No page content is sent to the library.
export async function inspectSection({ section, focus }) {
  await document.fonts.ready;
  const root = document.querySelector(section);
  if (!root) throw Error("No section at " + section);
  const main = focus ? root.querySelector(focus) : null;
  if (focus && !main?.getClientRects().length)
    throw Error("Select a visible focal object inside " + section);
  const marked = main?.getBoundingClientRect();
  const zones = new Set();
  const linesByBlock = new Map();
  let words = 0;
  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    if (
      !node.textContent.trim() ||
      main?.contains(el) ||
      el.closest("script,style,template,textarea,svg,.k-sr,[hidden]")
    )
      continue;
    const style = getComputedStyle(el);
    if (
      style.visibility !== "visible" ||
      (el.closest("details:not([open])") && !el.closest("summary"))
    )
      continue;
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter(
      (r) => r.height && r.width,
    );
    if (!rects.length) continue;
    words += node.textContent.trim().split(/\s+/).length;
    const block = el.closest("p,li,dd,blockquote,figcaption");
    // A short row in a list or table is data to scan, not prose to read.
    const row =
      block?.matches("li,dd") &&
      block.innerText.trim().split(/\s+/).length <= 16;
    if (block && !row && root.contains(block)) {
      const lines = linesByBlock.get(block) ?? [];
      for (const r of rects) {
        const y = r.top + r.height / 2;
        if (!lines.some((mid) => Math.abs(mid - y) < r.height / 2))
          lines.push(y);
      }
      linesByBlock.set(block, lines);
    }
    // Short peripheral labels and actions, relative to the chosen demonstration.
    if (
      marked &&
      !el.closest("h1,h2,h3,h4") &&
      parseFloat(style.fontSize) <= 16 &&
      rects.length <= 2
    ) {
      const r = range.getBoundingClientRect();
      const x = (r.left + r.right) / 2,
        y = (r.top + r.bottom) / 2;
      if (y < marked.top) zones.add("above");
      else if (y > marked.bottom) zones.add("below");
      else if (x < marked.left) zones.add("left");
      else if (x > marked.right) zones.add("right");
      else zones.add("overlap");
    }
  }
  const lines = [...linesByBlock.values()].map((b) => b.length);
  const moving = new Set(
    root
      .getAnimations({ subtree: true })
      .filter(
        (a) =>
          a.playState === "running" &&
          a.effect?.getTiming().iterations === Infinity,
      )
      .map((a) => a.effect.target),
  );
  let foregroundBlur = false;
  for (let target = main ?? root; target; target = target.parentElement) {
    if (getComputedStyle(target).filter.includes("blur("))
      foregroundBlur = true;
  }
  return {
    width: innerWidth,
    words,
    lines,
    zones: [...zones],
    loops: moving.size,
    foregroundBlur,
  };
}

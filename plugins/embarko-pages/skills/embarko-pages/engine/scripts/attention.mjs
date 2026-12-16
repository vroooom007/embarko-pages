export const attention = {
  guide: "references/attention.md",
  lessons:
    "Inspect a relevant pair via design_lesson before reading its critique. Choose for the visitor, then compare with reveal enabled.",
  plan: "Give one object the lead. Show the change in its UI. Group labels, feedback and controls with their object. Keep decision-critical conditions visible. Defer optional instructions and cut repeated narration.",
  review:
    "Inspect the rendered section at desktop and phone widths. Run scripts/inspect-section.mjs with a browser and pass its observations to review_section. Look at the image before changing anything.",
};
export function reviewSection({
  width,
  words,
  lines,
  zones = [],
  loops = 0,
  foregroundBlur = false,
}) {
  const count = (n) => Number.isInteger(n) && n >= 0;
  if (
    !count(width) ||
    !width ||
    !count(words) ||
    !Array.isArray(lines) ||
    !lines.every(count) ||
    !Array.isArray(zones) ||
    !zones.every((x) =>
      ["above", "below", "left", "right", "overlap"].includes(x),
    ) ||
    !count(loops) ||
    typeof foregroundBlur !== "boolean"
  )
    throw Error("Check the rendered section measurements.");
  const proseLines = lines.reduce((sum, n) => sum + n, 0);
  const findings = [];
  const lessons = [];
  if (lines.some((n) => n >= 6) || proseLines >= 12) {
    lessons.push("setup-density");
    findings.push(
      "Check the densest passage. Show one consequence in the UI, align comparable facts or move optional steps behind a named disclosure. Keep access, costs and exceptions visible.",
    );
  }
  if (new Set(zones).size > 1 || foregroundBlur) lessons.push("demo-focus");
  if (new Set(zones).size > 1)
    findings.push(
      "Small text or controls surround the main visual. Check the screenshot. Try one caption or attach the details directly to the relevant control.",
    );
  if (loops > 1)
    findings.push(
      "Several elements loop independently. Pause them and decide which change the visitor must track.",
    );
  if (foregroundBlur)
    findings.push(
      "Blur reaches the focal content or an ancestor. Move it to a separate background layer and recheck clarity and contrast.",
    );
  return {
    width,
    words,
    proseLines,
    longestBlock: Math.max(0, ...lines),
    zones,
    loops,
    findings,
    lessons,
    guide: attention.guide,
    scope:
      "Advisory signals for landing sections. Compare the actual frames and follow the task. No automatic pass or approval.",
  };
}

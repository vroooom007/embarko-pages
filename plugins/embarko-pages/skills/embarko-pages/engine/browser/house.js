// Copying. One prompt for every "Copy the prompt" button, its own words for each "Copy".
(() => {
  const field = document.querySelector("#prompt"), said = document.querySelector("[data-said]");
  const prompt = field.value;
  const idle = (b) => (b.dataset.ask ? "Copy" : "Copy the prompt");
  document.addEventListener("click", async (e) => {
    const b = e.target.closest?.("[data-copy], [data-ask]");
    if (!b) return;
    const label = b.querySelector(".lbl, .cp-l, span:last-child"), ask = b.dataset.ask;
    try {
      await navigator.clipboard.writeText(ask ?? prompt);
      label.textContent = ask ? "Copied" : "Copied. Paste it into your AI";
      b.classList.add("done");
      said.textContent = ask ? "Copied." : "Copied. Paste it into your AI.";
      clearTimeout(b.timer);
      b.timer = setTimeout(() => { label.textContent = idle(b); b.classList.remove("done"); }, 3000);
    } catch {
      const box = field.closest("label");
      field.value = ask ?? prompt;
      box.hidden = false;
      box.scrollIntoView({ block: "center" });
      field.focus();
      field.select();
      said.textContent = "Copy did not work. The words are selected, copy them from here.";
    }
  });
  const site = document.querySelector(".site"), edge = () => site.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", edge, { passive: true });
  edge();
})();
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Things that play do so again and again while they are on screen. They wait when you point at
// them or look away, stop for good when you take over, and each one can be paused.
function loop(root, frames, { every = 1900, rest = 2600, press = true } = {}) {
  if (calm || !("IntersectionObserver" in window) || frames.length < 2) return;
  const section = root.closest("section") ?? root;
  let at = 0, took = 0, timer, near = false, over = false, off = false;
  const go = () => { clearTimeout(timer); if (near && !over && !off) timer = setTimeout(() => { at = (at + 1) % frames.length; took = frames[at]() || 0; go(); }, took + (at === frames.length - 1 ? rest : every)); };
  const stop = () => { off = true; clearTimeout(timer); button.classList.add("is-off"); button.setAttribute("aria-label", "Play the demonstration"); };
  const button = document.createElement("button");
  button.type = "button"; button.className = "eb-pause"; button.setAttribute("aria-label", "Pause the demonstration");
  button.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.500 1 11 6l-8.500 5z"/></svg>';
  button.addEventListener("click", () => { if (!off) return stop(); off = false; button.classList.remove("is-off"); button.setAttribute("aria-label", "Pause the demonstration"); go(); });
  if (!section.querySelector(":scope > .eb-pause")) section.append(button);
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { over = true; go(); } });
  root.addEventListener("pointerleave", () => { over = false; go(); });
  // A real press or key on the thing itself. What a page does to its own controls does not count.
  if (press) for (const kind of ["pointerdown", "keydown"]) root.addEventListener(kind, (e) => { if (e.isTrusted && e.key !== "Tab" && e.target.closest("button,input,label,select,summary")) stop(); });
  new IntersectionObserver((e) => { near = e.at(-1).isIntersecting; go(); }, { threshold: 0.35 }).observe(root);
  return { stop };
}
window.embarko = { loop, calm };
// Steps beside a picture. Pressing one takes over.
document.querySelectorAll("[data-story]").forEach((list) => {
  const rows = [...list.children];
  const show = (i) => rows.forEach((r, n) => { r.classList.toggle("is-on", n === i); r.querySelector("button").setAttribute("aria-expanded", n === i); });
  let at = 0, mine = calm;
  list.classList.add("is-live");
  rows.forEach((r, i) => r.querySelector("button").addEventListener("click", () => { mine = true; list.classList.remove("is-auto"); show((at = i)); }));
  if (mine || innerWidth < 961) return;
  // The line that fills is the clock, so holding it holds everything.
  list.addEventListener("animationend", (e) => { if (e.animationName === "eb-fill" && !mine) show((at = (at + 1) % rows.length)); });
  const hold = (on) => list.classList.toggle("is-held", on);
  list.addEventListener("pointerenter", () => hold(true));
  list.addEventListener("pointerleave", () => hold(false));
  list.addEventListener("focusin", () => hold(true));
  list.addEventListener("focusout", () => hold(false));
  new IntersectionObserver((e) => { const near = e.at(-1).isIntersecting; if (near && !mine) list.classList.add("is-auto"); hold(!near || list.matches(":hover")); }, { threshold: 0.4 }).observe(list);
});
// Parts with data-step arrive in order, rest, and play again.
if (!calm && "IntersectionObserver" in window)
  document.querySelectorAll("main > section").forEach((section) => {
    const steps = [...section.querySelectorAll("[data-step]")];
    if (!steps.length) return;
    const last = Math.max(...steps.map((s) => +s.dataset.step)), states = [...section.querySelectorAll("[data-from], [data-to]")];
    const upTo = (n) => { steps.forEach((s) => s.classList.toggle("is-in", +s.dataset.step <= n)); states.forEach((s) => s.classList.toggle("is-now", n >= +(s.dataset.from ?? 0) && n <= +(s.dataset.to ?? 99))); section.dispatchEvent(new CustomEvent("step", { detail: n })); };
    section.classList.add("eb-steps");
    upTo(last);
    // Starts complete, so nobody meets an empty picture. Then: clear, and one part at a time.
    // What the person says is typed in the message box first, the way it is when you really do it.
    const turn = (n) => () => {
      const said = steps.find((s) => +s.dataset.step === n && s.matches(".eb-me")), box = said?.closest(".eb-chat")?.querySelector(".eb-box > span");
      if (!box) { upTo(n); return 0; }
      if (n === 1) upTo(0);
      const pad = box.parentElement, tall = (pad.tall ??= pad.offsetHeight), text = said.querySelector(".eb-say p").textContent, idle = (box.dataset.idle ??= box.textContent), took = Math.min(900, 240 + text.length * 11), start = performance.now();
      box.classList.add("is-typing");
      clearInterval(box.timer);
      box.timer = setInterval(() => { const part = Math.min(1, (performance.now() - start) / took); box.textContent = text.slice(0, Math.ceil(part * text.length)); pad.style.marginTop = Math.min(0, tall - pad.offsetHeight) + "px"; if (part === 1) { clearInterval(box.timer); box.textContent = idle; box.classList.remove("is-typing"); pad.style.marginTop = ""; upTo(n); } }, 30);
      return took;
    };
    const frames = Array.from({ length: Math.max(2, last) }, (_, i) => turn(Math.min(i + 1, last)));
    const root = steps.length > 1 ? steps.reduce((a, s) => { while (!a.contains(s)) a = a.parentElement; return a; }, steps[0].parentElement) : steps[0].parentElement;
    let started = false;
    new IntersectionObserver((e, me) => { if (started || !e.some((x) => x.isIntersecting)) return; started = true; me.disconnect(); frames[0](); loop(root, frames, { every: 950, rest: 2800 }); }, { threshold: 0.35 }).observe(root);
    addEventListener("beforeprint", () => upTo(last));
  });

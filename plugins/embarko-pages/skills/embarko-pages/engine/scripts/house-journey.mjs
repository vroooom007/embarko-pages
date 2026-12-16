// What every page on the website's own parts has to do for a visitor, tried with a keyboard and by touch.
import assert from "node:assert/strict";
import { loadLanding } from "./landings.mjs";
import { promptFor } from "../kit/house.mjs";
// Copy from every button, walk each step of a story, try every "Copy" beside a request, then
// refuse the clipboard and check the words can still be reached.
export async function houseTask(id, p, capture) {
  const spec = await loadLanding(id), want = promptFor(spec);
  const buttons = p.getByRole("button", { name: "Copy the prompt" });
  assert((await buttons.count()) >= 3, "The button belongs in the first section, beside the questions and in the close");
  if (spec.access === "public") assert.match(want, /safe for anyone to see/);
  else assert.match(want, /App Lock on from the first version[\s\S]*Never publish it publicly/);
  const facts = () => p.locator("[data-result]").allInnerTexts();
  const before = await facts();
  let changed = false;
  const seen = async (state) => {
    if (state === "changed") {
      if (spec.journey) assert.notDeepEqual(await facts(), before, "The control changed nothing in data-result");
      changed = true;
    }
    await capture(state);
  };
  if (spec.journey) {
    await spec.journey(p, seen);
    assert(changed, "Call capture(\"changed\") before putting things back");
    assert.deepEqual(await facts(), before, "Put everything back at the end of the journey");
  } else await seen("changed");
  const steps = p.locator("[data-story] > li > button");
  if (p.viewportSize().width > 960)
    for (let i = 1; i < (await steps.count()); i++) {
      await steps.nth(i).press("Enter");
      await p.waitForTimeout(60);
      assert(await steps.nth(i).locator("xpath=following-sibling::*").isVisible(), "Step " + (i + 1) + " shows no picture");
      await capture("step-" + (i + 1));
    }
  for (const ask of await p.locator("[data-ask]").all()) {
    await ask.press("Enter");
    assert.equal(await p.evaluate(() => window.copied), await ask.getAttribute("data-ask"));
  }
}
export async function houseClose(id, p) {
  const want = promptFor(await loadLanding(id));
  const touch = p.viewportSize().width < 600;
  for (let i = 0, n = await p.locator("[data-copy]").count(); i < n; i++) {
    await p.reload();
    const b = p.locator("[data-copy]").nth(i);
    if (touch) await b.tap(); else await b.press("Enter");
    await p.waitForFunction(() => window.copied);
    assert.equal(await p.evaluate(() => window.copied), want);
    assert.match(await b.innerText(), /Copied/);
    assert(await p.locator("#prompt").isHidden(), "Keep the prompt out of sight after a good copy");
  }
  await p.reload();
  await p.evaluate(() => (window.denyCopy = true));
  await p.locator("[data-copy]").first().press("Enter");
  await p.locator("#prompt").waitFor({ state: "visible" });
  assert.equal(await p.locator("#prompt").inputValue(), want);
  const q = p.locator("#questions details").nth(1);
  await q.locator("summary").press("Enter");
  assert(await q.locator("p").isVisible());
}

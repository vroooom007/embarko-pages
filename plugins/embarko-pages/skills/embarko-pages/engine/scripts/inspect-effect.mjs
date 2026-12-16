import assert from "node:assert/strict";
export function inspectEffect(
  width,
  report = (message) => assert.fail(message),
  flag = console.warn,
) {
  let before,
    changed = false;
  return {
    async observe(p, state) {
      if (!["initial", "changed"].includes(state)) return;
      const snapshot = await p.evaluate(() => {
        const one = (selector) => document.querySelector(selector);
        const choice = one("[data-choice]"),
          result = one("[data-result]"),
          proof = one("[data-proof]");
        if (!choice && !result) return null;
        const content = (node) => node?.innerText?.trim().replace(/\s+/g, " ");
        const visual = (node) =>
          Array.from(
            node?.querySelectorAll(
              "svg,img,picture,canvas,[data-art],[hidden]",
            ) ?? [],
            (e) => (e.getClientRects().length ? e.outerHTML : ""),
          ).join("");
        const box = (choice?.labels?.[0] ?? choice)?.getBoundingClientRect();
        return {
          bottom: box?.bottom + scrollY,
          visible:
            !!box?.height &&
            !!box?.width &&
            getComputedStyle(choice.labels?.[0] ?? choice).visibility ===
              "visible" &&
            !!result?.getClientRects().length,
          result: content(result),
          proof: content(proof),
          visual: visual(proof),
          // Highlights, ticks and rows count as a visible change. So does a moved element.
          marks: Array.from(proof?.querySelectorAll("*") ?? [], (e) => e.tagName + (e.getAttribute("class") ?? "") + (e.getAttribute("style") ?? "")).join("|"),
          art: Math.max(0, ...Array.from(proof?.querySelectorAll("svg,img,canvas") ?? [], (e) => { const a = e.getBoundingClientRect(), b = proof.getBoundingClientRect(); return (a.width * a.height) / (b.width * b.height || 1); })),
          hasProof: !!proof?.getClientRects().length,
        };
      });
      if (!snapshot && !before) return;
      assert(
        snapshot?.visible && snapshot.result,
        "Mark the visible choice and a readable immediate result",
      );
      if (state === "initial") {
        before = snapshot;
        if (width <= 390 && snapshot.bottom > 850)
          report(
            "First choice ends at " +
              Math.round(snapshot.bottom) +
              "px. Recover at least " +
              Math.ceil(snapshot.bottom - 850) +
              "px above it. Move the choice ahead of art and secondary headings, remove extra intro labels and cut the lead. Keep comfortable controls.",
          );
      } else {
        assert(before, "Missing default state");
        assert.notEqual(
          snapshot.result,
          before.result,
          "Result did not change",
        );
        if (before.hasProof) {
          assert(snapshot.hasProof, "Proof disappeared");
          assert(
            snapshot.proof !== before.proof ||
              snapshot.visual !== before.visual,
            "Downstream proof did not change",
          );
          assert.notEqual(
            snapshot.proof,
            snapshot.result,
            "Proof repeats the result",
          );
          if (snapshot.visual === before.visual && snapshot.marks === before.marks && snapshot.art > 0.3)
            flag(
              "The second scene is mostly a picture and the picture stayed the same. Let it respond to the choice. Do not add a small diagram beside it to satisfy this.",
            );
        }
        changed = true;
      }
    },
    done() {
      if (before) assert(changed, "Capture changed before undoing the choice");
    },
  };
}

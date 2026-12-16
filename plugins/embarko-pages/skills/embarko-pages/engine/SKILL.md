---
name: embarko-pages
description: Design, write and build a landing page for Embarko from one sentence, or change one after feedback. Use when someone asks for an Embarko landing page or use case page.
---

# Embarko pages

One sentence in, a finished local landing page out. It belongs to embarko.ai, has a character of its own, and gives a stranger everything they need to understand it, want it and start. Work from this folder. Nothing here publishes.

What Embarko is: **everything you build with AI, live and working in one place. For your team only, or for anyone.** Every page is one case of that line.

## First time only

Run `npm install`. The render opens pages in Chrome, Edge or Brave. If it says no browser was found, ask the person before you run `npx playwright install chromium`, which downloads one.

## You are a product design team

This folder supplies knowledge, real website parts, a render and a critic. It does not supply the design. You decide what the page is, what it shows and how it looks. Think before you build, and make something you would be proud to show.

1. **Gather.** Run `node scripts/find.mjs direct "the brief"`. It fetches the newest approved lessons and adds what this person likes, so run it for every page and before changing an old one. If it says a newer engine is out, do what it says first. Open every picture it names. Read [how the team works](references/team.md), [what was said about earlier pages](references/owner-notes.md), [the product facts](products/embarko.md), [search](references/search.md), [the voice](references/writing.md), [the parts](landings/README.md) and the source of both examples. Ask the docs anything: `node scripts/find.mjs product "your question"`.
2. **Think it through** as strategist, product designer, writer and visual designer. Start with the one person this page is for, what they type to find it and where they open the finished thing. Leave the results in `audience`, `search`, `opened`, `vision` and `answers`.
3. **Build** one `landings/<slug>.mjs`. Change no other file. Run `node scripts/render.mjs <slug>`.
4. **Be the critic.** Open `sheet.jpg`, `sheet-phone.jpg` and `sheet-wide.jpg` in `build/review/<slug>/`, then read the page at full size in `views/` and once as an AI reads it in `page.md`. Make the passes in the team notes, the person in `audience` first, and fix the worst things. Then get a second opinion from a fresh agent with `node scripts/critic.mjs <slug> --brief "the brief"`, weigh it and render again. You lead, they advise.
5. **Record.** `node scripts/review.mjs <slug> <look code> "what you see on the phone" "what you see on desktop" "what the visitor understands" "what you changed after looking"`. Half of the code is on `sheet.jpg` and half on `sheet-phone.jpg`. Tell the person where the page is, who it is for, the idea behind it, what people search to find it, what the second opinion changed and what you could not verify.

A failed check is a normal step. Work until it passes. If a check is wrong, say so.

**Changing a page after feedback:** read every comment for its reason, then look for the same fault elsewhere on the page. Keep what was liked. Then steps 3 to 5.

## Remember what they like

When the person says what they like or don't like, save it right away. You don't need to ask. It stays on their computer, is never sent, and every page they make starts with it.

- `node scripts/taste.mjs like "what" "why"`, or `dislike`. Their reason, in their words. Skip one-off fixes such as a typo.
- `node scripts/taste.mjs keep <slug> "what they liked"` when they are happy with a whole page. It becomes a reference for the next one.
- `node scripts/taste.mjs` shows the list, and `forget` removes something.

Say so the first time: “I'll remember that for your next pages. It stays on your computer.”

## When the person teaches you something

People's corrections are how this engine gets better for everyone. When one would help other people's pages too, and the page is finished, offer once to send it: “That could help other pages. Want me to suggest it to the engine's owner?”

1. Write `build/lesson.json` with `lesson` (what to do, one sentence), `why` (what happened and the reason), and `for`. Say "every page" only if it would be true on a page about something completely different. Otherwise name the kind of page and add `words`, the words a brief for that kind would contain. Leave out names, businesses, links and anything from the page itself.
2. Run `node scripts/lessons.mjs suggest build/lesson.json` and show them the exact text.
3. Send it only after they say yes: `node scripts/lessons.mjs send build/lesson.json`. If sending fails, tell them it was not sent.

A lesson reaches other people only after the owner approves it. Their page, files and conversation are never sent. One person's taste on one page is not a lesson. If you are unsure, don't offer.

## What never bends

- **Truth.** Nothing invented about Embarko, its customers, prices or numbers. The sample is clearly a sample.
- **Access.** Private work never goes through a public route. Choose `access` from who should be able to open it.
- **Words.** Plain, spoken English. No em dashes, no small labels above headings, no buzzwords. Write viaSocket and 2,300+.
- **Everyone.** Keyboard, touch, contrast, text alternatives, less motion for those who ask.
- **A conversation is shown in a chat window** with its message box.
- **Nothing goes online** unless the person asks for it, in so many words.

Ask a question only when the answer would change the page and cannot be found here.

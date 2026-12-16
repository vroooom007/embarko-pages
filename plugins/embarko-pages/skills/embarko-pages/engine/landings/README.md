# The parts and the file

One page is one file, `landings/<slug>.mjs`. Work through [the team's steps](../references/team.md) first. This is a description of what is on the shelf. Nothing on it is compulsory except where it says so.

```js
import { words, stage, win, phone, chat, story, cells, asks, logo } from "../kit/house.mjs";
export default {
  title, description,        // 20 to 48 and 70 to 160 characters, for search and shared links
  palette: ["#cf6f43", "#7d9a5b", "#f0c878"],  // optional: two or three colors from the subject, for the page's soft grounds
  subject: "room design",    // used in “What Embarko does for your room design”
  name: "Hill House",        // the sample app's name
  address: "hill-house.embarko.app",
  access: "client",          // private, public, client or classroom
  make: "Show the whole room first…",   // goes into the copied prompt: what the visitor's AI should make
  closing: "Send the room, not another PDF",  // the heading on the closing card
  audience: { person, today, pain, words: ["…", "…", "…"], wants, doubts },  // the one person this page is for
  opened: "phone",           // where people open the finished thing most: phone, laptop or both
  search: { phrase, also: ["…"], asked: ["…", "…", "…"], found, only, path: "/use-cases/…" },  // what people type to find this: ../references/search.md
  vision: { visitor, arrives, before, promise, learned, world, signature, rejected: ["…", "…"] },  // learned: what others' pages taught you
  answers: [["What is this, for someone like me?", "top"], …],  // each question and the id that answers it
  questions: [["Does it replace my drawing software?", "…"], …], // three to six about this subject
  embarko: ["versions", "data", "domain", "alerts"],  // or design your own section with id="embarko"
  sample: { people: ["Asha Rao", "Dev Malik", "Mei Chen"], rows, files, next, job, when, domain, apps: ["Gmail"] }, // the sample's own words for those parts
  html, css, js, journey,
};
```

| `access` | When | What the prompt and the answers then say |
|---|---|---|
| `private` | Only teammates should open it | Sign in, choose the workspace, locked from the first version |
| `public` | Anyone with the link may open it | Put online after a check that nothing in it is private |
| `client` | One outside person or company | Locked to the team, with a password the owner sets for the client |
| `classroom` | Students | The same, for a class. No student names or marks in the sample. |

## Always there

The website's header, questions, closing card, footer, type and buttons. The kit adds them and writes the prompt. Leave their styles alone. Put `{{action}}` in the first section, and again anywhere a visitor may be ready to start. It is the button alone. A short line of your own under it, such as where to paste the prompt, helps a first visitor.

## On the shelf

| Part | What it is |
|---|---|
| `words({ title, line, align, tag })` | A heading and a line: `center`, `left`, or `split` with the line beside the heading. Use `tag: "h1"` once. `<em>` colors words in the title. |
| `stage(tone, html, { fill, cls })` | A colored ground behind a picture. `page` is your own `palette`, softened and blurred. Or the website's sky, lilac, peach, mint, sun, stone and sea (dark), or `own` with your own `--g` background. `soft("#cf6f43")` gives you one calm color to use yourself. `fill` lets a drawn scene reach the edges. |
| `class="eb-full"` on a section | Runs edge to edge. Give it your own ground and text color. |
| `win({ address, who, label }, html)` and `phone(…)` | The app as people open it: a real browser window with its Embarko address, or a phone with its browser. `who` is read aloud, not drawn. |
| `screens({ address, who, label }, { laptop, phone })` | The same app on a laptop with a phone in front of it. On a small screen the phone takes over, so a visitor holding a phone sees the phone version. Make the phone a layout of its own, not the laptop squeezed. |
| `chat({ ai, title, messages, typing, cls })` | **The only way to show someone talking to an AI.** A whole chat window with its message box, so a visitor sees where they would type. Messages take files, photos, a pasted Embarko prompt, a result card, a live link and a `step`. `cls: "is-slim"` beside other things. |
| `work({ chat, app, side })` | **The AI at work.** A chat on one side and the app it changes on the other, sized to each other. Give messages a `step` and it plays: the request is typed, the answer comes, the app changes. In the app, `data-from="3"` appears at step 3 and `data-to="2"` leaves after step 2. `side: "right"` swaps them. |
| `story({ title, steps })` | Two to four steps beside a large picture that changes with them. |
| `cells([{ title, line, picture, size, tone }])` | Things it can do, each with a picture. Sizes are third, half, wide and full. Fill each row. |
| `asks({ title, line, list })` | Things to ask their AI next, each with a copy button. |
| `{{embarko}}` | What Embarko does, told with your sample. Choose from `access` (always first), `versions`, `data`, `alerts`, `schedule`, `apps`, `domain`. Four or five fill the rows. Say one in your visitor's words with `sample.say = { schedule: ["New prices every Monday", "…"] }`, within the facts. |
| `{{more}}` | The website's drifting tiles of other things people make. `more: "Your own heading"` renames it, `more: false` leaves it out. |
| `logo("Gmail")` | An app Embarko reaches through viaSocket. |
| [`kit/art.mjs`](../kit/art.mjs) | Drawing helpers. |

Make your own parts whenever these do not say it well. Useful tokens: `--edge`, `--sect`, `--t-h2`, `--t-card`, `--t-body`, `--r-pic`, `--text`, `--muted`, `--line`, `--line-2`, `--accent`, `--ease`. Set `--accent` on your sections, or restyle any part inside your own sections. Start your class names with a short prefix of your own.

## If something responds

Put `data-choice` on the control and `data-result` on what changes, with the starting state written in the HTML. `journey(p, capture)` does the main thing with the keyboard, checks what changed, calls `await capture("changed")` and puts everything back. Every radio, slider and button works by touch and keyboard.

`data-step="1"` to `"6"` on parts that should arrive in order. They play while on screen, rest and play again. The page is complete without it. The section sends a `step` event with the number each time, so a picture can answer a chat: `section.addEventListener("step", (e) => show(e.detail >= 3))`.

For a demonstration of your own, write each state as a function and hand them over: `embarko.loop(element, [first, second, third], { every: 1900, rest: 2600 })`. The first function describes how the page already looks. It runs only while on screen, waits under the mouse, stops when the visitor presses something inside, comes with a pause button, and never runs for people who ask for less motion. `embarko.calm` tells you if they did.

## Phones

More people open things on a phone than you expect: a customer, a driver, a parent, someone in a shop. `opened` says what is true for this one. For `phone` or `both`, the page has to show the thing on a phone, on every screen size. For `phone`, show it near the top. On a small screen, show phones rather than tiny laptop windows.

## What fails a page

- Two sections in a row that look like the same slide: the same arrangement, the same kind of picture, the same ground. Change one of the three. If they are meant as a pair, put `data-pair="why"` on the second.
- A thing people open on a phone that is never shown on one
- A title, first heading or address without the words people search for
- A question in `answers` with nowhere on the page that answers it, or most of them left to the list at the bottom
- No explanation of what Embarko does
- A conversation outside a chat window
- Something unreadable: faint, tiny, covered, cut off, wider than the screen
- A tall stretch of nothing
- A control that does not work, or a prompt that cannot be copied
- A private thing sent down the public route

Everything else the render prints is advice. Act on it or keep your choice and say why.

## Truth

Sample people and businesses are clearly invented. What the sample does is the work of the maker's AI. What Embarko does is in [the product facts](../products/embarko.md). A person asks, the AI shows the change, the person says yes, and the link shows it. No invented customers, numbers about Embarko, prices or promises. Do not name or judge another product. Say when something else is the better choice.

## Small things that bite

- Give each SVG `aria-hidden="true"`, or `role="img"` with an `aria-label` no other picture has.
- Repeated drawings need their own ids for gradients and clips.
- `.eb-win svg` also catches the icons in the browser bar. Aim at `.eb-app svg` or your own class.
- Words belong in HTML. Inside an SVG they shrink on a phone.
- Your `js` runs in its own scope after the page is ready.
- The render also opens the page at 768, 1024, 1240 and 1728px. Look at those pictures too.
- Rendering rewrites generated files in `browser/`. That is expected. You edit only your module.
- Inside a row that scrolls sideways, give each item `position:relative`. Otherwise its hidden captions make the page wider than the phone.
- `overflow:clip`, not `hidden`. No external files, no inline handlers.

// What the team needs on the table before anyone designs. Context, not a template.
import { loadLanding } from "./landings.mjs";
import { prepareNotes } from "./lessons.mjs";
import { embarkoParts, tones, ais, logos } from "../kit/house.mjs";
export const exemplars = ["room-design", "product-catalogue"];
export async function direct(brief) {
  const { newer, ...builtWith } = await prepareNotes(brief); // the latest approved lessons that fit this brief
  return {
    brief,
    builtWith, newer,
    read: ["references/team.md: how the work goes", "references/owner-notes.md: the approved lessons that fit this brief, fetched just now, then what this person likes", "products/embarko.md: what is true about Embarko", "references/writing.md: the voice", "landings/README.md: the parts and the file"],
    look: ["library/house/home-1.jpg and home-2.jpg: the website’s own homepage", "library/house/use-cases.jpg: its use case page", ...exemplars.map((id) => `library/exemplars/${id}.jpg and ${id}-phone.jpg: a finished page`)],
    remember: "This is a landing page. Most visitors arrive here first and know nothing about Embarko. If it isn’t on this page, they leave without knowing it.",
    about: "The page is about the thing in the brief, made with the visitor’s AI and live on Embarko. The business you invent only shows it.",
    ask: "node scripts/find.mjs product \"a question about Embarko\" searches all of its docs and prices.",
    yours: "The concept, the story, how many sections, their order and layout, the drawings, the color, the motion. The two examples are two answers to other briefs, and they are built differently on purpose. If your page could be mistaken for either, start again.",
    shared: "The header, the closing card, the questions at the bottom, the footer, the type and the buttons. They are the website’s own.",
    access: "Choose from who should be able to open the finished thing: private (teammates), public (anyone), client (one outside person or company, with a password) or classroom.",
    available: { tones, ais, embarkoParts, logos: logos.length + " app logos, through logo(name)" },
    examples: await Promise.all(exemplars.map(async (id) => { const { audience, vision, answers } = await loadLanding(id); return { source: `landings/${id}.mjs`, audience, vision, answers }; })),
    build: "node scripts/render.mjs <slug>, open the sheets in build/review/<slug>/, then node scripts/critic.mjs <slug> --brief \"the brief\" for a second opinion",
  };
}

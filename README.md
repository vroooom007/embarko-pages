<p align="center"><img src="pictures/cover.jpg" width="900" alt="A chat where someone asks for a landing page about product catalogues, and the finished page beside it"></p>

# Embarko Pages

Make a landing page for [Embarko](https://embarko.ai) from one sentence. Your AI works like a design team: it gets to know the visitor, finds out what they search for, writes, designs and checks. You get a draft on your computer. Nothing goes online by itself.

> Make an Embarko landing page for product catalogues. Shops keep theirs in a PDF and it's always out of date.

A full page takes a strong model about 15 to 30 minutes.

## Add it once

You need [Node](https://nodejs.org) 20 or newer, and Chrome, Edge or Brave.

**Claude Code**

```bash
claude plugin marketplace add vroooom007/embarko-pages
```

```bash
claude plugin install embarko-pages@embarko
```

**Codex**

```bash
codex plugin marketplace add vroooom007/embarko-pages
```

Then open Plugins and add Embarko Pages.

**Cursor**

A team admin imports this repository under Dashboard, Settings, Plugins.

**Any other AI that works with files on your computer**

Download this repository and tell your AI: "Read plugins/embarko-pages/skills/embarko-pages/SKILL.md and follow it."

So far it has been tried in Claude Code only.

## How it makes a page

1. **It meets the visitor.** One person, with a job, a bad day and doubts. Every heading is written for them.
2. **It finds out what people search.** The words they type, what already comes up and what nobody shows them yet.
3. **It designs, then looks at its own work** at seven screen sizes. It uses Embarko's real header, footer, type and buttons, and draws everything between them for this one page.
4. **It asks for a second opinion** from a fresh AI that didn't make the page.

It won't call a page finished while words are unreadable, two sections in a row look alike, something people use on a phone is never shown on one, or the title leaves out what people search for. Matters of taste are advice, and the AI decides.

When a page is approved for embarko.ai, it also prepares the schema, a plain copy for people's AIs, and the lines for `llms.txt` and the sitemap.

## How it gets better

<p align="center"><img src="pictures/how-it-learns.jpg" width="900" alt="Two paths from what you say to the next page. Your taste is saved on your computer. A lesson for everyone is sent only after you agree to the words, and the Embarko team decides."></p>

**For you.** It remembers what you like and don't like in `.embarko-pages` in your home folder, and starts your next page with it. That never leaves your computer. Ask it to show you the list or forget something.

**For everyone.** When a correction would help other people's pages, your AI offers to suggest it and shows you the exact words. If you say yes, it goes to the Embarko team. Only what they approve reaches [the lessons](lessons.json) that every new page starts with. Your pages and conversations are never sent. For now only invited teammates can suggest lessons.

A lesson is advice with a reason, for every page or for one kind of page. It can be taken back.

**The engine itself.** At the start of each page it looks here for a newer version and takes it. Pages you already made stay as they are.

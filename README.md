# Embarko pages

Make a landing page for [Embarko](https://embarko.ai) from one sentence, with your AI. It works out who the page is for, writes it, designs it, looks at it on a phone, a laptop and a large screen, and gives you a draft.

**You need** [Node](https://nodejs.org) 20 or newer and Chrome, Edge or Brave.

## Add it once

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

Then open Plugins and add Embarko pages.

**Cursor**

A team admin imports this repository under Dashboard, Settings, Plugins. Or use the next way.

**Any other AI that works with files on your computer**

Download this repository and tell your AI: “Read plugins/embarko-pages/skills/embarko-pages/SKILL.md and follow it.”

So far it has only been tried in Claude Code.

## Use it

> Make an Embarko landing page for product catalogues. Businesses that sell things keep their catalogue in a PDF and it is always out of date.

Then say what you like and don't like. It changes the page. Nothing is put online.

## How it gets better

Every page starts by fetching [the approved lessons](lessons.json), so a new one reaches you without an update. When you correct something that could help other pages, your AI offers to suggest it and shows you the exact words first. Nothing is sent unless you say yes, and your pages and conversations are never sent. The owner reads each suggestion before anyone else gets it. For now only invited teammates can send them.

A lesson can apply to every page or to one kind of page. It is advice with a reason, not a rule.

New parts and checks arrive as plugin updates. In Claude Code you can turn on automatic updates for this plugin under `/plugin`, Marketplaces.

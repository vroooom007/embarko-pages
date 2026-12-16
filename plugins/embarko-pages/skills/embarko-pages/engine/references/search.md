# Found by people, understood by their AI

A page nobody finds helps nobody. Do this before you design, because it decides what the page is about. The method comes from [SuperSEO skills](https://github.com/inhouseseo/superseo-skills) (Apache 2.0), shortened for pages like ours. If those skills are installed, use `page-audit` on the finished page too.

## Before you design

1. **Name the phrase.** The few words most people would type for this. Say it out loud as your person. “Product catalogue”, not “live catalogue experience”. Note other ways people say it.
2. **Look at what comes up.** Search the phrase. Open the top three and read them whole. What kind of pages are they: guides, templates, tools? That is what people expect to find. If almost all are long guides, a landing page will struggle for this phrase. Choose a nearer one, such as “make a product catalogue with AI”. If you cannot search or a page will not open, say so in your report. Never guess what a page says.
3. **Collect the questions** people ask about it, word for word, from the results and from forums. These belong in `search.asked`, in `answers` and in the headings.
4. **Find the gap.** What do all three explain? Your visitor expects it too. What do none of them show? Usually the thing itself, working. That is your reason to exist, and it leads the page. A page that repeats the top results gives nobody a reason to show it.
5. **Use the trade's own words.** A florist says stems, buckets and wholesale. Real verbs and nouns tell a reader, and a search engine, that this page knows the job.

Never copy their words, pictures or layout, and never name them.

```js
search: {
  phrase: "product catalogue",
  also: ["online catalogue", "price list"],
  asked: ["How do I keep prices up to date in my catalogue?", "…", "…"],
  found: "What the pages at the top already give.",
  only: "What this page gives that they do not.",
  path: "/use-cases/product-catalogue",   // the phrase is in it
},
```

## What matters, most first

1. **The title, the first heading, the address and the words on the page.** Put the phrase in each, where it reads naturally. Where it stands in the title does not matter. Whether someone wants to click it does.
2. **Section headings** that use the words people use, and **links whose words say where they go.** Link from a sentence to one or two Embarko pages a reader would want next: [how private apps work](https://embarko.ai/docs/lock), [the prices](https://embarko.ai/pricing), [use cases](https://embarko.ai/use-cases).
3. Alt text and labels.
4. Schema, the description and the files for AIs do not lift a page in search. They help it look right in results and be read correctly. The engine makes them for you.

Write for the person. Never repeat a phrase to please a machine, never hide text, never write a question nobody asks.

## Answers an AI can quote

People ask their AI instead of searching. It quotes sentences that make sense alone. So answer the page's main question in one or two plain sentences near the top, with the names in them: “Your AI makes the catalogue from your photos and price list, and Embarko keeps it live at one link.” Say who can open it, what it costs and when something else is the better choice. Facts come from [the product facts](../products/embarko.md) and the docs.

## What the engine makes

Every render writes `build/review/<slug>/page.md`, the page as an AI reads it. **Read it once.** If it makes no sense without the pictures, the page leans on them too much.

When the owner approves a page for embarko.ai:

```bash
node scripts/release.mjs <slug> --origin https://embarko.ai --path /use-cases/product-catalogue --approved-by "Name"
```

That prepares a folder and sends nothing. In it: the page with its address and linked schema (the page, where it sits, Embarko, and the questions visitors can see), `page.md`, a picture for shared links, and the lines to add to the site's own `sitemap.xml` and `llms.txt`. `release.json` lists what the website's team does with them. Until then every page tells search engines to stay away, because it is a draft.

Nobody can promise a place in search results. A good page still needs links to it and time.

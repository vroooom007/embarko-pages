// One metadata contract for every generated page. Previews are never indexable.
// Production tags need an explicit, approved release. See scripts/release.mjs.
const esc = (v) => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
// JSON inside a script element. Stops a value from closing the element.
const json = (v) =>
  JSON.stringify(v).replace(
    /[<>&]/g,
    (c) => "\\u00" + c.charCodeAt(0).toString(16).padStart(2, "0"),
  );
export function checkRelease(release) {
  if (!release) return null;
  const { origin, path, approvedBy } = release;
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.origin !== origin || /localhost|127\.|\.local$|\.test$/.test(url.hostname))
    throw Error("A release needs a public https origin, such as https://embarko.ai");
  if (!/^\/[a-z0-9][a-z0-9/-]*[a-z0-9]$/.test(path)) throw Error("A release needs a clean lowercase path, such as /for/cue-sheets");
  if (!approvedBy?.trim()) throw Error("A release needs the name of the person who approved it");
  return { url: origin + path, origin };
}
// What the page is, in the words machines share. Only things a visitor can also see. Embarko keeps the one id its own site uses.
const plain = (html) => html.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();
export function record({ title, description, questions, search, name }, { url, origin }) {
  const org = { "@id": origin + "/#organization" }, steps = new URL(url).pathname.split("/").filter(Boolean);
  const crumbs = [["Embarko", origin + "/"], ...(steps.length > 1 ? [["Use cases", `${origin}/${steps[0]}`]] : []), [name ?? title.replace(/ \| Embarko$/, ""), url]];
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": url + "#page", url, name: title, description, inLanguage: "en", isPartOf: { "@type": "WebSite", "@id": origin + "/#website", name: "Embarko", url: origin + "/", publisher: org }, about: { "@type": "Thing", name: search?.phrase ?? name ?? title }, mentions: { "@type": "SoftwareApplication", name: "Embarko", url: origin, applicationCategory: "BusinessApplication", operatingSystem: "Web", publisher: org }, primaryImageOfPage: { "@type": "ImageObject", url: url + "/social.jpg", width: 1200, height: 630 }, breadcrumb: { "@id": url + "#where" } },
    { "@type": "Organization", ...org, name: "Embarko", url: origin },
    { "@type": "BreadcrumbList", "@id": url + "#where", itemListElement: crumbs.map(([n, item], i) => ({ "@type": "ListItem", position: i + 1, name: n, item })) },
    ...(questions?.length ? [{ "@type": "FAQPage", "@id": url + "#questions", isPartOf: { "@id": url + "#page" }, mainEntity: questions.map(([q, a]) => ({ "@type": "Question", name: plain(q), acceptedAnswer: { "@type": "Answer", text: plain(a) } })) }] : []),
  ] };
}
export function metadata({ title, description, questions, search, name }, release) {
  const live = checkRelease(release);
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    live ? '<meta name="robots" content="index,follow,max-image-preview:large">' : '<meta name="robots" content="noindex,nofollow">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Embarko">',
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta name="twitter:card" content="${live ? "summary_large_image" : "summary"}">`,
  ];
  if (live)
    tags.push(
      `<link rel="canonical" href="${esc(live.url)}">`,
      `<meta property="og:url" content="${esc(live.url)}">`,
      `<meta property="og:image" content="${esc(live.url)}/social.jpg">`,
      '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
`<link rel="alternate" type="text/markdown" title="This page for your AI" href="${esc(live.url)}.md">`,
      `<script type="application/ld+json">${json(record({ title, description, questions, search, name }, live))}</script>`,
    );
  return `<!-- meta -->\n${tags.join("\n")}\n<!-- /meta -->`;
}

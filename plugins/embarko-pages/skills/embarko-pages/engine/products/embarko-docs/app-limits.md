---
topic: app-limits
connector: "Nothing to call: it is a fact you tell the person"
api: "Nothing to call. The deploy reply of a temporary app says so in next, with this page as links.limits"
needs_human: "Only the person can keep the app (see claim) or upgrade"
---

[← Guide home](https://embarko.ai/docs)

# Limits on temporary and free apps

**On this page:** Over HTTP, Good to know, Errors, What to tell the person

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites)

A temporary app (not yet kept) and an app on the free plan run with limited CPU. Most small sites and tools never notice. A page that does a lot of work, or a busy app, can be slow. Keeping a temporary app raises the limit, and upgrading raises it further. Tell the person plainly and offer both.

**Connector:** Nothing to call: it is a fact you tell the person

**Done when:** You told the person about the limit when it mattered (the app is slow or heavy, or they asked) and offered to keep the app and to upgrade.

**Over HTTP**

1. When the deploy reply for a temporary app says it runs with limited CPU (next, with links.limits), tell the person once, in one or two plain sentences, with the live link.
2. If the app is slow, check the logs first (see logs): a crash or a bug is not the limit. Only when the app is temporary or on the free plan, and it is heavy work (big pages, long requests, lots of visitors at once), say it may be the limit.
3. Offer both ways to raise it: keep the app (see claim), and upgrade. Use the word "upgrade", never a plan name. For a kept app on the free plan the person upgrades at https://embarko.ai/app/billing.
4. Do not promise a number. Do not deploy the same app under another name to get round the limit.

**Good to know**

- It limits how much work the app can do at once. Visitors, storage and deploys have their own limits (see claim and errors).
- A site made only of files (no server code) is not affected. A server app is.
- Keeping a temporary app raises the limit; upgrading raises it further. The app keeps its link either way.
- The app owner sees a short note about this on the app page in the dashboard (free apps), and a link to this page in the badge on temporary and free apps.
- Paid apps are not limited this way.

**Errors**

| Code | Status | Retry | What to do |
| --- | --- | --- | --- |

**What to tell the person**

- temporary: "Your app is live: {link}. While it is temporary it runs with limited CPU, so heavy pages can be slow. Keeping it raises that, and upgrading raises it further: https://embarko.ai/app/billing. Want me to keep it?"
- free: "This app runs with limited CPU, so heavy pages can be slow. Upgrade to raise it: https://embarko.ai/app/billing"

**Next:** Tell the person once, offer to keep the app and to upgrade, and go on.

**Related:** [claim](https://embarko.ai/docs/claim) · [logs](https://embarko.ai/docs/logs) · [errors](https://embarko.ai/docs/errors)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
---
topic: analytics
connector: "read_app · action \"analytics\""
api: "GET https://ship.embarko.ai/api/apps/{app-name}/analytics?range=7d"
requires: [claim]
---

[← Guide home](https://embarko.ai/docs)

# How is it doing?

**On this page:** With the connector, Over HTTP, Errors, What to tell the person

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites) Needs first: [claim](https://embarko.ai/docs/claim) (over HTTP only).

Requests, errors and resource use for a time range.

**Connector:** read_app · action "analytics"

**Done when:** You told the person how it is doing in one sentence.

**With the connector**

1. Call read_app { action: "analytics", appName, range: "7d" }. range is 24h, 7d, 30d, 90d or all.

**Over HTTP**

1. GET https://ship.embarko.ai/api/apps/{app-name}/analytics?range=7d with the token.

**Errors**

| Code | Status | Retry | What to do |
| --- | --- | --- | --- |
| `(unavailable)` | 503 | Once | Retry once after 2 seconds. Still 503: analytics is down right now, which does not mean zero visitors. Say that, and offer to check later. |

**What to tell the person**

- summary: "About 1,200 visits this week, no errors. It's running comfortably."

**Next:** Summarise in the person's terms, not raw numbers.

**Related:** [status](https://embarko.ai/docs/status)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
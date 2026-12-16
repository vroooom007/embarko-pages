---
topic: resume
connector: "read_app · status, deployments, env_vars, domains"
api: "The GET calls below, with the app's token"
needs_human: "The app name, if you do not have it, and their Embarko key if it is claimed and you have no connector."
---

[← Guide home](https://embarko.ai/docs)

# Pick up an existing app

**On this page:** With the connector, Over HTTP, Errors

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites)

Before changing an app you did not just deploy, read its actual state. Do not rely on what a previous conversation said. Through the connector you see every app in the person's account, including ones deployed in other chats.

**Connector:** read_app · status, deployments, env_vars, domains

**Done when:** You can say in one sentence whether it is live, whether it is permanent, what changed last, and what it is missing.

**With the connector**

1. Call read_app with action "status", then "deployments", "env_vars" and "domains" for the same appName.

**Over HTTP**

1. An "appId" in the app's embarko.json says which app this code is, even if the person has renamed it since. The next deploy reply gives its current name (app.name); use that name in the calls below.
2. Start here for a kept app: GET https://ship.embarko.ai/api/apps/{app-name}/context with the Embarko key. One reply with what the app is, what was done last, its state, and what needs the person (see context.md). The calls below are the detail behind it. A temporary app has no context: use status.
3. Is it live, failed, or temporary (app.expiresAt)? GET https://ship.embarko.ai/apps/{app-name}/status
4. The last deploys, their versions, and which agent made each: GET https://ship.embarko.ai/api/apps/{app-name}/deployments
5. Which secrets are set (names only): GET https://ship.embarko.ai/api/apps/{app-name}/env-vars
6. Any custom domain and its state: GET https://ship.embarko.ai/api/apps/{app-name}/domains
7. Whether it is listed on Showcase: GET https://ship.embarko.ai/api/public/showcase/apps/{app-name}

**Errors**

| Code | Status | Retry | What to do |
| --- | --- | --- | --- |
| `not_found` | 404 | No | Wrong name, or it is claimed and you sent no token. Ask the person for their Embarko key, or use the connector. |

**Next:** Read the state, then carry on with what the person asked.

**Related:** [context](https://embarko.ai/docs/context) · [status](https://embarko.ai/docs/status) · [claim](https://embarko.ai/docs/claim)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
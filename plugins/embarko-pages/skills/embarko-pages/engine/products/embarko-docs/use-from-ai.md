---
topic: use-from-ai
connector: "Not yet: use the HTTP calls with the app's token"
api: "viaSocket, signed in as the person"
needs_human: Signing in to viaSocket once.
---

[← Guide home](https://embarko.ai/docs)

# Use an app from Claude or ChatGPT

**On this page:** Over HTTP, Limits, What to tell the person

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites)

People use the app from Claude, ChatGPT and other AI clients by adding one address. viaSocket hosts the MCP server for the app's API, with the app's sign-in; the app writes no MCP code. The person makes it in their own viaSocket account, so it does not need the app's INTEGRATIONS_* keys. It runs on viaSocket. To the person, name the outcome, not viaSocket.

**Connector:** Not yet: use the HTTP calls with the app's token

**Done when:** Every call was tested once, and the person was told what the app can now do.

**Over HTTP**

1. Download https://flow.viasocket.com/documentation/skill.md and read it whole. It is viaSocket's own guide, always current; never work from memory of it.
2. For the app as a tool for any AI: open https://viasocket.com/docs/skill/mcp.md and follow it whole.
3. For tools each user makes for AI agents they build inside the app: open https://viasocket.com/docs/skill/mcp-users.md and follow it whole.
4. This one is made in the person's own viaSocket account, which the skill signs you in to. Embarko's INTEGRATIONS_* keys are not used.
5. Test every call once, then tell the person what they can now do, in one or two plain sentences.

**Limits**

- It lives in the person's own viaSocket account, not in the Embarko workspace.

**What to tell the person**

- offer: "I can make your app usable from Claude and ChatGPT, so people can just ask for things."
- done: "Done: add {address} in Claude or ChatGPT, and you can use your app by asking."

**Next:** Read https://flow.viasocket.com/documentation/skill.md, then https://viasocket.com/docs/skill/mcp.md.

**Related:** [integrations](https://embarko.ai/docs/integrations)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
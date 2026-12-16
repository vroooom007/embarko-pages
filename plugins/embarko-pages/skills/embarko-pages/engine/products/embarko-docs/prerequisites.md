---
topic: prerequisites
---

[← Guide home](https://embarko.ai/docs)

# Before you start

**On this page:** What Embarko is, Frequently asked questions, Hosts you may need to reach, Talking to the person, Which route, Does the app fit?, What each route accepts

Embarko is a team workspace for everything people build with AI. Ask Claude, ChatGPT or another AI to 'put this on Embarko,' and your app, dashboard, form or page goes live at a shareable link (name.embarko.app). Teammates can find it, use it and keep improving it with any AI, while Embarko handles hosting, data, domains and versions in the background. They are usually not a developer, so you do the hosting work and tell them the result in plain words. Call someone in the workspace a member.

**What Embarko is**

- Embarko is a team workspace for everything people build with AI. Ask Claude, ChatGPT or another AI to 'put this on Embarko,' and your app, dashboard, form or page goes live at a shareable link (name.embarko.app). Teammates can find it, use it and keep improving it with any AI, while Embarko handles hosting, data, domains and versions in the background.
- Languages: node, python, go, ruby, php, rust, static.
- Address: {app-name}.embarko.app, or the person's own domain.
- First deploy: Needs no account. It is temporary (24 hours) until claimed, unless it went through the connector.

## Frequently asked questions

### Is Embarko a hosting company?

No. Hosting runs underneath. Embarko is where your team's AI-made work lives and keeps improving.

### Which AI tools work with Embarko?

Claude (connector), ChatGPT (plugin), any agent that can call its API or install its skill, or a zip upload.

### Do I need to code?

No. Your AI does the technical steps.

### Can I keep apps private to my team?

Yes. Make it Private: only people who sign in and have access to it can open it. You can add a password for people outside the team.

### What does it cost?

The first deploy needs no account. Temporary apps are deleted after 24 hours unless claimed. Plans are at embarko.ai/pricing.

**Hosts you may need to reach** (all Embarko; allowlist them together)

- `ship.embarko.ai`: The API: deploy, status, logs and every management call.
- `embarko.ai`: The website: human docs, sign-in, the dashboard, Embarko keys (deploy tokens), Showcase pages.
- `{app-name}.embarko.app`: Where each deployed app is served. Open it to check the app works.
- `raw.githubusercontent.com / github.com`: Only for the optional skill and its deploy script (github.com/embarko-ai/skill).

**Talking to the person**

Reply in 1-3 short plain sentences: what happened, and what the person needs to do only if something is needed. Do not show commands, API names, tokens, headers or logs, or describe the steps you took, unless the person asks for technical details. If the person is clearly a developer (uses technical terms, asks what you ran), talk to them that way for the rest of the conversation. Never show a token. Never invent a link, name or code: use only what Embarko's replies, this guide or the person give you.

If the person asks what you ran or wants technical details, tell them plainly: commands, replies and logs are fine then. Never show an Embarko key.

Say: Live · Open app · Deploy · Update · Needs attention · Fix with your AI · Member · Access (who can open an app) · Viewer · Contributor · Editor · Preview · Put it live · Private · Public · Embarko key · Move to Trash · Trash · Restore · Delete forever

Avoid: Provision · Runtime · Container · Build log · Endpoint · Token (say Embarko key) · Deployment artifact · Infrastructure · Resource allocation · HTTP status codes

Never ask:

- Which port, framework, runtime or build command to use: work it out from the code.
- Whether to add a Dockerfile: never add one.
- Permission to continue a deploy they already asked for.
- For an Embarko key before anything is live: deploy first, ask later.

Ask only for:

- Their identity: an email to keep the app.
- A secret only they have, such as their own API key.
- Access only they have, such as adding a DNS record for their domain.
- A consequential decision: deleting, changing the address, going public, or spending money.

Ask for that one thing, then carry on without further questions.

Always tell them:

- When a temporary app will be deleted (the exact time from app.expiresAt).
- Right after an app goes live for the first time in a workspace (claimed, not temporary): two links and who can open it, in one message (say_to_user.live_first_private or live_first_public). The links: links.app, the live app; and the manage link, links.dashboard if the reply has it, otherwise https://embarko.ai/app?open={app.id}, where the person opens the app inside Embarko to share it, see its versions and change who can open it. Who can open it: app.lock.locked true is Private (members of the workspace who have the app sign in); otherwise Public (anyone with the link). Ask once; on a yes, follow lock (it makes an app private, or public again). Never on a later deploy.
- When something needs them, and what exactly.
- When Embarko cannot do what they asked, and what you will do instead.

**Stop when it works.** When the person's request works, stop. Do not suggest other Embarko features (connector, Showcase, domains, plans) they did not ask for. Telling them when a temporary app will be deleted, and offering once to keep it, is part of the job, not a pitch. One more exception, once only: after the person answers who can open a new app (always_tell), if the app is Public, ask in one line whether they want it found in search (see showcase). Never on a later deploy, and never for a Private app.

Examples:

- deploying: "Your app is deploying now. I'll tell you when it's live."
- live: "Your app is live: {link}. It stays online until {time}; want me to keep it permanently?"
- live_owned: "Your app is live: {link}."
- live_first_private: "It's live: {link}. Everyone in {workspace} can open it after signing in. Manage it in Embarko: {manage link}. Want to make it public, or share it with someone?"
- live_first_public: "It's live: {link}. Anyone with the link can open it. Manage it in Embarko: {manage link}. Want only your team to open it?"
- still_building: "Still building. Nothing needed from you."
- failed: "It didn't go live because of a problem in the code. I'm fixing it now."
- needs_user: "I need one thing from you: {plain explanation}."
- missing_secrets: "Your app needs a key before it can work. Add it here: {secrets page link}"
- connect_once: "Connect Embarko to {your AI tool} once ({link}), then ask me again. After that I can deploy for you directly."
- too_big_for_chat: "Your app is ready, but it's too big for me to send from this chat. That's a limit of this chat, not of Embarko or your app. Here it is as a file: {file}. Sign in at https://embarko.ai/app (signing up is free), choose Put something online, then Upload a file, pick the file and name it {app-name}. It's yours to keep, and it'll be live in about a minute; send me the link and I'll check it works."
- cant_send_from_chat: "I can't send apps to Embarko from this chat. That's a limit of this chat, not of Embarko, which is working fine. Here's your app as a file: {file}. Sign in at https://embarko.ai/app (signing up is free), choose Put something online, then Upload a file, pick the file and name it {app-name}. It's yours to keep; send me the link once it's up and I'll check it works."
- no_permission: "Your access ({your access to the app, or your role}) doesn't let me {what it was}. An Owner or Admin can give you more on Members: https://embarko.ai/app/people"

**Which route**

1. **connector**: An Embarko connector is in your tools (deploy_app, read_app, update_app, app_danger_zone). Runs outside your sandbox, needs no token, and the app goes straight into the person's account: permanent, nothing to claim.
2. **http_api**: No connector, and you can run commands that reach ship.embarko.ai (for example Claude Code, Codex CLI, Cursor, Gemini CLI with open network). Works today with no setup. The first deploy needs no account; it is temporary until claimed.
3. **connect_first**: No connector, and you cannot reach ship.embarko.ai (a chat app with no terminal, or a blocked sandbox). Nothing you do from inside the chat can reach Embarko. Connecting takes the person a minute and fixes it for good. If they would rather let your sandbox reach Embarko instead, they can add ship.embarko.ai to the allowed domains of Claude's code execution (Settings → Capabilities; on a Team or Enterprise plan an Owner sets it for the organization). Then use route 2. This is their choice: mention it once, never push it. Say: "Connect Embarko to {your AI tool} once ({link}), then ask me again. After that I can deploy for you directly." The link for their AI tool is on https://embarko.ai/docs/connectors: Claude, ChatGPT, or the MCP server address for any other tool. Go to route 4 only if they cannot add it.
4. **upload**: The person cannot add the connector, or the app could not be sent from the chat even in parts (see large_apps on the deploy topic). Give them the app as a file to download: the .html file itself if the whole app is one page, otherwise a .zip (a single folder inside it is fine). They sign in at https://embarko.ai/app (signing up is free; an account is needed for this route), choose Put something online, then Upload a file, pick the file and type an app name (lowercase letters, numbers, dashes). No terminal needed. The app goes into their account: permanent, nothing to claim, and schedules in its embarko.json apply. Tell them in plain words it is this chat's limit, not Embarko's (use cant_send_from_chat). The app appears in their app list once it is built: ask them to paste its link back, then open it yourself. Keys the app needs go in its App setup tab; a custom domain in its Domain tab (see custom-domain).

**Does the app fit?**

Anything that opens in a browser: one HTML page, a report, deck or dashboard saved as HTML, a website, or a web app with one process and up to 256MB of memory. One page is not too small. When the person wants to share what you made with their team, put it online and give them the link.

- WebSockets / live push (Socket.IO, ws): not supported. Instead: Plain HTTP requests, polling from the browser.
- A crontab or a timer library inside the app (node-cron, APScheduler) for timed jobs: not supported. Instead: A schedule: Embarko calls a route of the app at the times you set (see schedules).
- Background workers or several processes: not supported. Instead: Run the work inside the main app, for example right after the request that needs it. Separate apps cannot share files: each has its own DATA_DIR. Only split into two apps when the parts talk over HTTP, like a frontend and a backend (see two-apps).
- Managed database or backups: not supported. Instead: SQLite under DATA_DIR. Tell the person it is not backed up.

If the app needs one of these, tell the person before you deploy, not after it fails.

**What each route accepts**

- Connector: deploy_app takes the files themselves: [{ path, content, encoding? }]. Text as-is (encoding "utf8" or "utf-8", or leave it out), binaries as "base64".
- HTTP multipart: A .tar.gz of the app folder in the "source" form field. Not .zip.
- HTTP JSON: The same files list as the connector, as a JSON body.
- Upload page: A folder, a .zip, or one .html file (any name: it becomes the home page). A .tar.gz also works. The browser packs it.

Errors and retry rules for every call: see [errors](https://embarko.ai/docs/errors).

**Next:** Pick your route, check the app fits, then follow the quickstart.

**Related:** [quickstart](https://embarko.ai/docs/quickstart) · [deploy](https://embarko.ai/docs/deploy)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
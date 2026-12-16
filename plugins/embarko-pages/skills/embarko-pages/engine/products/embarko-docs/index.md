# Embarko

> Embarko is a team workspace for everything people build with AI. Ask Claude, ChatGPT or another AI to 'put this on Embarko,' and your app, dashboard, form or page goes live at a shareable link (name.embarko.app). Teammates can find it, use it and keep improving it with any AI, while Embarko handles hosting, data, domains and versions in the background. The person asking is usually not a developer: reply in plain words.

Start with the quickstart: https://embarko.ai/docs/quickstart.md. Open one topic at a time; the rules for talking to the person are in https://embarko.ai/docs/prerequisites.md.

## When to use

- Share something an AI just made with a team: put a page, report, deck or dashboard online and send the link. One HTML file is enough.
- Put an app or website an AI just built online at a shareable link.
- Update a live app after changing its code.
- Try a change on a preview beside live; someone with Can edit puts it live after checking it.
- Find out why an app is down and fix it.
- Use the person's own domain for their app.
- Run a job in the app at set times, such as a daily report: list the schedule in the app's embarko.json and deploy.
- Show the app in a public gallery or at a hackathon.
- Not for: WebSockets; Background workers or several processes per app; Managed databases; Backups.

## API, MCP server and skill

- API reference (OpenAPI 3.1): https://embarko.ai/openapi.json. Base URL https://ship.embarko.ai. The first deploy needs no account.
- MCP server: https://mcp.embarko.ai/mcp (OAuth sign-in by the person). Works in any tool that can add an MCP server. How to add it: https://embarko.ai/docs/connectors.md
- Agent skill (CLI install): `npx skills add embarko-ai/skill --skill embarko-deploy -g`
- Pricing: https://embarko.ai/pricing.md

## 1. Start

- [Before you start](https://embarko.ai/docs/prerequisites.md): What Embarko is, who you are talking to, how to reply, which hosts to reach, which route to use, and whether the app fits
- [Connect Embarko to an AI tool](https://embarko.ai/docs/connectors.md): The link that adds the Embarko connector to each AI tool, and what to do when the person cannot add it

## 2. Quickstart

- [Quickstart](https://embarko.ai/docs/quickstart.md): Deploy, keep it, manage it, store its files, connect other apps, showcase it: one short page

## 3. Deploy

- [Requirements, options and errors](https://embarko.ai/docs/deploy.md): What an app needs to run, every deploy option and reply, polling, and every error
- [Errors and retries](https://embarko.ai/docs/errors.md): Every deploy error code, what to do, and when to retry
- [Bring an existing app to Embarko](https://embarko.ai/docs/bring.md): Moving an app or website that already lives somewhere else, without breaking the one that is live
- [Static websites](https://embarko.ai/docs/static-sites.md): Plain websites: live in seconds, with no server, logs or env vars
- [Saving data](https://embarko.ai/docs/data.md): Where to keep data so it survives a redeploy: DATA_DIR and SQLite
- [The embarko.json file](https://embarko.ai/docs/embarko-json.md): The optional settings file in the app's top folder: what goes in it, its rules, and its errors and warnings
- [Frontend and backend](https://embarko.ai/docs/two-apps.md): A separate frontend and backend (or API), deployed as two apps that talk over HTTP; a private (locked) app next to a public one, such as a staff admin page for a customer site or a webhook receiver
- [Private apps (App Lock)](https://embarko.ai/docs/lock.md): Making an app private so only the workspace's members can open it, with an optional password for others. The sign-in for a team's own tools, instead of building a login, and how the app learns who signed in. Not for customers or the public

## 4. Claim

- [Keep a temporary app](https://embarko.ai/docs/claim.md): The 24-hour deletion, getting an Embarko key (the deploy token) to make the app permanent, and which apps a key reaches
- [Limits on temporary and free apps](https://embarko.ai/docs/app-limits.md): Why a temporary or free app can be slower than a kept, paid one, and what to tell the person

## 5. Manage

- [Pick up an existing app](https://embarko.ai/docs/resume.md): Working out where an app stands when another agent or conversation started it
- [Where an app stands, in one call](https://embarko.ai/docs/context.md): Reading an app's whole picture before you change it: what it is, what was done last, its state, and what only a person can do
- [Is it live?](https://embarko.ai/docs/status.md): Checking whether an app is live, what each status means, and how long to wait
- [Logs](https://embarko.ai/docs/logs.md): Reading why a build failed or an app crashed
- [Crash alerts](https://embarko.ai/docs/alerts.md): Who is told when an app goes down or keeps crashing, changing where alerts go, and reading past outages
- [Secrets and settings](https://embarko.ai/docs/env-vars.md): API keys, secrets and config for a server app
- [Run something on a timer](https://embarko.ai/docs/schedules.md): Daily reports, nightly clean-ups and reminders: Embarko calls a route of the app at the times you set
- [Own domain](https://embarko.ai/docs/custom-domain.md): Using the person's own domain, including the DNS step they have to do
- [Undo a bad update](https://embarko.ai/docs/rollback.md): Putting an earlier working version back, without a rebuild
- [Get the latest code](https://embarko.ai/docs/source.md): Finding an app from its address (like workflow.in) and getting the code that is live (or of an earlier version), as a download or read file by file in the chat, before you change an app someone else deployed, and keeping track of which live version your code is made from
- [Work on a preview](https://embarko.ai/docs/previews.md): Trying a change on an app at its own address, beside the live app, and putting it live
- [How is it doing?](https://embarko.ai/docs/analytics.md): Traffic, errors and memory use, summed up for the person
- [Teammates and roles](https://embarko.ai/docs/team.md): Who in a workspace can do what, and how the person gives a teammate access
- [Change the web address](https://embarko.ai/docs/rename.md): Moving the app to a new {name}.embarko.app address
- [Move an app to another workspace](https://embarko.ai/docs/move.md): Handing an app to another workspace the person is in
- [Move an app to the Trash, or restore it](https://embarko.ai/docs/trash.md): Taking an app offline and off the list for 30 days, with a way back
- [Delete an app forever](https://embarko.ai/docs/delete.md): Removing an app forever, with no way back, from the Trash

## 6. Connect apps and AI

- [Connect other apps](https://embarko.ai/docs/integrations.md): Letting an app's users connect Slack, Google Sheets, a CRM and the like, and build flows, inside the app
- [Add AI to an app](https://embarko.ai/docs/ai.md): An assistant people talk to, or AI behind a feature (classify, draft, decide), on any model, with no model account or key
- [Give an app's AI a memory](https://embarko.ai/docs/ai-memory.md): Long-term memory for the app's AI: each user's facts, rules and corrections, kept across sessions, which the user can see and delete
- [Add automations to an app](https://embarko.ai/docs/automations.md): Workflows on a schedule or when something happens, for each of the app's users or for the team itself, run and retried with a history
- [Send WhatsApp, SMS and email from an app](https://embarko.ai/docs/messages.md): Sending WhatsApp messages, text messages and email from the app, to its users or the team
- [Use your own database from an app](https://embarko.ai/docs/own-database.md): Reading and writing a database the team already has (MongoDB, MySQL, PostgreSQL and the like), reached securely, without putting its password in the app
- [Use an app from Claude or ChatGPT](https://embarko.ai/docs/use-from-ai.md): Making the app a tool people use from Claude, ChatGPT and other AI clients, with the app's own sign-in, through an MCP server viaSocket hosts
- [Read the web from an app](https://embarko.ai/docs/web-reading.md): Scraping a page, crawling a site, or letting the app's AI browse, without a scraper of the app's own

## 7. File storage

- [File storage](https://embarko.ai/docs/files.md): Uploading files (images, PDFs, exports) and getting a public link for each, from you or from the running app

## 8. Showcase

- [List it on Showcase](https://embarko.ai/docs/showcase.md): The public gallery of AI-built apps, and event pages
- [Make or change a showcase page](https://embarko.ai/docs/showcase-pages.md): An event page on Showcase: its name, intro, HTML content and approval setting

## 9. Feedback

- [Report a problem or request a feature](https://embarko.ai/docs/feedback.md): Telling the Embarko team about a bug, a missing feature or wrong docs

## Guides for people

- [Guides](https://embarko.ai/guides/llms.txt): how to put an AI-built app online from each AI tool, and how Embarko compares with other hosts and services. Each guide is also plain markdown at https://embarko.ai/guides/<slug>/llms.txt.

## Machine-readable

- [Agent manifest](https://embarko.ai/.well-known/agent.json)
- [API catalog](https://embarko.ai/.well-known/api-catalog)
- [OpenAPI](https://embarko.ai/openapi.json)
- [Pricing](https://embarko.ai/pricing.md)

## Security, data and policies

Region selection is not available and the region an app runs in is not guaranteed. Do not tell the person which country their app or its data is in; if data residency matters, point them at the DPA before they deploy.

- [Security](https://embarko.ai/security)
- [Data processing agreement](https://embarko.ai/dpa)
- [Privacy](https://embarko.ai/privacy)
- [Terms](https://embarko.ai/terms): hosting content the person has no right to publish, mining, proxying and load generation are not allowed.
- [Status](https://embarko.ai/status)
- [Support](https://embarko.ai/support)
- [Report abuse](https://embarko.ai/abuse)
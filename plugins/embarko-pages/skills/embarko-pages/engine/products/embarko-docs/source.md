---
topic: source
connector: "Your Embarko connector's \"Download the app's code\" tool, with appName"
api: "GET https://ship.embarko.ai/api/apps/{app-name}/source"
requires: [claim]
---

[← Guide home](https://embarko.ai/docs)

# Get the latest code

**On this page:** With the connector, Over HTTP, Limits, Errors, What to tell the person

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites) Needs first: [claim](https://embarko.ai/docs/claim) (over HTTP only).

Embarko keeps the code of every deploy. Before you change an app you did not deploy in this conversation, download the live code and work from it, so you never overwrite someone else's changes with an old copy. If the person only gives you an address ("edit workflow.in"), first find the app: one call looks through every workspace they are in and says which app it is, what they may do to it, and whether its code can be downloaded. The code answer is a link that works for 10 minutes to a .tar.gz of exactly what was built. A chat with no shell cannot unpack that, so it reads the code in the conversation instead: one call lists the files and another returns the text of the ones you ask for. Secrets are not in it: .env files are left out (templates like .env.example stay), and so are node_modules, .git and build caches.

**Connector:** Your Embarko connector's "Download the app's code" tool, with appName

**Done when:** You have the live code (unpacked, or read file by file) and are making your change on top of it.

**With the connector**

1. If you only have an address (workflow.in, a link, or the app's embarko.app address), call the "Find app by address" tool with it. Use app.name from the answer. If code.available is false, tell the person code.reason and stop.
2. No shell to download and unpack a file? Call the "Read app files" tool with appName and no path: it lists the files. Call it again with path (up to 20 at a time) for the text of the ones you need. A file that is missing, binary or too big comes back with a skipped reason: ask the person for it, or leave it as it is. Make the change, then send every file the app needs, changed or not, with the upload tools ("Start an upload", "Add files to an upload", "Deploy an upload").
3. With a shell: call the "Download the app's code" tool with appName (add deployment for an earlier version), download the url it returns within 10 minutes and unpack it.
4. Make the change on that code, then redeploy as usual.

**Over HTTP**

1. Only an address? GET https://ship.embarko.ai/api/find-app?address={address} with the token (a custom domain, a pasted link, an embarko.app address or an app name). It answers with app.name, yourAccess (Viewer, Contributor or Editor, and whether they can put changes live) and code.available with code.reason. A Contributor deploys to a preview, see the previews guide. Not found and not yours both answer 404 app_not_found.
2. GET https://ship.embarko.ai/api/apps/{app-name}/source with the token. Add ?deployment={deploymentId} for an earlier version (ids from GET .../deployments; entries with hasSource: true have code).
3. Download url from the reply within 10 minutes (curl -L -o app.tar.gz "<url>") and unpack it (tar -xzf app.tar.gz). filename, version and bytes say what it is.
4. Cannot unpack a file? GET https://ship.embarko.ai/api/apps/{app-name}/files lists the files (path, size). GET https://ship.embarko.ai/api/apps/{app-name}/files?path=src/index.js&path=package.json returns their text: repeat path, up to 20, about 400 KB in all. A file over 200 KB, a binary file or a missing one comes back with skipped: too_big, binary or not_found. Same access, same ?deployment= and same answers as /source; the reply's deploymentId is the version your code is made from.
5. Write the reply's deploymentId into a file named .embarko-base in the unpacked folder. It records which live version your code is made from; send it as the header X-Base-Deployment when you deploy (see deploy). With the skill's script, ./scripts/deploy.sh pull {app-name} does the download, the unpacking and this file in one step.
6. Make the change on that code and redeploy. Add your own .env values again if the app needs them locally; on Embarko they stay in the app's env vars.
7. If the deploy answers 409 live_has_newer_code, someone put a newer version live while you worked. Nothing was deployed. Get the latest code again into a new folder, make your change on it again, and deploy from there. Only replace the live version when the person tells you to (see errors).

**Limits**

- Kept for deploys since November 2026: the newest 20 per app, plus the live one.
- A deploy over 100 MB packed has no code kept.
- Needs Contributor or Editor. An Editor can turn downloads off for Contributors.

**Errors**

| Code | Status | Retry | What to do |
| --- | --- | --- | --- |
| `app_not_found` | 404 | No | No app at that address in the workspaces this key reaches. Check the address with the person; if the app is in a workspace they belong to, they may need to connect with that account. |
| `source_not_kept` | 404 | No | That version's code was not kept (older, or too big). Use the code you have, or ask the person who deployed it; the next deploy keeps code from then on. |
| `no_live_deployment` | 404 | No | The app has never been deployed. There is no code yet. |
| `deployment_not_found` | 404 | No | That deploymentId is not one of this app's. Read GET .../deployments again. |
| `source_download_off` | 403 | No | The owner turned code downloads off. Tell the person to ask an Editor. |
| `source_unavailable` | 503 | Yes, after a minute | Download links, or reading the files, can't be done right now. |
| `too_many_paths` | 400 | No | Ask for at most 20 files at a time and repeat the call. |
| `unauthorized` | 401 | No | Bad token. |
| `permission_denied` | 403 | No | The person who made this token is not allowed to do this. The reply names the permission and their access to the app (or their role). Nothing changed. Tell the person (say_to_user.no_permission); do not try another way round it. |

**What to tell the person**

- done: "I got the latest code of {app-name} from Embarko, so my change builds on what is live now."

**Next:** Make the change on the downloaded code and redeploy.

**Related:** [deploy](https://embarko.ai/docs/deploy) · [team](https://embarko.ai/docs/team) · [rollback](https://embarko.ai/docs/rollback)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
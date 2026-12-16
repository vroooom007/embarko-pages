---
topic: previews
connector: "Not yet: use the HTTP calls with the Embarko key"
api: "POST https://ship.embarko.ai/apps with X-Preview: {preview-name}"
needs_human: "An Editor puts it live (in Embarko, or by asking their own AI)."
requires: [claim]
---

[← Guide home](https://embarko.ai/docs)

# Work on a preview

**On this page:** Over HTTP, Examples, Limits, Errors, What to tell the person

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites) Needs first: [claim](https://embarko.ai/docs/claim) (over HTTP only).

A preview is a second running copy of an app with your change in it, at {app-name}--{preview-name}.embarko.app. The live app does not change. An Editor looks at it and puts it live: the exact version that ran in the preview goes live, nothing is rebuilt. Use a preview when the person is a Contributor on the app, or when someone who can edit asks to try a change first.

**Connector:** Not yet: use the HTTP calls with the Embarko key

**Done when:** The person has the preview's link; or, after Put it live, the live app runs the preview's version.

**Over HTTP**

1. Get the latest code first (see source.md): GET https://ship.embarko.ai/api/apps/{app-name}/source, download the url within 10 minutes and unpack it.
2. Make the change on that code.
3. Deploy it exactly like the app itself, with the live app's name in X-App-Name and one more header, X-Preview: {preview-name} (lowercase letters, numbers and single dashes, up to 20; name it after the change, for example new-look). The Embarko key is required.
4. Say what you changed: send a short note with the deploy, one or two plain sentences for the person who will look at the preview (what people will notice, anything they must set up), in the header X-Preview-Note (percent-encode anything that is not plain ASCII; up to 400 characters). It is shown on the preview and in the review email. A later deploy without a note keeps the last one; with one, replaces it.
5. If the deploy reply already says live, it is ready. Otherwise poll links.status until it says live; on failed or crashed, read its logs and fix the change before sharing it. The reply has app.preview {id, name, of} and its own address; for server apps, app.preview.data says what its data started as (copy of live, kept, or empty and why).
6. Give the person the preview's address from the reply (links.app).
7. To change it again, deploy again with the same X-Preview. It updates the same preview and keeps its data.
8. To ask the people who can put it live to look at a preview (its maker, or any Editor): POST https://ship.embarko.ai/api/apps/{app-name}/previews/{preview-name}/ready. They get one email with a link; the reply says how many (notified). Do this when the preview works and the person wants someone to review it. Deploying to the preview again clears the request.
9. Only when the owner has switched summaries on (the call answers summary_not_configured otherwise): to see what a preview changes in plain words (its maker, or any Editor): POST https://ship.embarko.ai/api/apps/{app-name}/previews/{preview-name}/summary. The reply has summary.points, 3-6 sentences written by an AI from the changed code; every preview reply carries them once written. They are a reading aid, not a safety check: tell the person to look at the preview too. A review request writes them and puts them in the email.
10. When the live app changed after the preview started (put it live answers preview_behind_live), bring live's changes in first (or send the ship call with {"updateIfBehind": true}: then a behind preview is updated for you, nothing goes live, and you ship again once the new version works): POST https://ship.embarko.ai/api/apps/{app-name}/previews/{preview-name}/update with the Embarko key (its maker, or an Editor). Embarko combines live's new code with the preview's and deploys a new preview version as the key's owner (202; poll links.status like any deploy). Check the new version, then put it live. If the answer is merge_conflict, nothing was built: it lists the files and lines that clash. Then get the latest code, make the same change on it, and deploy it under a new preview name.
11. Fresh data for a preview: POST https://ship.embarko.ai/api/apps/{app-name}/previews/{preview-name}/reset-data with {"mode": "copy"} (a new copy of live's data) or {"mode": "empty"} (nothing), with the Embarko key (its maker, or an Editor). Anything typed into the preview is lost, live is not touched. The preview is stopped and left asleep; opening its address starts it on the new data. Use it when the preview's data drifted from live, or holds test rows. Not for static sites (no data). "copy" needs the team's copy switch on (403 data_copy_off: use "empty").
12. Comments on a preview: GET https://ship.embarko.ai/api/apps/{app-name}/previews/{preview-name}/comments reads them (anyone who can see the app), POST the same address with {"body": "..."} adds one (Contributor or more; up to 2000 characters, 200 per preview), DELETE .../comments/{commentId} removes your own (or anyone's, as an Editor). Use them for what "not yet" cannot say: what a reviewer saw, and the maker's answer. The preview's maker gets one email about someone else's comment (at most every 10 minutes). Read them before you change a preview someone commented on, and say in the person's words what they asked for; never write a comment as if you were a different person.
13. Bugs and ideas people sent about the app: GET https://ship.embarko.ai/api/apps/{app-name}/feedback?status=open reads them (status is open, done or all; an Editor or Contributor reads everyone's, anyone else only their own), each with id, kind ("bug" or "idea"), body, author and createdAt. After fixing one, PATCH https://ship.embarko.ai/api/apps/{app-name}/feedback/{id} with {"status": "done"} (Contributor or more). To report one yourself: POST the same address as the list with {"kind": "bug", "body": "..."} (anyone who can open the app; 2000 characters, 20 a day per person). Fix what you can, then tell the person what you changed.
14. A different value of a variable for one preview (a test database instead of live's, a sandbox key): PUT https://ship.embarko.ai/api/apps/{app-name}/previews/{preview-name}/env-vars with {"vars": [{"key": "DATABASE_URL", "value": "..."}], "apply": true} using the Embarko key (its maker, or an Editor). A preview starts with all of live's variables, so look first: GET .../env-vars lists the names the preview overrides and the ones it inherits, with sharedService: true on a value that points at a database or service live uses (the preview would write to the real one; warn the person and offer a test one). Values are never returned to you. apply: true restarts a running preview with the new values; without it they apply on its next deploy. DELETE .../env-vars/{key} goes back to live's value. PORT, DATA_DIR, STORAGE_TOKEN, STORAGE_URL, APP_NAME, APP_VERSION and EMBARKO_PREVIEW are Embarko's and cannot be overridden (409 env_var_conflict). Live is never changed by this.
15. To keep a preview as a staging copy instead of letting it go after 7 days without a visit (Editors only): POST https://ship.embarko.ai/api/apps/{app-name}/previews/{preview-name}/pin; POST .../unpin lets it expire again (a fresh 7 days). An app keeps one pinned preview (409 pin_limit names it); the preview must have a running version. A pinned preview still sleeps when nobody uses it and wakes on the next visit. Only an Editor can delete a pinned preview. Pin only when the person asks to keep it.
16. To put it live (Editors only): POST https://ship.embarko.ai/api/apps/{app-name}/previews/{preview-name}/ship. If the answer is confirm_schedule_changes, tell the person what changes (scheduleChanges) and only with their yes send it again with {"confirmSchedules": true}. Resolve statusUrl against https://ship.embarko.ai and poll until terminal is true. Only status success means it is live; on failed, read errorDetail and check the live app before retrying.

**Example: Deploy a preview**

```bash
curl -sS -X POST 'https://ship.embarko.ai/apps' --oauth2-bearer "$DEPLOY_TOKEN" -H 'X-App-Name: my-app' -H 'X-Preview: new-look' -F 'source=@app.tar.gz'
```

Reply 202:

```json
{"success":true,"status":"building","app":{"name":"my-app--new-look","kind":"service","claimed":true,"preview":{"id":"cmh1q2w3e0009abcdpreview","name":"new-look","of":"my-app","data":{"action":"copy"}}},"links":{"app":"https://my-app--new-look.embarko.app","status":"https://ship.embarko.ai/apps/my-app--new-look/status"}}
```

**Example: List previews**

```bash
curl -sS 'https://ship.embarko.ai/api/apps/my-app/previews' --oauth2-bearer "$DEPLOY_TOKEN"
```

Reply 200:

```json
{"previews":[{"id":"cmh1q2w3e0009abcdpreview","name":"new-look","slug":"my-app--new-look","url":"https://my-app--new-look.embarko.app","status":"live","createdBy":"user_123","lastActiveAt":"2026-11-23T10:00:00.000Z","shippedAt":null}]}
```

**Example: Ask for a review**

```bash
curl -sS -X POST 'https://ship.embarko.ai/api/apps/my-app/previews/new-look/ready' --oauth2-bearer "$DEPLOY_TOKEN" -H 'Content-Type: application/json' -d '{}'
```

Reply 200:

```json
{"id":"cmh1q2w3e0009abcdpreview","name":"new-look","status":"live","review":{"status":"ready","requestedAt":"2026-11-25T10:00:00.000Z","requestedBy":"u_123","decidedAt":null,"decidedBy":null},"notified":1}
```

**Example: Put it live**

```bash
curl -sS -X POST 'https://ship.embarko.ai/api/apps/my-app/previews/new-look/ship' --oauth2-bearer "$DEPLOY_TOKEN" -H 'Content-Type: application/json' -d '{}'
```

Reply 202:

```json
{"accepted":true,"deploymentId":"cmh1q2w3e0010abcddeploy","version":"v7","shippedFrom":{"previewId":"cmh1q2w3e0009abcdpreview","name":"new-look","version":"new-look.2"},"scheduleChanges":null,"statusUrl":"/api/apps/my-app/deployments/cmh1q2w3e0010abcddeploy","terminal":false}
```

**Example: Delete a preview**

```bash
curl -sS -X DELETE 'https://ship.embarko.ai/api/apps/my-app/previews/cmh1q2w3e0009abcdpreview' --oauth2-bearer "$DEPLOY_TOKEN"
```

Reply 200:

```json
{"deleted":true,"id":"cmh1q2w3e0009abcdpreview"}
```

**Limits**

- Only how the app works goes live. Anything typed into a preview stays there.
- A preview that nobody visits or deploys for 7 days is deleted (pin one to keep it). A new preview starts with a copy of the live app's data (up to 2 GB; bigger, or switched off by the owner, and it starts empty). Later deploys keep the preview's own data; reset-data replaces it with a fresh copy of live's, or with nothing.
- A preview gets the live app's settings and secret keys, plus EMBARKO_PREVIEW={preview-name}. It has its own file storage: files uploaded from a preview stay with that preview, count toward the app's storage, and are deleted with it. It cannot change or delete the live app's uploaded files.
- Scheduled tasks never run in a preview. Those declared in embarko.json are offered when it is put live.
- A private app’s previews need the same Embarko sign-in and app access as live. Sign in at each preview address separately (see lock.md).
- Signing in with Google or GitHub, and services that call the app back (webhooks), may not work at the preview's address.
- It sleeps after 15-25 minutes without a visit and wakes on the next one. It is deleted after 7 days with no visit or deploy. Shipped previews keep running under the same limits.
- A preview has up to 256 MB of memory, even if live has more.
- Emails, payments and other external services can still run using the inherited secret keys. Use test credentials before trying actions with real effects.
- Up to 3 previews per app (5 on a paid plan). No custom domains.
- Put it live keeps the live app's settings, secret keys, address and data, and can be undone like any version (see rollback.md).
- Ask for a review: the preview's maker as a Contributor, or any Editor. Not yet (Editors only): POST .../previews/{preview-name}/not-yet.
- Delete: your own preview as a Contributor, anyone's as an Editor: DELETE .../previews/{id}.

**Errors**

| Code | Status | Retry | What to do |
| --- | --- | --- | --- |
| `preview_needs_key` | 401 | No | Previews need the Embarko key. Deploy with it. |
| `invalid_preview_name` | 400 | After a fix | Use lowercase letters, numbers and single dashes, 1-20 characters. |
| `preview_name_too_long` | 400 | After a fix | {app-name}--{preview-name} must fit in 63 characters. Use a shorter name. |
| `previews_off` | 403 | No | The owner switched previews off for this app. Tell the person to ask an Editor. |
| `app_in_trash` | 409 | After restoring | This app is in the Trash. Ask the person whether to restore it, then retry. Preview creation and putting a preview live are blocked until then. |
| `permission_denied` | 403 | No | With canPreview: true in the reply, the person can only contribute: deploy again with X-Preview instead of to the live app. Without it, they need more access; tell them. |
| `preview_limit` | 409 | No | The app has as many previews as it may. Deploy to one of the names in previews, or delete one first (ask the person which). |
| `preview_name_taken` | 409 | After a fix | That address belongs to another app. Pick a different preview name. |
| `app_on_other_cell` | 409 | Yes, after a few seconds | Send the same deploy again. |
| `preview_no_space` | 507 | Later | The server has no room for a new preview right now. Deploy to an existing preview, or try again later. |
| `confirm_schedule_changes` | 409 | After the person agrees | Put it live would change the app's scheduled tasks (scheduleChanges). Tell the person; with their yes, send again with {"confirmSchedules": true}. |
| `preview_behind_live` | 409 | After a fix | The live app's code changed since the preview started. Get the latest code, make the same change on it, deploy under a new preview name, check it, then put it live. Redeploying the old preview keeps its original starting point. Leave the old preview unless the person asks to delete it. |
| `nothing_to_ship` | 409 | No | The live app already runs this version of the preview. |
| `preview_not_ready` | 409 | After a fix | The preview has no working version yet. Fix it and deploy it again. |
| `preview_deploy_in_progress` | 409 | Yes, once that deploy finishes | The preview is being deployed. Wait for links.status, then try again. |
| `deploy_in_progress` | 409 | Yes, once it finishes | The live app is being changed right now. |
| `preview_kind_differs` | 409 | No | The preview and the live app are different kinds (a static site and a server app). Deploy the change to the live app directly, with the person's go-ahead. |
| `preview_image_unavailable` | 422 | After a fix | Deploy the preview again, then put it live. |
| `summary_unavailable` | 409 | No | The code of the preview, or of the live version it started from, was not kept (older than the app's last 20 versions, or too large), so there is nothing to compare. Describe the change yourself. |
| `nothing_changed` | 409 | No | The preview's code is the same as live's. |
| `summary_failed` | 502 | Yes, once after a minute | The summary could not be written right now. Everything else about the preview works. |
| `summary_not_configured` | 503 | No | Summaries are not switched on. Describe the change yourself. |
| `merge_conflict` | 409 | After a fix | Live and the preview changed some of the same lines (conflicts lists the files and the clashing lines). Nothing was built or changed. Get the latest code, make the preview's change on it again, deploy it under a new preview name, check it, then put that one live. |
| `data_copy_off` | 403 | No | The team turned off copying live's data into previews. Offer to start the preview empty (mode "empty"), or ask an Editor to turn copying back on. |
| `cannot_copy` | 409 | No | Live's data cannot be copied (reason: no_live_data, too_big or unreadable). Nothing was changed. Offer an empty start instead. |
| `static_no_data` | 409 | No | A static site has no data to reset. |
| `already_up_to_date` | 409 | No | Live has not changed since the preview started: there is nothing to bring in. |
| `update_unavailable` | 409 | No | The code of the live version, the preview, or the live version it started from was not kept, so they cannot be combined. Get the latest code, make the change on it again, and deploy it as a new preview. |
| `nothing_to_update` | 409 | No | The preview is already live. Deploy a new change to it first. |
| `nothing_to_review` | 409 | No | The preview is already live. Deploy a new change to it first. |
| `not_in_review` | 409 | No | Nobody has asked for a review of this preview, so there is nothing to say not yet to. |
| `preview_not_found` | 404 | No | No preview by that id or name. List them with GET .../previews. |
| `ship_failed` | 502 | Yes, once after a minute | Check the live app and deployment history before retrying. |
| `preview_delete_failed` | 502 | Yes, once after a minute | The preview could not be removed. List previews and check its address before retrying. |
| `rename_in_progress` | 409 | After it finishes | The app is changing address. Wait, then get its current name and try again. |

**What to tell the person**

- done: "Your change is ready to look at: {preview-link}. The live app is unchanged until someone who can edit puts it live."
- shipped: "It's live: {app-link} now runs the version you looked at."

**Next:** Give the person the preview's link. An Editor puts it live.

**Related:** [source](https://embarko.ai/docs/source) · [team](https://embarko.ai/docs/team) · [rollback](https://embarko.ai/docs/rollback)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
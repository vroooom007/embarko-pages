---
topic: errors
---

[← Guide home](https://embarko.ai/docs)

# Errors and retries

**On this page:** Errors and retries (every call), Errors, What to tell the person

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites)

Every reply that fails has a code. Find it below, do what it says, and retry only as the rules allow.

**Errors and retries (every call)**

- 400, 401, 403, 404, 409, 422: retry No. The request is wrong. Fix what `code` names, then send a different request.
- 500, 502, 503, 504: retry Once. Wait 2 seconds and retry once. For a deploy, check status first: it may have been accepted. Where a specific code below says otherwise (app_name_check_failed), that row wins.
- 429, or a code that says wait: retry Later. Wait retryAfterMs if the reply gives it, otherwise a few minutes, then retry once.
- Timeout / no reply on a deploy: retry Check first. Call status before retrying, or you may deploy twice.

Backoff: A code's own row always beats these general rules. Sending a corrected request (new name, new folder, fixed code) is a new request, not a retry. Never more than one retry, never in a loop. If the retry fails too, stop and tell the person, and report it if it looks like Embarko's fault.

**Errors**

| Code | Status | Retry | What to do |
| --- | --- | --- | --- |
| `invalid_app_name` | 400 | No | Name missing or breaks the pattern (name_rules.pattern; a new name with -- is refused). Slugify and resend. |
| `app_name_too_short / app_name_too_long` | 400 | No | 3-63 characters. |
| `invalid_app_version / invalid_app_type / invalid_agent_name` | 400 | No | Fix or drop that header (printable ASCII, 60 characters max). |
| `invalid_app_id` | 400 | No | X-App-Id must be app.id from an earlier deploy reply, exactly as given. Fix it or leave the header out. |
| `missing_source_file` | 400 | No | No source field, or an empty files list. |
| `upload_not_found` | 404 | No | Upload sessions: the upload expired (60 minutes unused), was already deployed, or was opened with a different token. Open a new one and send the files again. |
| `upload_on_other_server` | 409 | No | Upload sessions: the upload was opened on a different server than the one this appName belongs to, because appName came too late in the body when it opened. Open a new upload with appName as the first field (or an X-App-Name header) and send the files again. |
| `upload_app_mismatch / files_and_upload_id / invalid_file_append` | 409 / 400 | No | Upload sessions: deploy under the appName the upload was opened with; send uploadId without files; append must be true or false. |
| `too_many_uploads` | 429 | Later | 5 uploads are already open for this token. Deploy one, or wait for unused ones to expire. |
| `invalid_file_path / invalid_file_content / invalid_file_encoding / invalid_json` | 400 | No | JSON upload only: relative paths, string content, encoding utf8 or base64. |
| `unauthorized` | 401 | No | The token is invalid or revoked. Leaving the header out is an anonymous deploy, not an error; an empty or made-up token is a 401. |
| `app_not_found` | 404 | No | No app this token can reach has that appId (X-App-Id or embarko.json). Check you are using the right token. If the app should be new, remove "appId" from embarko.json and deploy. |
| `no_access` | 403 | No | The person the token belongs to can't do this in the workspace named in the message: they are no longer in it, or the X-Company-Id you sent is a workspace they cannot add apps to. Nothing was deployed. Ask them to get access there, pick a workspace from a workspace_required reply, or ask for a token from that workspace. Never deploy under a new name to get round it. |
| `workspace_required` | 400 | No | A NEW app, a personal Embarko key, and its person can add apps to more than one workspace: nobody said where this app belongs. Nothing was deployed. Read workspaces[] ({id, name, default}), ask the person which one (say_to_user.which_workspace), never choose for them, then send the identical deploy with X-Company-Id: {id} (JSON body: companyId). A redeploy of an existing app never asks: it follows the app. |
| `app_in_trash (notice, deploy goes ahead)` | 202 | No | The app was in the Trash. If this deploy succeeds it is restored: back online and back on the workspace's list. Tell the person in one line (see trash). |
| `trash_expired` | 409 | No | The app was in the Trash for more than 30 days and is being deleted. Nothing was deployed. Deploy under a different name, or under this name a day later. |
| `app_deleted` | 410 | No | The app with that appId was deleted. Ask the person before deploying it again. If they want it back as a new app, remove "appId" from embarko.json and deploy. |
| `app_id_mismatch` | 409 | No | The appId (X-App-Id or embarko.json) belongs to another app, and the app name you sent was never that app's name. Usually the code was copied from that app. For a new app, remove "appId" from embarko.json and deploy. To update the other app, deploy under its name. |
| `host_not_allowed (from your own sandbox)` | 403 | No | Not Embarko: your environment blocks ship.embarko.ai. Switch route: connector, or ask the person to connect it. A big app goes through the connector in parts (see large_apps on the deploy topic; it also says how they can allow ship.embarko.ai for your sandbox, if they choose). |
| `permission_denied` | 403 | No | The token's owner may not publish this app (that needs Editor on it, permission "app.deploy") or add new apps ("app.create"). The reply names their access. Nothing was deployed. Tell the person (say_to_user.no_permission). |
| `app_name_taken` | 409 | No | Another account owns the name. On a first deploy, pick a close variant yourself: add the person's or business name if you know it, otherwise a short word (portfolio → portfolio-site, then portfolio-app). Mention the name with the link. Ask only if the exact name matters to them. |
| `app_name_reserved` | 409 | No | A platform name. Pick a different one (see name_rules.reserved). |
| `rename_in_progress` | 409 | Later | The app's address is being changed. Wait, then deploy under the new name. |
| `deploy_limit_reached` | 429 | After resetsAt | Nothing was deployed: this app, or its workspace, has used its deploys. The reply has scope (app or workspace), plan, limit, used and next. A temporary app gets 5 deploys in all: tell the person, and keep it (see claim) to lift the limit. For a kept app the limit is per day and starts again at resetsAt (00:00 UTC); upgrading lifts it right away. Say "upgrade" to the person, never a plan name. Do not retry before resetsAt, and do not deploy under a new name to get around it. |
| `orphan_source_live_limit` | 429 | When a temporary app ends | Nothing was deployed: this address already has as many temporary apps (no Embarko key) as it can have at once. Tell the person; they can keep the apps they want (see claim, or an Embarko key), delete one, or wait: a slot frees when a temporary app expires, and the message says when the oldest ends. Do not deploy under another name, or retry in a loop, to get around it. |
| `orphan_source_daily_limit` | 429 | At the time in the message | Nothing was deployed: this address has created its share of temporary apps today. An Embarko key lifts it; otherwise try again after the time in the message. Do not deploy under another name, or retry in a loop, to get around it. |
| `app_limit_reached` | 403 | No | Nothing was deployed: the workspace already runs as many server apps as it can have (static sites are not counted). Tell the person to upgrade to add more, or remove an app they no longer need. Do not deploy under another name to get around it. |
| `app_moved` | 409 | No | The app was moved to another workspace this token can't reach. Nothing was deployed. Do not deploy it under a new name: that makes a second copy. Ask the person for a personal Embarko key (see claim), or for access to the workspace it moved to. |
| `source_too_large / too_many_files` | 413 | No | Over 25MB or 2,000 files: trim it (see large_apps), or use the .tar.gz upload. No way to send that from the chat: give the person the file for the upload page (say_to_user.too_big_for_chat). |
| `no_manifest_at_root` | 422 | No | Read foundNestedAt and package from that folder. |
| `app_nested_in_subdirectory` | 422 | No | Deploy the folder named in deployThisInstead. |
| `unsupported_storage_pattern` | 422 | No | The app uses window.storage. Switch to SQLite under DATA_DIR. |
| `invalid_embarko_json` | 400 | No | embarko.json is not valid JSON (the message gives the line and column), not one object, has "schedules" that is not a list, or is over 64 KB. Fix the file and deploy again (see embarko-json). |
| `secrets_in_embarko_json` | 400 | No | embarko.json looks like it holds a secret. Remove it and set it as an env var instead (see env-vars). |
| `invalid_schedules / invalid_cron / schedule_too_frequent / invalid_timezone / invalid_path / duplicate_schedule_path / schedule_limit_reached` | 400 | No | A schedule in embarko.json is wrong; the message names the entry, e.g. "Schedule 1: ...". Fix it and deploy again (see schedules). |
| `in_process_timer (warning, deploy goes ahead)` | 202 | No | The app uses a timer library (node-cron, APScheduler...). Those jobs are not guaranteed to run on Embarko and can stop with no error. Move each job into a route, list it under "schedules" in embarko.json (see schedules), then deploy again. |
| `app_renamed (notice, deploy goes ahead)` | 202 | No | The app was renamed in the dashboard since you last deployed. This deploy reached it under its current name (app.name). Use that name from now on and tell the person the new link. |
| `app_moved (notice, deploy goes ahead)` | 202 | No | The app was moved to another workspace since you last deployed, and this deploy updated it there. Same link, same appId: change nothing. Tell the person in one line, using notices[].detail. |
| `embarko_json_not_at_top / embarko_json_misnamed / embarko_json_unknown_keys / schedules_unchanged / schedules_on_static_site (warnings, deploy goes ahead)` | 202 | No | Read warnings[].detail and do what it says: move or rename the file, drop keys Embarko ignores, or use [] to remove schedules (see embarko-json). |
| `app_kind_changed` | 422 | No | A static site cannot become a server app. Use a new name. |
| `live_has_newer_code` | 409 | After a fix | Nothing was deployed. Someone put a newer version live after the one your code was made from, and deploying would take their changes off the live app. live says who and when, changes lists the files that differ. Get the latest code (see source), make your change on it, and deploy again. Replace the live version anyway only when the person tells you to: ask first, say whose changes go off the live app, then deploy again with the header X-Overwrite-Live: true. Their version is kept and can be put back (see rollback). |
| `live_may_be_newer` | 409 | After asking the person | Nothing was deployed. This deploy came as JSON (or from the dashboard upload), which cannot say which live version it was made from, and someone else put a newer version live in the last 7 days, so it may take their changes off the live app. live says who, which version and when. Tell the person, then either get the latest code (see source), make your change on it and deploy again with the live version's deploymentId as base (the base field in a JSON body, or the header X-Base-Deployment), or, only when the person says to replace it, deploy again with overwriteLive: true (the header X-Overwrite-Live: true). Their version is kept and can be put back (see rollback). |
| `live_may_be_overwritten / live_overwritten (warnings, deploy goes ahead)` | 202 | No | This deploy may have replaced someone else's changes: it did not say which live version it was made from (live_may_be_overwritten), or the person chose to replace a newer one (live_overwritten). The warning's `replaced` field says who (`by`), which version (`version`) and its `deploymentId`. Tell the person now, naming them, and ask: put that version back (see rollback, with that `deploymentId`), or keep this deploy and check whether its changes are still needed. The replaced version is kept, and Embarko emails the people it affects. Next time get the latest code first (see source). |
| `(rate limited)` | 429 | Later | Wait retryAfterMs, or a few minutes, then retry once. |
| `builds_paused` | 503 | Later | Embarko is briefly short of capacity and nothing was accepted. Wait retryAfterSeconds (10 minutes), then send the identical request once. Tell the person deploys are paused for a few minutes, not broken. |
| `deploy_failed / publish_failed` | 500 | Once | Check status first, then redeploy once. If it repeats, report it. |
| `app_name_check_failed` | 502 | Once | Transient, and nothing was accepted: wait 2 seconds and send the identical request once. No status check needed. |
| `(other 5xx)` | 502/503/504 | Once | Check status before re-sending: it may have been accepted. |

**What to tell the person**

- no_permission: "Your access ({your access to the app, or your role}) doesn't let me {what it was}. An Owner or Admin can give you more on Members: https://embarko.ai/app/people"

**Next:** Find the code, fix the request or the app, then send a different request.

**Related:** [deploy](https://embarko.ai/docs/deploy) · [logs](https://embarko.ai/docs/logs) · [feedback](https://embarko.ai/docs/feedback)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
---
topic: delete
connector: "call_any_api_of_embarko · DELETE /apps/{app-name}/delete-forever?confirmAppName={app-name}, on an app in the Trash"
api: "DELETE https://ship.embarko.ai/api/apps/{app-name}/delete-forever?confirmAppName={app-name}"
needs_human: "Always confirm, naming the app."
requires: [claim]
---

[← Guide home](https://embarko.ai/docs)

# Delete an app forever

**On this page:** With the connector, Over HTTP, Errors, What to tell the person

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites) Needs first: [claim](https://embarko.ai/docs/claim) (over HTTP only).

Deleting takes two steps: move the app to the Trash (see trash), then delete it forever from there. No single call deletes a live app. Stop after the first step unless the person asks for it to be gone forever, or needs the name free now: the Trash can be undone for 30 days. Deleting forever removes the app with its deploys, env vars, stored files, domains and Showcase listing. There is no backup and no undo.

**Connector:** call_any_api_of_embarko · DELETE /apps/{app-name}/delete-forever?confirmAppName={app-name}, on an app in the Trash

**Done when:** The delete-forever call answered 200 with status "deleted". A status check for that name then answers not_deployed, or 404 not_found when you send a token: either means it is gone.

**With the connector**

1. Move it to the Trash first, if it is not there yet: app_danger_zone { action: "trash_app", appName } (see trash). Nothing deletes a live app.
2. Confirm with the person by name that it should be gone forever.
3. Call call_any_api_of_embarko with DELETE /apps/{app-name}/delete-forever?confirmAppName={app-name}: on an app in the Trash that deletes it forever.

**Over HTTP**

1. Move it to the Trash first, if it is not there yet: POST https://ship.embarko.ai/api/apps/{app-name}/trash with the token.
2. Confirm with the person by name that it should be gone forever.
3. DELETE https://ship.embarko.ai/api/apps/{app-name}/delete-forever?confirmAppName={app-name} with the token. 200 with status "deleted" means it is gone.
4. Read next in the reply and do what it says. It names anything left to tidy, such as a DNS record.

**Errors**

| Code | Status | Retry | What to do |
| --- | --- | --- | --- |
| `not_in_trash` | 409 | No | The app is live, or was restored while the delete ran. Nothing was deleted. Move it to the Trash first. |
| `confirmation_required` | 400 | No | confirmAppName (the app name) is missing or different. Nothing was deleted. Ask the person, then send it with the name. |
| `deploy_in_progress` | 409 | Later | A deploy of the app or one of its previews is running, and a deploy that succeeds restores it. Wait for it to end, then ask the person again. |
| `delete_in_progress` | 409 | Later | Another delete of this app is running. Check the app in a minute: if it is gone, it is deleted; if it is still in the Trash, send delete-forever again. |
| `storage_cleanup_failed` | 502 | Yes | Its stored files could not be removed, so nothing was deleted. It is still in the Trash. Retry after a minute. |
| `permission_denied` | 403 | No | The person who made this token is not allowed to do this. The reply names the permission and their access to the app (or their role). Nothing changed. Tell the person (say_to_user.no_permission); do not try another way round it. |

**What to tell the person**

- confirm: "{app} is in the Trash and can still be restored. Deleting it forever removes its deploys, settings, stored files, custom domains and Showcase listing. There is no undo. Delete it forever?"
- done: "{app} is deleted forever."

**Next:** Only on an explicit yes.

**Related:** [trash](https://embarko.ai/docs/trash) · [rollback](https://embarko.ai/docs/rollback)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
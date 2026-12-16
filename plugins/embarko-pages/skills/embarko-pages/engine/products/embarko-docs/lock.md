---
topic: lock
connector: "deploy_app: embarko.json with \"lock\": true is one of the files"
api: "POST https://ship.embarko.ai/apps (embarko.json travels in the upload)"
needs_human: "Only to pick members or set a password: they do it on the app's Access page. You can never set or see the password."
requires: [embarko-json, claim]
---

[← Guide home](https://embarko.ai/docs)

# Private apps (App Lock)

**On this page:** Steps, Examples, Limits, Errors, What to tell the person

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites) Needs first: [embarko-json](https://embarko.ai/docs/embarko-json), [claim](https://embarko.ai/docs/claim).

A private (locked) app asks every visitor to sign in with an Embarko account that can open this app before any page is served: a member of its workspace who has the app. On the app's Access page the person chooses Everyone in the workspace, or Only members they pick, and can set a password for people outside the team. Lock it by writing "lock": true in embarko.json and deploying. Every app is public until its owner locks it. For a tool only the team uses, the lock is the login: do not build one. The app is told who signed in (id, email, name, photo). It is not for an app customers or the public use: that app builds its own login.

**Connector:** deploy_app: embarko.json with "lock": true is one of the files

**Done when:** The deploy reply has app.lock.locked true, and opening the app's link in a private window shows the Embarko lock page instead of the app.

**Steps**

1. Ask the person once, in plain words: "Should only your team be able to open it?" Lock only on a yes. If they already said only their team or staff will use it, that is the yes.
2. Build no login, passwords, sessions or users table for it: the lock is the sign-in. If the app already has its own login, ask before removing it.
3. Read who signed in. On the server, every request has X-Embarko-User-Id, X-Embarko-User-Email, X-Embarko-User-Name (percent-encoded: decodeURIComponent) and X-Embarko-User-Photo (absent when they have none), plus X-Embarko-Visitor: member. A page with no server calls GET /__embarko/me on its own address: {"signedIn": true, "visitor": "member", "user": {"id", "email", "name", "photo"}}. There the name is plain text: only the header is percent-encoded. Use the id or email as the person's key in the app's own data (their own records, "submitted by").
4. Roles inside the app (managers approve, viewers only read): Embarko has none and does not tell the app anyone's Embarko role. Build them in the app, keyed on the signed-in email (compare in lower case). Everyone not on a list gets the least access. Never build a login or passwords for this: the person is already signed in.
5. Need someone's email ("Anita and Raj approve")? Do not ask the person: GET https://ship.embarko.ai/api/apps/{app-name}/members with the Embarko key lists the name and email of everyone who can open the app ({"members": [{"name", "email"}], "complete"}). If complete is false, or a name matches more than one person, ask. With only the connector (no Embarko key): use its members tool if your tool list has one, otherwise ask the person for the emails.
6. Where a role list lives decides who changes it. A few people that rarely change (up to about five): an env var such as MANAGER_EMAILS, which you set with the person's yes (see env-vars). Values cannot be read back, so to change it send the whole list again. A list people change, or more than a few: a table in the app's own data under DATA_DIR and a small page in the app where someone already on the list adds or removes people; the first one comes from an env var such as FIRST_MANAGER_EMAIL. Then nobody needs you to change it.
7. Add "lock": true to embarko.json in the app's top folder (create the file if there is none; see embarko-json). Deploy as usual.
8. Read the reply: app.lock.locked is true and links.lock is the dashboard page where a password can be set.
9. Tell the person: the app now asks for an Embarko sign-in, and every member who has the app gets in. On the app's Access page they can limit it to members they pick, or set a password for people outside the team. Never ask for or handle that password.
10. To open it again, deploy with "lock": false. Leaving the key out changes nothing.

**Example: embarko.json that locks the app**

```json
{
  "$schema": "https://embarko.ai/schema/embarko.json",
  "lock": true
}
```

Sign-in mode. A password is added in the dashboard, never here: this file is code.

**Example: Who is signed in, on the server (Express)**

```js
function signedIn(req) {
  if (req.get('X-Embarko-Visitor') !== 'member') return null; // a password visitor, or not locked
  return {
    id: req.get('X-Embarko-User-Id'),
    email: req.get('X-Embarko-User-Email'),
    name: decodeURIComponent(req.get('X-Embarko-User-Name') || ''),
    photo: req.get('X-Embarko-User-Photo') || null,
  };
}
const MANAGERS = (process.env.MANAGER_EMAILS || '').toLowerCase().split(',').map((e) => e.trim()).filter(Boolean);
const isManager = (me) => !!me?.email && MANAGERS.includes(me.email.toLowerCase()); // the app's own role
```

Roles are the app's own: here a list of manager emails in an env var.

**Example: Who is signed in, from a page with no server**

```js
const me = await (await fetch('/__embarko/me')).json();
if (me.signedIn && me.user) greet(me.user.name, me.user.photo);
```

Same address as the app. Answers {"locked": false, "signedIn": false} on an app that is not locked.

**Limits**

- For the team's own tools only. Never use the lock or the Embarko sign-in for an app real customers or the public use: they are not, and will not be, Embarko members, so they could never get in. That app builds its own login and sign-up, and is not locked. If its staff need an admin page, either give staff their own accounts in that app (one app, simplest), or make the admin page a second app and lock that one (it reaches the first app's data only over HTTP, with a key in env vars, see two-apps).
- Trust the X-Embarko-User-* headers only on a locked app. Embarko removes any a visitor sends, on every app, then adds the real ones; an unlocked app gets none. Never read identity from a query string, a form field or the embarko_lock cookie.
- A password visitor is not a member: X-Embarko-Visitor is password and there are no user headers (user is null on /__embarko/me). Give them the least access, or none, in the app.
- The app is told only the person: id, email, name, photo. Never their Embarko role, access level or workspace. Viewer, Contributor and Editor on the app's Access page decide who can open the app and change it on Embarko, not what someone can do inside it.
- When someone is removed from the workspace or their access changes (Members page, the app's Access page), they are signed out of the workspace's private apps within about 10 seconds and must sign in again. Otherwise a sign-in lasts 7 days; a changed name or photo shows after they sign in again. Do not cache pages that show the person's name for everyone.
- X-Embarko-User-Photo is a full https link, absent when they have none: show initials then.
- Do not use paths that start with /__embarko/ in an app. Embarko answers them before the app does. One of them, /__embarko/report, is how any visitor reports an app to Embarko; it is on every app, locked or not, and an app cannot change or remove it.
- Everything on the app's address is blocked for a visitor who has not signed in: pages, files, API routes, webhooks. A locked app cannot receive calls from other services. The owner chose this; do not work around it. A webhook (Stripe, a form service) needs a separate unlocked app.
- Who gets in: members of the workspace who can open this app (Owners, Admins, Members with every app, and Members given this one), plus anyone with the password if one is set. To limit it, the person picks members on the app's Access page (Only members I pick). You cannot change who has it.
- The password is set only in the dashboard, by a person. Never put it in embarko.json, env vars or code.
- A temporary (unclaimed) app cannot be locked: the deploy goes ahead and warns lock_ignored_orphan. Claim it first.
- Locking, unlocking or changing the password signs every current visitor out of the app.
- A hard-to-guess app name is not privacy. Use the lock.

**Errors**

| Code | Status | Retry | What to do |
| --- | --- | --- | --- |
| `invalid_embarko_json` | 400 | No | "lock" must be true or false. Fix the file and deploy again. |
| `lock_ignored_orphan (warning)` | 202 | No | The app is temporary, so the lock was not applied. Claim it (see claim), then deploy again with the same file. |

**What to tell the person**

- explain: "Your app is private now: it asks for an Embarko sign-in, and only members who have this app can open it (everyone in your workspace, unless you picked members on its Access page). If you want to let in people outside your team, set a password here: {links.lock}."
- not_for_customers: "Embarko's sign-in is for your team, not your customers. Your customers will sign up on the app itself."
- roles: "Embarko signs your team in and tells the app who each person is. Who can approve is set in the app itself: {where}."

**Next:** Deploy with "lock": true, confirm app.lock.locked in the reply, read who signed in from the headers or /__embarko/me, and tell the person where the password is set.

**Related:** [embarko-json](https://embarko.ai/docs/embarko-json) · [claim](https://embarko.ai/docs/claim) · [env-vars](https://embarko.ai/docs/env-vars) · [feedback](https://embarko.ai/docs/feedback)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
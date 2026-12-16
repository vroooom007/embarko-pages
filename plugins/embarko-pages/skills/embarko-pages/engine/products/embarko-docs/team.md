---
topic: team
needs_human: "An Owner or Admin sets access to one app on its Access page, and each person's role and access on Members."
---

[← Guide home](https://embarko.ai/docs)

# Teammates and roles

**On this page:** Roles, Access to each app, Steps, Limits, Errors, What to tell the person

> Plain words unless the person is a developer. Never invent a link, name or code. [Rules](https://embarko.ai/docs/prerequisites)

Everyone in a workspace is a member, with a role, and each Member has a level of access to each app. Together they decide what that member, and their personal Embarko keys, can do. An Owner or Admin sets access to one app on its Access page, and each person's role and access on Members. You cannot change them. When a reply says permission_denied, tell the person and stop.

**Done when:** The person knows who can change the role and where, and nothing was done another way.

**Roles**

- **Owner**: Everything, including billing, and the only role that can make or change Owners and Admins.
- **Admin**: Everything, including billing: apps, teammates, Embarko keys, moving apps. Cannot change Owners or Admins.
- **Member**: Viewer on every app by default, or only some apps, with Contributor or Editor on the ones they are given it on. Can add new apps, and can edit the apps they added.
- **Billing**: Plan and billing only. No apps.

**Access to each app**

- **Viewer**: Open and use the app, and see its history. Nothing on the live app changes.
- **Contributor**: Their AI (you) changes the app on a preview (see previews.md) that an Editor puts live, reads logs, and downloads the app's code (unless an Editor turned that off). A deploy straight to the live app is refused: deploy with X-Preview instead.
- **Editor**: Publish to the live app, restore a version, change settings, secrets and domains, decide who can open it, delete or move it.

**Steps**

1. To add members, the person opens https://embarko.ai/app/people, clicks Invite members, and enters one or more emails, a role and, for a Member, their access: every app at one level, or only chosen apps. Only an Owner or Admin can invite members.
2. The new member gets an email and has that access as soon as they sign in.
3. Or the person copies the invite link from the same window and shares it. They can limit it to their company's email domain. Someone who opens it signs in and asks to join; an Owner or Admin approves them on Members.
4. To let a Member's AI change one app: the person opens the app's Access page, adds the member, and picks Editor in their row. If that member can already open every app, they choose this app only or every app.
5. To change someone's role or access, the person opens https://embarko.ai/app/people, finds them, and picks their Role (Admin, Member or Billing) and, for a Member, their Apps (Viewer, Contributor or Editor on every app, or only some apps). Owners are made with Make Owner. Only an Owner or Admin can.
6. If a reply says permission_denied, tell the person in one message (say_to_user.no_permission). Do not retry, use other tools, make a new Embarko key, or deploy under another name to get round it.

**Limits**

- You cannot change roles or app access, or invite members. The person does it on the app's Access page, or on Members for the workspace.
- A personal Embarko key can do exactly what its person can, in every workspace they are in.
- A shared workspace Embarko key is not limited by a role, and only an Owner or Admin can make one.
- Publishing a change to the live app needs Editor on it. A Member with less gets permission_denied when you deploy; nothing is published.
- Everyone who was in a workspace before roles existed is an Admin, and whoever made the workspace is its Owner. Someone added later without a role starts as a Member.

**Errors**

| Code | Status | Retry | What to do |
| --- | --- | --- | --- |
| `permission_denied` | 403 | No | The person who made this token is not allowed to do this. The reply names the permission and their access to the app (or their role). Nothing changed. Tell the person (say_to_user.no_permission); do not try another way round it. |

**What to tell the person**

- no_permission: "Your access ({your access to the app, or your role}) doesn't let me {what it was}. An Owner or Admin can give you more on Members: https://embarko.ai/app/people"

**Next:** Send the person to the app's Access page for access to that app, or to Members for the workspace.

**Related:** [claim](https://embarko.ai/docs/claim) · [move](https://embarko.ai/docs/move) · [errors](https://embarko.ai/docs/errors)

---

[Guide home](https://embarko.ai/docs) · JSON: add .json
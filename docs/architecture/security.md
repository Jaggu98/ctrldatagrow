# Security

How access works today, followed by what needs attention. This repository is public, so assume anything ever committed has been read.

## Do these first

| Action | Why |
| --- | --- |
| Change the admin password and remove it from `scripts/setup-admin.mjs` | [KI-02](../handoff/status-and-roadmap.md#ki-02) |
| Treat the committed Chrome profile as exposed | [KI-03](../handoff/status-and-roadmap.md#ki-03) |
| Replace the placeholder WhatsApp desk number | [KI-04](../handoff/status-and-roadmap.md#ki-04) |
| Move the admin account to a domain CDG controls | [KI-07](../handoff/status-and-roadmap.md#ki-07) |

## Authentication

Only administrators sign in, with email and password through Supabase Auth. Visitors have no accounts. The session is stored in the browser's local storage and refreshes automatically. There is no password reset, invitation or multi-factor flow in the interface.

## Authorization

The portal's interface treats **any** signed-in Supabase user as authenticated. It does not check `admin_users`. A non-admin sees an empty dashboard, because the database returns no rows. The policies are the protection, not the sign-in screen.

`is_admin()` accepts a match on user id or on email. This means:

- Control of a listed email address is enough to become an administrator, through sign-up or password reset.
- If public sign-up is on and email confirmation is off in Supabase, anyone can claim a listed address that has no account yet.

Recommended Supabase settings: public sign-up off, email confirmation on, and `user_id` filled in for every `admin_users` row.

When no Supabase variables are set, the portal opens without sign-in in "Local Preview Mode". It has no database to read, so nothing leaks, but a production build missing its variables will show the open portal.

## Keys

| Key | Where | Exposure |
| --- | --- | --- |
| `VITE_SUPABASE_ANON_KEY` | Browser bundle | Public by design; limited by policies |
| `SUPABASE_SERVICE_ROLE_KEY` | Express server, `setup-admin.mjs` | **Bypasses every policy.** Never prefix with `VITE_`. The script prints its first 15 characters, so do not share its output |

`.env` and its variants are ignored by Git. The search done for this documentation looked for key-shaped strings in history and found only files inside the Chrome profile; run a dedicated secret scanner before relying on that.

## Personal data

| Data | Location |
| --- | --- |
| Names, emails, phones, LinkedIn URLs | `speakers`, `campus_ambassadors`, `campus_bookings` |
| Speaker photos | `speaker-resumes` bucket or the `speakers` row |
| Approximate location | Sent to OpenStreetMap when "Live Location" is pressed |
| Names and phones in WhatsApp drafts | Sent to whichever number is opened |

The footer's "Academic Privacy" link goes nowhere, and there is no privacy policy, retention rule or deletion process ([KI-17](../handoff/status-and-roadmap.md#ki-17)). The Trust & Safety section promises encryption and deletion on request; nothing in this repository implements the deletion.

## Other weaknesses

- **Public writes are unlimited**: no CAPTCHA or rate limiting on three tables and two buckets ([KI-14](../handoff/status-and-roadmap.md#ki-14), [KI-16](../handoff/status-and-roadmap.md#ki-16)).
- **CSV exports** do not neutralise cells that begin with `=`, `+`, `-` or `@`, so an applicant can plant a spreadsheet formula ([KI-19](../handoff/status-and-roadmap.md#ki-19)).
- **Paid resource links** are readable by anyone through the public API ([KI-10](../handoff/status-and-roadmap.md#ki-10)).
- **Express server**: open CORS and no rate limiting ([KI-15](../handoff/status-and-roadmap.md#ki-15)).

## Reporting

There is no security contact or `SECURITY.md`. Agree on one, and do not open public issues for vulnerabilities.

# Security

How access works today, followed by what needs attention. This repository is public, so assume anything ever committed has been read.

## Do these first

| Action | Why |
| --- | --- |
| Change the admin password that was published | [KI-02](../handoff/status-and-roadmap.md#ki-02) |
| Treat the committed Chrome profile as exposed | [KI-03](../handoff/status-and-roadmap.md#ki-03) |
| Remove any admin account on a domain CDG does not control | [KI-07](../handoff/status-and-roadmap.md#ki-07) |

## Authentication

Only administrators sign in, with email and password through Supabase Auth. Visitors have no accounts. The session is stored in the browser's local storage and refreshes automatically. There is no password reset, invitation or multi-factor flow in the interface.

## Authorization

After sign-in, the portal asks the database whether the account is an administrator and shows a message if it is not. The policies are the real protection, not that message.

`is_admin()` matches the signed-in account's ID against `admin_users.user_id`. An email address alone gives no access.

Recommended Supabase settings: public sign-up off, email confirmation on, and `user_id` filled in for every `admin_users` row.

When no Supabase variables are set, the portal opens without sign-in and shows "Preview, no database connected". It has no database to read, so nothing leaks, but a production build missing its variables will show the open portal.

## Keys

| Key | Where | Exposure |
| --- | --- | --- |
| `VITE_SUPABASE_ANON_KEY` | Browser bundle | Public by design; limited by policies |
| `SUPABASE_SERVICE_ROLE_KEY` | Express server, `setup-admin.mjs` | **Bypasses every policy.** Never prefix with `VITE_` |

`.env` and its variants are ignored by Git. The search done for this documentation looked for key-shaped strings in history and found only files inside the Chrome profile; run a dedicated secret scanner before relying on that.

## Personal data

| Data | Location |
| --- | --- |
| Names, emails, phones, LinkedIn URLs | `speakers`, `campus_ambassadors`, `campus_bookings`, `hackathon_inquiries` |
| Speaker photos | Public `speaker-photos` bucket, or the `speakers` row if the upload failed. Older photos may be in `speaker-resumes` |
| Approximate location | Sent to OpenStreetMap when "Live Location" is pressed |
| Names and phones in WhatsApp drafts | Sent to whichever number is opened |

There is no privacy policy, retention rule or deletion process ([KI-17](../handoff/status-and-roadmap.md#ki-17)). The Trust & Safety section promises encryption and deletion on request; nothing in this repository implements the deletion.

## Other weaknesses

- **Spam**: the database allows five submissions per email address, per form, in 24 hours. There is no CAPTCHA, and photo uploads are not counted ([KI-16](../handoff/status-and-roadmap.md#ki-16)).
- **Speaker photos are public** to anyone who has the address. Do not store documents in that bucket.
- **Express server**: its submission limit is kept in memory, so it resets on restart and is not shared between processes ([KI-15](../handoff/status-and-roadmap.md#ki-15)).

## Reporting

There is no security contact or `SECURITY.md`. Agree on one, and do not open public issues for vulnerabilities.

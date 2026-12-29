# Developer handoff

For the team receiving this project. Read the [project overview](../overview/project-overview.md) first if you have not seen the site.

## In one minute

- React single page on Vercel, talking directly to Supabase. No application server is in use.
- Database policies are the security model. Read [row-level security](../architecture/database.md#row-level-security) before changing any data code.
- Bookings were being lost until the fixes of 29 December 2026 ([KI-01](status-and-roadmap.md#ki-01)). The code is live; whether its migration was run is unknown. [Check production now](status-and-roadmap.md#check-production-now).
- An admin password was published in Git history ([KI-02](status-and-roadmap.md#ki-02)).
- `npm test` checks the database rules and the services. See [Testing](../guides/testing.md).

## Access to transfer

None of this can be found in the repository. Ask the current owner, and transfer ownership rather than sharing passwords.

| Item | Ask |
| --- | --- |
| GitHub `Jaggu98/ctrldatagrow` | Admin rights. Should it stay public? |
| Vercel project | Owner, connected branch, environment variables |
| Domain `ctrldatagrow.in` | Registrar, DNS, renewal date |
| Domain `ctrldatagrow.com` | Does CDG own it? |
| Supabase production project | Organisation owner, plan, region, backups |
| Mailbox `connect@ctrldatagrow.in` | Who reads it? |
| WhatsApp desk number | The real number and who answers |
| Existing admins | List of `admin_users` rows |

## Questions only the owner can answer

1. Which SQL script was applied to production, and was anything changed by hand?
2. Does `campus_bookings` contain any rows submitted by the public?
3. Is the Express server running anywhere?
4. Are the sample experts real people who agreed to be shown?
5. Are the published statistics and guarantees accurate?
6. Should priced resources be sold, and how?

To answer the first two, run this read-only query in the production SQL editor:

```sql
SELECT policyname, tablename, cmd, roles FROM pg_policies
WHERE schemaname IN ('public', 'storage') ORDER BY tablename, cmd;

SELECT id, public FROM storage.buckets;

SELECT count(*), min(created_at), max(created_at) FROM public.campus_bookings;
```

## First week

| Day | Goal |
| --- | --- |
| 1 | Receive access. Change the admin password. Follow [Development setup](../guides/development-setup.md) |
| 2 | Run the queries above. Read [Data flows](../architecture/data-flows.md) and [Security](../architecture/security.md) |
| 3 | Run the new migration on a development project and submit every form |
| 4 | Finish [Check production now](status-and-roadmap.md#check-production-now) and test the live forms |
| 5 | Agree on the [roadmap](status-and-roadmap.md#roadmap) with the owner |

## Where to change things

| Task | Files |
| --- | --- |
| Add a field to a form | Migration, `full_schema.sql`, `src/types/database.ts`, the service, the form, `AdminDashboard.tsx`, CSV function |
| Add a page section | New file in `src/components/`, `App.tsx`, links in `Navbar.tsx` and `Footer.tsx` |
| Change who can see data | A new migration with policy changes, tested as `anon` and as an admin |
| Edit a WhatsApp message | `src/services/whatsappService.ts` |
| Add or edit a mentor | `src/data/mentors.ts`, photo in `public/images/mentors/`; see [Mentor badges](../guides/content-and-media.md#mentor-badges) |
| Change text, figures or photos | [Content and media](../guides/content-and-media.md) |

## Traps

1. `mockData.ts` is live content.
2. Overlays keep their state when closed.
3. An update that changes no row is not an error; check for it.
4. Older speaker rows may keep the photo in `resume_url`.
5. Every schema change goes in two places: a migration and `full_schema.sql`.
6. The founder's figures are in both `FounderVision.tsx` and `mentors.ts`.
7. `public/GALLAERY/` is misspelled, unused and still published.

## Handoff checklist

- [ ] All access in the table above transferred
- [ ] Admin password changed and former members removed
- [ ] Production schema compared with the repository
- [ ] Owner's questions answered and recorded here
- [ ] New team has run the site locally and deployed once
- [ ] Urgent issues assigned

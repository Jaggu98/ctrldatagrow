# Supabase

The database behind Ctrl + Data + Grow: tables, access policies, storage buckets and starter resources.

| File | Use |
| --- | --- |
| [`full_schema.sql`](full_schema.sql) | A new project. Run it once |
| [`migrations/`](migrations) | An existing project. Run only the files it has not had, in date order |

| Migration | Adds |
| --- | --- |
| [`20261027_init_speakers_and_ambassadors.sql`](migrations/20261027_init_speakers_and_ambassadors.sql) | `speakers`, `campus_ambassadors`, `admin_users`, their triggers and policies |
| [`20261103_add_photo_url_to_speakers.sql`](migrations/20261103_add_photo_url_to_speakers.sql) | `speakers.photo_url` |
| [`20261128_campus_bookings_and_resources.sql`](migrations/20261128_campus_bookings_and_resources.sql) | `campus_bookings`, `resources` |
| [`20261229_submission_and_access_fixes.sql`](migrations/20261229_submission_and_access_fixes.sql) | `hackathon_inquiries`, the `speaker-photos` bucket, submission limits, administrators recognised by account ID |

Scripts are pasted into the Supabase SQL editor by hand. Nothing records which ones production has had, so note the date and file name in the pull request.

Before running the last migration on an existing project, read [Check production now](../docs/handoff/status-and-roadmap.md#check-production-now).

## Where to read more

- Tables, triggers, policies and storage: [Database](../docs/architecture/database.md)
- Creating a project and an administrator: [Development setup](../docs/guides/development-setup.md#connect-a-database)
- Keys and variables: [Configuration](../docs/guides/configuration.md)
- The optional REST API: [Backend API](../docs/architecture/backend-api.md#express-server)

An administrator needs a row in `admin_users` with `user_id` filled in. An email address alone gives no access.

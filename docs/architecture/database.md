# Database

PostgreSQL on Supabase. The schema is applied by pasting SQL into the Supabase SQL editor; there is no Supabase CLI configuration and no record in the repository of what production has run.

## Which script to run

| | [`full_schema.sql`](../../supabase/full_schema.sql) | [`migrations/`](../../supabase/migrations) in date order |
| --- | --- | --- |
| Tables, triggers, policies | All five tables | All five tables |
| `speaker-resumes` bucket | **Public**, anyone can read | **Private**, admins only |
| Seeds the `admin_users` record | Yes | No, add it by hand |
| Explicit grants on `speakers`, `campus_ambassadors`, `admin_users` | Yes | No, relies on Supabase defaults |

Use `full_schema.sql` for a new project, then decide on the bucket ([KI-09](../handoff/status-and-roadmap.md#ki-09)). Both create the bucket with `ON CONFLICT DO NOTHING`, so running the other script later does not change an existing bucket's visibility.

**Do not run either seed twice.** `resources` has no unique key on title, so its `ON CONFLICT DO NOTHING` never matches and each run adds five more rows. This was confirmed locally.

## Tables

```mermaid
erDiagram
  AUTH_USERS ||--o| ADMIN_USERS : "user_id"
  AUTH_USERS |o--o{ SPEAKERS : "reviewed_by"
  AUTH_USERS |o--o{ CAMPUS_AMBASSADORS : "reviewed_by"
  AUTH_USERS |o--o{ CAMPUS_BOOKINGS : "reviewed_by"
  ADMIN_USERS {
    uuid id PK
    uuid user_id FK "nullable"
    text email UK
    text role "admin or super_admin"
    text full_name
  }
  SPEAKERS {
    uuid id PK
    text registration_id UK
    text full_name
    text email
    text phone
    text linkedin_url
    text topics
    text photo_url
    text status
  }
  CAMPUS_AMBASSADORS {
    uuid id PK
    text application_id UK
    text full_name
    text college_name
    text outreach_plan
    text status
  }
  CAMPUS_BOOKINGS {
    uuid id PK
    text booking_id UK
    text institution_name
    text contact_person
    text official_email
    text preferred_date
    text status
  }
  RESOURCES {
    uuid id PK
    text title
    text type
    text category
    numeric price
    text link_url
    boolean is_published
  }
```

Submissions are not linked to each other: a booking does not reference a speaker, and applicants have no accounts.

### Shared columns

`speakers`, `campus_ambassadors` and `campus_bookings` all have `status`, `internal_notes`, `reviewed_by`, `reviewed_at`, `created_at` and `updated_at`.

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> under_review
  pending --> approved
  pending --> rejected
  under_review --> approved
  under_review --> rejected
```

The database only checks that the value is one of the four; it does not enforce transitions. The portal has buttons for `approved` and `rejected` only.

### `speakers`

Required: `full_name`, `email`, `phone`, `designation`, `company`, `preferred_mode`, `linkedin_url`, `topics`. Optional: `portfolio_url`, `speaking_experience`, `fee_range`, `resume_url`, `photo_url`. `agree_verify` defaults to `true`. `resume_url` holds the photo, not a résumé.

### `campus_ambassadors`

Required: `full_name`, `email`, `phone`, `college_name`, `city_state`, `branch`, `year_of_study`, `linkedin_url`, `outreach_plan`. Optional: `club_involvement`, `resume_url` (never set by the form).

### `campus_bookings`

Required: `institution_name`, `contact_person`, `designation`, `official_email`, `phone_number`, `department`, `program_type`, `preferred_topic`, `participants`, `preferred_date`, `delivery_mode`, `session_duration`, `venue`. Optional: `college_location`, `alternative_date`, `budget_range`, `requirements`. Dates are `TEXT`, so the database cannot validate or reliably sort them.

### `resources`

| Column | Allowed values |
| --- | --- |
| `type` | `book`, `guide`, `toolkit`, `blueprint`, `cheatsheet` |
| `category` | `analytics`, `sql`, `bi`, `python`, `career`, `general` |
| `badge_type` | `free`, `premium`, `official`, `doc` |

`price` is in rupees; 0 means free. `is_published = false` hides a row from the public.

### `admin_users`

The list of administrators. `user_id` may be null, in which case access depends on the email alone. `role` distinguishes `admin` and `super_admin`, but no policy or code treats them differently.

## Triggers and functions

| Function | Fires | Effect |
| --- | --- | --- |
| `handle_updated_at()` | Before update on the three submission tables and `resources` | Sets `updated_at` |
| `generate_speaker_reg_id()`, `generate_ambassador_app_id()`, `generate_booking_ref_id()` | Before insert | Fill the reference ID when empty. The website always sends one, so these are a fallback |
| `is_admin()` | Called by policies | True for the service role, or when the signed-in user's id **or email** is in `admin_users` |

`is_admin()` is `SECURITY DEFINER` without a fixed `search_path`; pin it when next editing the schema.

## Row-level security

Enabled on all five tables.

| Table | Anonymous visitor | Signed in, not admin | Admin |
| --- | --- | --- | --- |
| `speakers`, `campus_ambassadors`, `campus_bookings` | Insert, only with `status = 'pending'` and key fields filled | Same as anonymous | Select, update, delete |
| `resources` | Select published | Select published | Everything |
| `admin_users` | Nothing | Own record only | Everything, including adding admins |

Three consequences that surprise people:

1. **Anonymous inserts must not ask for the row back.** `.insert().select()` becomes `INSERT … RETURNING`, which also needs select permission. Speakers and ambassadors use plain `.insert()` and work. Bookings add `.select()` and are rejected: [KI-01](../handoff/status-and-roadmap.md#ki-01).
2. **A blocked update is not an error.** It affects zero rows, and the client sees success ([KI-11](../handoff/status-and-roadmap.md#ki-11)).
3. **Policies need table grants too.** The scripts never grant `UPDATE` or `DELETE` on the submission tables to `authenticated`. They rely on Supabase's default privileges; without those, admin updates fail with `permission denied`.

### How this was checked

Both script sets were run in PGlite (PostgreSQL compiled to WebAssembly) with minimal stand-ins for the `auth` and `storage` schemas, and the operations above were executed as `anon`, a non-admin and an admin, with and without default grants. This confirms the SQL's behaviour, not the state of production.

## Storage

| Bucket | Used for | Upload | Read |
| --- | --- | --- | --- |
| `speaker-resumes` | Speaker photos | Anyone | Depends on the script used, see above |
| `ambassador-resumes` | Nothing yet | Anyone | Admins |

The upload policy checks only the bucket name. A comment mentions a 10 MB limit, but none is set ([KI-14](../handoff/status-and-roadmap.md#ki-14)).

## Changing the schema

1. Add `supabase/migrations/YYYYMMDD_description.sql`. Do not edit an older migration.
2. Make the same change in `full_schema.sql`.
3. Update [`src/types/database.ts`](../../src/types/database.ts), which is written by hand.
4. Update the service, the form and this page.
5. Apply it to a non-production project first, then to production.

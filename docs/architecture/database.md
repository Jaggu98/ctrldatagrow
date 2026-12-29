# Database

PostgreSQL on Supabase. The schema is applied by pasting SQL into the Supabase SQL editor; there is no Supabase CLI configuration and no record in the repository of what production has run.

## Which script to run

| Situation | Run |
| --- | --- |
| New project | [`full_schema.sql`](../../supabase/full_schema.sql) once |
| Existing project | Only the [migrations](../../supabase/migrations) it has not had, in date order |

The latest is `20261229_submission_and_access_fixes.sql`. It can be run again safely. Read [Check production now](../handoff/status-and-roadmap.md#check-production-now) first, because it changes how administrators are recognised.

Neither route creates an administrator; see [Development setup](../guides/development-setup.md#create-an-administrator).

## Tables

```mermaid
erDiagram
  AUTH_USERS ||--o| ADMIN_USERS : "user_id"
  AUTH_USERS |o--o{ SPEAKERS : "reviewed_by"
  AUTH_USERS |o--o{ CAMPUS_AMBASSADORS : "reviewed_by"
  AUTH_USERS |o--o{ CAMPUS_BOOKINGS : "reviewed_by"
  AUTH_USERS |o--o{ HACKATHON_INQUIRIES : "reviewed_by"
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
  HACKATHON_INQUIRIES {
    uuid id PK
    text inquiry_id UK
    text inquiry_type "college or sponsor"
    text organization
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

The four submission tables all have `status`, `internal_notes`, `reviewed_by`, `reviewed_at`, `created_at` and `updated_at`.

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> under_review
  pending --> approved
  pending --> rejected
  under_review --> approved
  under_review --> rejected
```

The database only checks that the value is one of the four; it does not enforce transitions. The portal sets every status except back to `pending`.

### `speakers`

Required: `full_name`, `email`, `phone`, `designation`, `company`, `preferred_mode`, `linkedin_url`, `topics`. Optional: `portfolio_url`, `speaking_experience`, `fee_range`, `resume_url`, `photo_url`. `agree_verify` defaults to `true`. Older rows may hold the photo in `resume_url` too.

### `campus_ambassadors`

Required: `full_name`, `email`, `phone`, `college_name`, `city_state`, `branch`, `year_of_study`, `linkedin_url`, `outreach_plan`. Optional: `club_involvement`, `resume_url` (never set by the form).

### `campus_bookings`

Required: `institution_name`, `contact_person`, `designation`, `official_email`, `phone_number`, `department`, `program_type`, `preferred_topic`, `participants`, `preferred_date`, `delivery_mode`, `session_duration`, `venue`. Optional: `college_location`, `alternative_date`, `budget_range`, `requirements`. Dates are `TEXT`, so the database cannot validate or reliably sort them.

### `hackathon_inquiries`

Required: `inquiry_type`, `contact_name`, `email`, `phone`, `organization`. Optional: `event_or_tier`, `expected_scale`, `notes`.

### `resources`

| Column | Allowed values |
| --- | --- |
| `type` | `book`, `guide`, `toolkit`, `blueprint`, `cheatsheet` |
| `category` | `analytics`, `sql`, `bi`, `python`, `career`, `general` |
| `badge_type` | `free`, `premium`, `official`, `doc` |

`price` is in rupees; 0 means free. `is_published = false` hides a row from the public.

### `admin_users`

The list of administrators. Access depends on `user_id`. A row without one gives no access. `role` distinguishes `admin` and `super_admin`, but no policy or code treats them differently.

## Triggers and functions

| Function | Fires | Effect |
| --- | --- | --- |
| `handle_updated_at()` | Before update on the four submission tables and `resources` | Sets `updated_at` |
| `generate_speaker_reg_id()`, `generate_ambassador_app_id()`, `generate_booking_ref_id()` | Before insert | Fill the reference ID when empty. The website always sends one, so these are a fallback |
| `is_admin()` | Called by policies | True for the service role, or when the signed-in user's id is in `admin_users` |
| `guard_public_submission()` | Before insert on the four submission tables | Unless the user is an admin: clears notes and reviewer fields, and refuses a sixth submission from one email address in 24 hours |

## Row-level security

Enabled on all six tables.

| Table | Anonymous visitor | Signed in, not admin | Admin |
| --- | --- | --- | --- |
| The four submission tables | Insert, only with `status = 'pending'` and key fields filled | Same as anonymous | Select, update, delete |
| `resources` | Select published, except priced items with a real link | Same as anonymous | Everything |
| `admin_users` | Nothing | Own record only | Read all. Adding admins needs a table grant the scripts do not give; use the SQL editor |

Three consequences that surprise people:

1. **Anonymous inserts must not ask for the row back.** `.insert().select()` becomes `INSERT … RETURNING`, which also needs select permission and is refused.
2. **A blocked update is not an error.** It affects zero rows. `reviewRecord` checks for this; do the same in new code.
3. **Policies need table grants too.** The latest migration grants them explicitly.

### How this was checked

`tests/database.test.ts` runs the SQL in PGlite (PostgreSQL compiled to WebAssembly) with small stand-ins for the `auth` and `storage` schemas and performs these operations as a visitor, a non-admin and an admin. This confirms the SQL, not the state of production.

## Storage

| Bucket | Used for | Upload | Read |
| --- | --- | --- | --- |
| `speaker-photos` | Speaker photos | Anyone: JPEG, PNG or WebP up to 5 MB | Anyone |
| `speaker-resumes` | Photos from before this change | Nobody | As it was set up: public or admins only |
| `ambassador-resumes` | Nothing | Nobody | Admins |

The migration does not change the visibility of the two older buckets, so existing photos keep working.

## Changing the schema

1. Add `supabase/migrations/YYYYMMDD_description.sql`. Do not edit an older migration.
2. Make the same change in `full_schema.sql`.
3. Update [`src/types/database.ts`](../../src/types/database.ts), which is written by hand.
4. Update the service, the form and this page.
5. Apply it to a non-production project first, then to production.

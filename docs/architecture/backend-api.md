# Backend API

There are two ways to reach the database. **The website uses only the first.**

| | Service layer | Express server |
| --- | --- | --- |
| Location | `src/services/*.ts` | `server/index.mjs` |
| Runs in | Browser | Node process |
| Key | Anon key or admin session | Service-role key |
| Authorization | Row-level security | `requireAdmin` middleware |
| Covers | Speakers, ambassadors, bookings, resources | Speakers and ambassadors only |
| Status | In use | Not called by any code in this repository |

## Service layer

### Results

Submissions return `SubmissionResponse<T>` from [`src/types/database.ts`](../../src/types/database.ts): `{ success, data?, referenceId?, error? }`. Admin reads return the rows, a count and an optional `error`. Functions do not throw for expected failures.

### [`speakerService.ts`](../../src/services/speakerService.ts)

| Function | Purpose |
| --- | --- |
| `validateSpeakerInput` | Required fields; email shape; at least 8 phone characters; LinkedIn URL contains `linkedin.com` |
| `submitSpeakerApplication` | Validate, attach photo, insert, retry |
| `uploadSpeakerPhoto` | Upload to bucket `speaker-resumes` under `speakers/`; returns `null` on failure |
| `compressImageToDataUrl` | Resize to a JPEG data URL, used when the upload fails |
| `fetchSpeakers`, `updateSpeakerStatus` | Admin list and status |
| `exportSpeakersToCsv` | Returns a CSV string |

The photo URL is written to both `photo_url` and `resume_url`. If the database lacks `photo_url`, the insert is repeated without it.

### [`ambassadorService.ts`](../../src/services/ambassadorService.ts)

`validateAmbassadorInput`, `submitCampusAmbassador`, `fetchCampusAmbassadors`, `updateAmbassadorStatus`, `exportAmbassadorsToCsv`. Same shape as speakers, without files. The outreach plan needs at least 10 characters.

### [`campusBookingService.ts`](../../src/services/campusBookingService.ts)

`submitCampusBooking`, `fetchCampusBookings`, `updateBookingStatus`, `exportBookingsToCsv`. It differs from the other two:

- It reports **success even when the insert fails** ([KI-01](../handoff/status-and-roadmap.md#ki-01)).
- It does not retry or check that Supabase is configured.
- Reads are limited to 50 rows by default, and the portal has no paging.
- The CSV function downloads the file itself instead of returning text.

### [`resourceService.ts`](../../src/services/resourceService.ts)

`fetchPublicResources`, `fetchAdminResources`, `createResource`, `updateResource`, `deleteResource`. Public reads fall back to five built-in `DEFAULT_RESOURCES` on error or an empty table. Admin reads also fall back on error, so the CMS can show samples whose IDs do not exist in the database.

### [`whatsappService.ts`](../../src/services/whatsappService.ts)

Six message templates, number formatting (ten digits gain the prefix `91`) and `openWhatsApp`. It makes no network request; see [Integrations](integrations.md#whatsapp).

### Retry

Speaker and ambassador inserts try three times, waiting 400 ms then 800 ms. Every error is retried, including permission errors that cannot succeed. The reference ID stays the same across attempts, so the unique constraint prevents duplicates; if a first attempt was saved but its response was lost, the retry reports a duplicate-key error.

## Express server

Start it with the environment loaded. The server does not read `.env` by itself:

```bash
node --env-file=.env server/index.mjs
```

`npm run server` works only if the variables are already in the shell. Without them, the registration endpoints return **201 with simulated data and save nothing** ([KI-15](../handoff/status-and-roadmap.md#ki-15)).

| Method and path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/health` | None | Status and `supabaseConfigured` |
| `POST /api/speakers/register` | None | Create a speaker application |
| `GET /api/admin/speakers` | Admin | List |
| `PATCH /api/admin/speakers/:id/status` | Admin | Change status |
| `POST /api/campus-ambassadors/register` | None | Create an ambassador application |
| `GET /api/admin/campus-ambassadors` | Admin | List |
| `PATCH /api/admin/campus-ambassadors/:id/status` | Admin | Change status |

### Register

JSON body, camelCase. A successful call returns `201 { success, referenceId, data }`.

| Endpoint | Required | Optional |
| --- | --- | --- |
| Speakers | `fullName`, `email`, `phone`, `designation`, `company`, `topics`, `linkedinUrl` | `preferredMode`, `portfolioUrl`, `speakingExperience`, `feeRange`, `agreeVerify`, `resumeUrl` |
| Ambassadors | `fullName`, `email`, `phone`, `collegeName`, `cityState`, `branch`, `linkedinUrl`, `outreachPlan` | `yearOfStudy`, `clubInvolvement`, `resumeUrl` |

Validation errors return `400 { error }`; database errors return `500 { success: false, error }` with the database's own message. There is no `photoUrl` support.

### Admin endpoints

Send `Authorization: Bearer <Supabase access token>`.

- `GET` accepts `status`, `search`, `limit` (default 50) and `offset`, and returns `{ speakers | ambassadors, total }`.
- `PATCH` takes `{ "status": "pending|under_review|approved|rejected", "internalNotes": "…" }`. Unlike the portal, it records `reviewed_by` and `reviewed_at`.

```mermaid
sequenceDiagram
  participant C as Client
  participant E as Express
  participant S as Supabase
  C->>E: Request with bearer token
  alt Header missing
    E-->>C: 401
  else
    E->>S: auth.getUser(token)
    alt Token invalid
      E-->>C: 401
    else
      E->>S: Look up admin_users by user_id or email
      alt No record
        E-->>C: 403
      else
        E->>S: Query with service-role key
        E-->>C: 200
      end
    end
  end
```

### Before using it in production

CORS accepts every origin; there is no rate limiting; search text is placed in a PostgREST filter without escaping, so commas and parentheses break it. If it runs with the anon key instead of the service-role key, its `insert().select()` calls fail for the same reason as KI-01.

The default export and the `NODE_ENV=test` check let a test import the app without opening a port. No such tests exist yet.

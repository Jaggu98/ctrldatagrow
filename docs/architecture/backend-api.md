# Backend API

There are two ways to reach the database. **The website uses only the first.**

| | Service layer | Express server |
| --- | --- | --- |
| Location | `src/services/*.ts` | `server/index.mjs` |
| Runs in | Browser | Node process |
| Key | Anon key or admin session | Service-role key |
| Authorization | Row-level security | `requireAdmin` middleware |
| Covers | Speakers, ambassadors, bookings, hackathon inquiries, resources | Speakers and ambassadors only |
| Status | In use | Not called by any code in this repository |

## Service layer

### Results

Submissions return `SubmissionResponse<T>` from [`src/types/database.ts`](../../src/types/database.ts): `{ success, data?, referenceId?, error? }`. Admin reads return the rows, a count and an optional `error`; admin changes return `{ success, error? }`. Functions do not throw for expected failures.

Shared behaviour lives in two files: [`submission.ts`](../../src/lib/submission.ts) saves public forms, and [`adminRecords.ts`](../../src/lib/adminRecords.ts) lists and reviews records. `reviewRecord` treats a change that touched no row as a failure and records the reviewer and time.

### [`speakerService.ts`](../../src/services/speakerService.ts)

| Function | Purpose |
| --- | --- |
| `validateSpeakerInput` | Required fields, email and phone shape, a real `linkedin.com` address, a photo |
| `submitSpeakerApplication` | Validate, attach photo, insert, retry |
| `uploadSpeakerPhoto` | Upload to bucket `speaker-photos`; returns `null` on failure |
| `compressImageToDataUrl` | Resize to a JPEG data URL, used when the upload fails |
| `fetchSpeakers`, `updateSpeaker` | Admin list; status and notes |
| `exportSpeakersToCsv` | Returns a CSV string |

The photo address goes in `photo_url`. If the database lacks that column, `resume_url` is used instead.

### [`ambassadorService.ts`](../../src/services/ambassadorService.ts)

`validateAmbassadorInput`, `submitCampusAmbassador`, `fetchCampusAmbassadors`, `updateAmbassador`, `exportAmbassadorsToCsv`. Same shape as speakers, without files. The outreach plan needs at least 10 characters.

### [`campusBookingService.ts`](../../src/services/campusBookingService.ts) and [`hackathonService.ts`](../../src/services/hackathonService.ts)

`submitCampusBooking`, `fetchCampusBookings`, `updateBooking`, `exportBookingsToCsv`, and the matching four for hackathon inquiries. Same shape as ambassadors.

### [`resourceService.ts`](../../src/services/resourceService.ts)

`fetchPublicResources`, `fetchAdminResources`, `createResource`, `updateResource`, `deleteResource`. Public reads fall back to five built-in `DEFAULT_RESOURCES` on error or an empty table; admin reads report the error. `getResourceLink` returns a link only for a free resource with a real address.

### [`whatsappService.ts`](../../src/services/whatsappService.ts)

Message templates, number formatting (ten digits gain the prefix `91`) and `openWhatsApp`. It makes no network request; see [Integrations](integrations.md#whatsapp).

### Saving and retrying

`insertSubmission` inserts without asking for the row back, which visitors may not do. It tries up to three times, but only after a network or server error; a refusal is reported at once. The reference ID stays the same across attempts, so a retry cannot create a second record.

## Express server

```bash
npm run server
```

This loads `.env` when it exists. Without the URL and service-role key, every endpoint except health answers **503**.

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

Validation errors return `400 { error }`; database errors return `500` with a general message, and the detail is logged on the server. There is no `photoUrl` support.

### Admin endpoints

Send `Authorization: Bearer <Supabase access token>`.

- `GET` accepts `status`, `search`, `limit` (default 50, at most 200) and `offset`, and returns `{ speakers | ambassadors, total }`.
- `PATCH` takes `{ "status": "pending|under_review|approved|rejected", "internalNotes": "…" }`. Like the portal, it records `reviewed_by` and `reviewed_at`.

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

- The submission limit (10 an hour per address) is kept in memory: it resets on restart and is per process.
- Behind a proxy, set Express `trust proxy` so the limit sees the visitor's address.
- Bookings, hackathon inquiries and resources are missing.

The default export and the `NODE_ENV=test` check let a test import the app without opening a port.

# Testing

```bash
npm test
```

The tests need no database, network or `.env`. [CI](../../.github/workflows/ci.yml) runs them on every pull request and every push to `main`, followed by the build and `npm audit`.

| File | Checks |
| --- | --- |
| [`database.test.ts`](../../tests/database.test.ts) | Runs the real SQL in PGlite, a small Postgres engine, and checks what a visitor, a non-admin and an admin can do |
| [`submission.test.ts`](../../tests/submission.test.ts) | A refused save is reported as a failure; only network and server errors are retried |
| [`helpers.test.ts`](../../tests/helpers.test.ts) | CSV safety, validators, search text, resource links |
| [`server.test.ts`](../../tests/server.test.ts) | The Express server refuses work when it is not configured |

PGlite uses small stand-ins for Supabase's `auth` and `storage` schemas. It proves the SQL, not the state of production.

## Before every pull request

1. `npm test` and `npm run build` pass.
2. The browser console is clean on the page you changed.
3. The layout holds at 375, 768 and 1280 pixels without sideways scrolling.
4. The manual checks for the area you touched.

## Manual checks

Use a development Supabase project. **For every form, confirm the row exists in the database.**

| Area | Check |
| --- | --- |
| Speaker form | Refused without a photo; `photo_url` is a URL in `speaker-photos`, not a long `data:` string |
| Ambassador form | An invalid LinkedIn URL is refused; a valid submission creates a row |
| Booking form | Choices made in "Plan your campus session" appear in the form and in the saved row |
| Hackathon form | College and sponsor inquiries both create a row |
| Any form, database unreachable | An error is shown and the typed text stays |
| Mentor badges | On a 1366 × 768 laptop, all four badges and every ribbon are visible without scrolling; each ribbon opens the right profile |
| Resources | Filters and search combine; an unpublished item is hidden |
| Admin | Approve and notes persist after refresh; paging works past 50 rows |
| Admin as non-admin | Sign in as a user absent from `admin_users`: a message says there is no access |
| URLs | `/register` and `/admin` open directly on the deployed site; Back closes them |
| Keyboard | Tab stays inside an open overlay; Escape closes it |
| WhatsApp | Correct number and text; do not press send during a test |

## Not covered

There are no browser tests or linting. The most useful next step is one browser test per form that checks the stored row.

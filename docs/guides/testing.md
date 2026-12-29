# Testing

**There are no automated tests, linting or continuous integration.** The only automatic check is `npm run build`, which type-checks `src/` and bundles. It passed on 29 December 2026.

## Before every pull request

1. `npm run build` finishes without errors.
2. The browser console is clean on the page you changed.
3. The layout holds at 375, 768 and 1280 pixels without sideways scrolling.
4. The manual checks for the area you touched.

## Manual checks

Use a development Supabase project. **For every form, confirm the row exists in the database.** The confirmation screen is not proof.

| Area | Check |
| --- | --- |
| Speaker form | Submits with and without a photo; the row appears with status `pending`; `photo_url` is a URL, not a long `data:` string |
| Ambassador form | Invalid LinkedIn URL is refused; a valid submission creates a row |
| Booking form | The row exists (fails today, KI-01); the chosen format appears (fails today, KI-08) |
| Resources | Filters and search combine; an unpublished item is hidden |
| Admin | Wrong password shows an error; approve persists after refresh; sign-out returns to the sign-in form |
| Admin as non-admin | Sign in as a user absent from `admin_users`: every tab is empty |
| URLs | `/register` and `#admin` open their overlays; Back closes them |
| Gallery | Adding a photo updates the page; arrows and Escape work in the lightbox |
| WhatsApp | Correct number and text; do not press send during a test |

## What to automate first

1. **Policies.** Run the SQL in a throwaway database and assert what `anon`, a non-admin and an admin can do. This would have caught KI-01. PGlite works with small stand-ins for `auth` and `storage`; `supabase start` is closer to production.
2. **Service functions** with Vitest: validators, `formatWhatsAppNumber`, CSV output, and "a failed insert returns `success: false`".
3. **Express** with Supertest. The app is exported and does not listen when `NODE_ENV=test`.
4. **One browser test per form** with Playwright, asserting on the stored row.
5. **CI** that runs `npm ci`, `npm run build` and the tests on each pull request.

These tools are suggestions; none is installed.

# Technical decisions

No decision records existed. The entries below are **inferred from the code and commit history**, not from the original authors. "Reason" is the most likely explanation; confirm it with the team before treating it as intent.

## 1. The browser talks directly to Supabase

- **Evidence:** every service imports the browser client; the Express server is unused.
- **Likely reason:** no server to host or maintain.
- **Cost:** all authorization rests on SQL policies, validation can be skipped, and there is nowhere to add rate limiting, email or payments.
- **Revisit when:** adding payments, notifications or spam protection. Supabase Edge Functions or Vercel functions would fit without a separate server.

## 2. An Express server is kept in the repository

- **Evidence:** `server/index.mjs` implements speakers and ambassadors but not bookings or resources, which were added later.
- **Likely reason:** an alternative for privileged operations, as the original backend guide described.
- **Cost:** a second copy of the validation rules that has already drifted.
- **Recommendation:** choose one path. Remove the server, or make it the only write path.

## 3. One page with no router

- **Evidence:** `App.tsx` reads `window.location` itself.
- **Likely reason:** a scrolling marketing page needs only two extra URLs.
- **Cost:** edge cases in back and close behaviour; the admin portal is an overlay on the marketing page, though its code loads only when opened.
- **Revisit when:** a third real page is needed.

## 4. Reference IDs are created in the browser

- **Evidence:** `createReferenceId` in `src/lib/submission.ts`. The database triggers can also create IDs.
- **Reason:** an anonymous visitor cannot read the inserted row, so the browser must already know the ID.
- **Cost:** two visitors could draw the same ID; the unique constraint refuses the second, who can submit again.

## 5. Submissions fail softly

- **Evidence:** photo upload falls back to a data URL; resources fall back to samples. Bookings once fell back to success, which lost leads ([KI-01](../handoff/status-and-roadmap.md#ki-01)).
- **Likely reason:** never lose a lead, and keep the site presentable before the database exists.
- **Rule since 29 December 2026:** fall back when reading; report failures when writing.

## 6. The gallery manifest is generated and committed

- **Evidence:** `generate-gallery.mjs`, `galleryManifest.json`.
- **Likely reason:** add a photo by dropping in a file.
- **Cost:** captions must be written separately in `gallery-meta.json`.

## 7. WhatsApp links instead of a messaging API

- **Likely reason:** no cost, approval or server needed, and WhatsApp is how the audience communicates.
- **Cost:** nothing is automatic, logged or guaranteed.

## 8. Hex colours in markup

- **Evidence:** about 1,100 hex values in components, although tokens exist.
- **Likely reason:** matching a brand deck closely.
- **Cost:** a palette change touches almost every file. New code should use the tokens ([Coding standards](../guides/coding-standards.md#styling)).

## Adding a decision

Append an entry with the date, context, choice, alternatives and consequences. Do not rewrite old entries; add a new one that supersedes them.

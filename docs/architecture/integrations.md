# Integrations

| Service | Purpose | Credentials | If unavailable |
| --- | --- | --- | --- |
| Supabase | Database, auth, storage | Anon key; service-role key for server tools | Speaker and ambassador forms show an error; bookings falsely succeed; resources show samples |
| WhatsApp (`wa.me`) | Draft messages | None | The link fails to open |
| OpenStreetMap Nominatim | Place name from coordinates | None | Coordinates are used instead |
| Google Fonts | Inter typeface | None | System font |
| Unsplash | Cover images for sample resources | None | Broken covers |
| Vercel | Hosting | Vercel account | Site offline |

LinkedIn, YouTube, Topmate and Quora are ordinary links. There is no analytics, error tracking, email or payment integration.

## Supabase

One client is created in [`src/lib/supabase.ts`](../../src/lib/supabase.ts). If the variables are missing, it logs a warning and uses `https://placeholder.supabase.co` so the page still renders. Check `isSupabaseConfigured()` before relying on it. See [Database](database.md) and [Configuration](../guides/configuration.md).

## WhatsApp

This is not the WhatsApp Business API. [`whatsappService.ts`](../../src/services/whatsappService.ts) builds a `https://wa.me/<number>?text=…` link and opens a tab. **A person must press send**, and the app cannot tell whether they did.

| Template | Opened by | Recipient |
| --- | --- | --- |
| `getSpeakerSubmissionUserMessage` | Applicant, after submitting | The applicant's own number |
| `getSpeakerSubmissionAdminAlert` | Applicant, after submitting | CDG desk |
| `getCampusBookingUserMessage` | College, after submitting | The college's own number |
| `getCampusBookingAdminAlert` | College, after submitting | CDG desk |
| `getSpeakerApprovedConfirmationMessage` | Admin | Speaker |
| `getCampusBookingApprovedConfirmationMessage` | Admin | College |

The "Receive WhatsApp Acknowledgement" button opens a chat from the visitor to themselves. CDG does not send anything.

Fix before relying on this: the desk number is a placeholder ([KI-04](../handoff/status-and-roadmap.md#ki-04)), and the templates link to `ctrldatagrow.com`, which does not resolve ([KI-07](../handoff/status-and-roadmap.md#ki-07)).

## OpenStreetMap Nominatim

Used only when a visitor presses "Live Location" in the booking form and grants permission. The browser sends latitude and longitude to `nominatim.openstreetmap.org/reverse`. The public service has a usage policy with low request limits and attribution requirements; review it before traffic grows.

## Hosting

`https://ctrldatagrow.in` answered with Vercel headers on 29 December 2026. See [Deployment](../guides/deployment.md).

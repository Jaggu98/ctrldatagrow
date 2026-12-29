# Integrations

| Service | Purpose | Credentials | If unavailable |
| --- | --- | --- | --- |
| Supabase | Database, auth, storage | Anon key; service-role key for server tools | Forms show an error; resources show samples |
| WhatsApp (`wa.me`) | Draft messages | None | The link fails to open |
| OpenStreetMap Nominatim | Place name from coordinates | None | Coordinates are used instead |
| Google Fonts | Inter; Manrope and Instrument Serif for the mentors section | None | System font |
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
| `getSpeakerSubmissionAdminAlert` | Applicant, after submitting | CDG desk, if its number is set |
| `getCampusBookingUserMessage` | College, after submitting | The college's own number |
| `getCampusBookingAdminAlert` | College, after submitting | CDG desk, if its number is set |
| `getSpeakerApprovedConfirmationMessage` | Admin | Speaker |
| `getCampusBookingApprovedConfirmationMessage` | Admin | College |
| `getStatusUpdateMessage` | Admin, for any other status | Applicant or college |

"Keep a copy on WhatsApp" opens a chat from the visitor to themselves. CDG does not send anything.

Set the desk number in `VITE_CDG_WHATSAPP_NUMBER`. The live site did not have one on 30 December 2026 ([KI-04](../handoff/status-and-roadmap.md#ki-04)).

## OpenStreetMap Nominatim

Used only when a visitor presses "Live Location" in the booking form and grants permission. The browser sends latitude and longitude to `nominatim.openstreetmap.org/reverse`. The public service has a usage policy with low request limits and attribution requirements; review it before traffic grows.

## Hosting

`https://ctrldatagrow.in` is served by Vercel and was running this code on 30 December 2026. See [Deployment](../guides/deployment.md).

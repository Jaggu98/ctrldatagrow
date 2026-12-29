# Data flows

What happens from click to database.

## Speaker application

```mermaid
sequenceDiagram
  actor V as Visitor
  participant M as SpeakerApplicationModal
  participant S as speakerService
  participant ST as Storage
  participant DB as speakers table
  V->>M: Submit form and photo
  M->>S: submitSpeakerApplication
  S->>S: Validate, create SPK reference
  S->>ST: Upload to speaker-photos
  alt Upload accepted
    ST-->>S: Public URL
  else Upload rejected
    S->>S: Shrink to a data URL
  end
  S->>DB: INSERT without RETURNING
  alt Saved
    DB-->>S: OK
    M-->>V: Confirmation and reference
  else Refused or unreachable
    DB-->>S: Error
    M-->>V: Error, form keeps its text
  end
```

If the upload fails, a compressed copy of the image is stored as text in `photo_url`, so the application is not lost. Many such rows would slow the admin list; check the bucket if you see them.

## Ambassador application

The same path without a photo or WhatsApp step: `CampusAmbassadorModal` → `submitCampusAmbassador` → `campus_ambassadors`.

## Campus booking

`PartnerModal` → `submitCampusBooking` → `campus_bookings`. It saves the same way as the speaker form, without a photo: the college sees a `CB-` reference only when the row is stored.

`PlanCard`, `TwelveWays` and the hackathon section pass what the visitor chose as a `prefill`, which the form applies when it opens. The lists come from [`bookingOptions.ts`](../../src/data/bookingOptions.ts).

## Learning resources

```mermaid
flowchart LR
  A[Page loads] --> B[Show built-in samples]
  B --> C{Query published<br/>resources}
  C -->|Rows returned| D[Show database rows]
  C -->|Error or empty| B
  D --> E[Open a resource]
  E --> F{link_url set<br/>and not '#'?}
  F -->|Yes, and free| G[Open link in a new tab]
  F -->|No, or priced| H[Show coming soon]
```

Every seeded and built-in resource has the link `#`, so the page shows "coming soon" until an admin adds a real URL. Priced items also show "coming soon" ([KI-10](../handoff/status-and-roadmap.md#ki-10)).

## Hackathon inquiry

`HackathonSponsorship` → `submitHackathonInquiry` → `hackathon_inquiries`. College and sponsor inquiries share the table and differ by `inquiry_type`.

## Admin review

```mermaid
sequenceDiagram
  actor A as Administrator
  participant D as AdminDashboard
  participant AU as Supabase Auth
  participant DB as Database
  A->>D: Open #admin
  D->>AU: getSession
  A->>D: Email and password
  D->>AU: signInWithPassword
  AU-->>D: Session, kept in local storage
  D->>DB: Is this account an admin?
  D->>DB: Select rows for the active tab
  DB->>DB: is_admin check on each policy
  DB-->>D: Rows, or none if not an admin
  A->>D: Approve
  D->>DB: UPDATE status, reviewer and time
  DB-->>D: Changed row, or none if refused
  A->>D: Send WhatsApp
  D-->>A: WhatsApp opens with a draft
```

Approving does not notify the applicant. The WhatsApp button is separate, and its draft matches the current status.

## Gallery

`public/gallery/` → `generate-gallery.mjs` → `src/data/galleryManifest.json` → `Gallery`. The script runs before `dev` and `build`, and again when Vite sees a change in the folder. See [Content and media](../guides/content-and-media.md#gallery).

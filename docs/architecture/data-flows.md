# Data flows

What happens from click to database, including where it goes wrong.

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
  opt Photo attached
    S->>ST: Upload to speaker-resumes
    alt Upload accepted
      ST-->>S: Public URL
    else Upload rejected
      S->>S: Shrink to a data URL
    end
  end
  loop Up to 3 attempts
    S->>DB: INSERT without RETURNING
  end
  DB-->>S: OK
  S-->>M: Reference ID
  M-->>V: Confirmation and WhatsApp options
```

When the upload fails, the whole image is stored as text in **both** `photo_url` and `resume_url`. Nobody is told, and list queries become heavy because they select every column.

## Ambassador application

The same path without a photo or WhatsApp step: `CampusAmbassadorModal` → `submitCampusAmbassador` → `campus_ambassadors`.

## Campus booking

```mermaid
sequenceDiagram
  actor V as College
  participant M as PartnerModal
  participant S as campusBookingService
  participant DB as campus_bookings table
  V->>M: Submit form
  M->>S: submitCampusBooking
  S->>DB: INSERT with RETURNING, as anon
  DB-->>S: 42501, violates row-level security
  S->>S: Log a console warning
  S-->>M: success true, reference CB-…
  M-->>V: "Recorded in the database"
  Note over DB: No row was saved
```

This is [KI-01](../handoff/status-and-roadmap.md#ki-01). The only surviving trace is the WhatsApp message, if the visitor chooses to send it, and that goes to a placeholder number ([KI-04](../handoff/status-and-roadmap.md#ki-04)).

### Opening the form

`TwelveWays`, `PlanCard` and the hackathon section pass a format or an expert, but the form ignores them ([KI-08](../handoff/status-and-roadmap.md#ki-08)). The chosen expert appears in a banner and is never part of the saved record.

## Learning resources

```mermaid
flowchart LR
  A[Page loads] --> B[Show built-in samples]
  B --> C{Query published<br/>resources}
  C -->|Rows returned| D[Show database rows]
  C -->|Error or empty| B
  D --> E[Open a resource]
  E --> F{link_url set<br/>and not '#'?}
  F -->|Yes| G[Open link in a new tab]
  F -->|No| H[Button closes the overlay]
```

Every seeded and built-in resource has the link `#`, so "Read / Download Now" delivers nothing until an admin adds a real URL. Price does not block access ([KI-10](../handoff/status-and-roadmap.md#ki-10)).

## Hackathon inquiry

The form's submit handler sets a flag and shows "Inquiry Submitted Successfully!". No request is made and nothing is stored ([KI-05](../handoff/status-and-roadmap.md#ki-05)).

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
  D->>DB: Select rows for the active tab
  DB->>DB: is_admin check on each policy
  DB-->>D: Rows, or none if not an admin
  A->>D: Approve
  D->>DB: UPDATE status
  A->>D: Send WhatsApp
  D-->>A: WhatsApp opens with a draft
```

Approving does not notify the applicant. The WhatsApp button is separate and is available at any status, so an "approved" message can be sent for a rejected application.

## Gallery

`public/gallery/` → `generate-gallery.mjs` → `src/data/galleryManifest.json` → `Gallery`. The script runs before `dev` and `build`, and again when Vite sees a change in the folder. See [Content and media](../guides/content-and-media.md#gallery).

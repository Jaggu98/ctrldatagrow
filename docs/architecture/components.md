# Components

All components are named exports in [`src/components/`](../../src/components). Page order is in the [page map](../overview/project-overview.md#page-map).

## Page sections

| Component | Props | Content source | Behaviour |
| --- | --- | --- | --- |
| `Navbar` | `onOpenPartnerModal`, `onOpenSpeakerModal?`, `onOpenAmbassadorModal?` | Inline | Sticky; full menu from the `xl` breakpoint, drawer below it. The ambassador button appears only in the drawer |
| `Hero` | `onOpenPartnerModal`, `onOpenSpeakerModal?` | `INSTITUTIONS` | Headline, two calls to action, institutions row (`CollegeMarquee`) |
| `PlanCard` | `onPlanSession(plan)` | `bookingOptions.ts` | Format, subject, date and department, carried into the booking form |
| `StatsStrip` | none | Inline | Counters that run once when visible |
| `TwelveWays` | `onSelectFormat?(name)` | Inline | Twelve formats; a click opens the booking form |
| `FounderVision` | `onOpenPartnerModal?` (unused) | Inline | Founder profile and external links |
| `mentors/TrainersMentors` | none | [`mentors.ts`](../../src/data/mentors.ts) | Hanging ID badges, described [below](#trainersmentors) |
| `ProcessSteps` | none | Inline | Four illustrative tiles |
| `StudentResources` | `onOpenAmbassadorModal?` (unused) | `resources` table or `DEFAULT_RESOURCES` | Type, category and text filters; opens `ResourceReader` at `/read/<id>`: the notes as a full page, with Back; Google's viewer brings its own new-tab button, other files get one in the bar |
| `HackathonSponsorship` | `onRequestSponsorship?` | Inline | Two tabs and an inquiry form saved in `hackathon_inquiries` |
| `TrustSafety` | none | Inline | Four pillars |
| `Gallery` | `onOpenPartnerModal`, `onOpenSpeakerModal?` | `galleryManifest.json` | Category filter, one-at-a-time carousel, optional photo grid (first 12, then all), lightbox with arrow and Escape keys |
| `Insights` (hidden for now) | none | `ARTICLES_DATA` | Article overlay with the same body text for each article |
| `CollegeTestimonials` | none | `testimonials.ts` | Fanned quote cards with arrows and swipe; renders nothing in production while the list is empty |
| `FaqSection` | `onContactClick` | `FAQ_DATA` | One answer open at a time |
| `FinalCta` | `onOpenPartnerModal` | Inline | Closing call to action |
| `Footer` | Three optional modal callbacks | Inline | Contact, navigation, social links |
| `Logo` | `variant?: 'full' \| 'compact' \| 'white'`, `className?` | Image and text | Used by `Navbar` and `Footer` |

### `TrainersMentors`

Files are in [`src/components/mentors/`](../../src/components/mentors). Colours and fonts stay inside `mentors.css`.

| File | Holds |
| --- | --- |
| `TrainersMentors.tsx` | Heading, badge, achievement ribbons |
| `MentorRope.tsx` | The cable and the crest at its end, drawn above 1000 px |
| `MentorDomainWatermark.tsx` | Line drawing behind the initials when a mentor has no photo |
| [`useBadgeMotion.ts`](../../src/lib/useBadgeMotion.ts) | Drop-in, swing, sideways glide, cable and ribbon reveal |

- On laptops and larger, heading, badges and ribbons fit one screen. `--spare` in `mentors.css` shares out any extra height.
- The badges glide sideways from the first to the last and back, and wait while a card is hovered, focused or dragged. Arrows and a pause button sit beside the heading. The arrow at an end of the row is switched off. With reduced motion the row scrolls by hand.
- On phones the intro sentence is hidden.
- Ribbons sit beside the photo. Each one links to the profile behind the figure.
- Nothing in the menu or footer links to `#mentors`.

## Overlays

### `PartnerModal` (campus booking)

Props: `isOpen`, `onClose`, an optional `prefill` applied each time the form opens, and `preselectedExpert?`, which nothing sets while the expert directory is off the page.

- Seventeen fields in three groups.
- "Live Location" asks for the browser's position and looks up the place name through [OpenStreetMap](integrations.md#openstreetmap-nominatim).
- After submission it offers a WhatsApp copy for the requester and, when the desk number is set, one for the CDG desk.
- Clears itself after a completed booking; an unfinished one is kept.

### `SpeakerApplicationModal`

Props: `isOpen`, `onClose`.

- Needs one JPEG, PNG or WebP image up to 5 MB, by file picker or drag and drop.
- Clears itself when closed after a completed application.

### `CampusAmbassadorModal`

Props: `isOpen`, `onClose`. Ten fields, one confirmation screen, no WhatsApp action and no file upload.

### `AdminDashboard`

Props: `onClose`. Mounted and downloaded only when opened. One file of about 1,400 lines holds sign-in, five tabs and the resource editor; `RecordDetail` shows a single record. Usage is in the [admin portal guide](../guides/admin-portal.md).

## Not on the page

These files compile but nothing imports them, so they are not in the bundle.

| Component | State |
| --- | --- |
| `BridgingGap`, `BeyondClassroom`, `ExpertDirectory`, `ValueFeatures`, `Insights` | Commented out in `App.tsx` |
| `DualTestimonials`, `Testimonials`, `Engagements`, `Institutions` | Not referenced at all |

Before restoring any of them:

- `ExpertDirectory` reads approved speakers as an anonymous visitor. No policy allows that, so only the sample experts would appear ([KI-24](../handoff/status-and-roadmap.md#ki-24)).
- `Testimonials` and `DualTestimonials` contain named quotes with stock portraits. Confirm each one is real and approved before publishing.
- The live section is `CollegeTestimonials`, which uses the same id `testimonials`; mount only one.

## Shared data and helpers

[`src/data/mockData.ts`](../../src/data/mockData.ts) exports `EXPERTS_DATA`, `ENGAGEMENTS_DATA`, `TESTIMONIALS_DATA`, `ARTICLES_DATA`, `FAQ_DATA` and `INSTITUTIONS` with their types. Despite the file name, FAQs and institutions appear on the live page.

Every overlay uses [`useDialog`](../../src/lib/useDialog.ts) for its role, focus, Escape and scroll lock. Clickable cards use [`pressable`](../../src/lib/pressable.ts) so they work from the keyboard.

`RollingNumber` in `StatsStrip` and `RollingCounter` in `FounderVision` are near-duplicates and could be merged.

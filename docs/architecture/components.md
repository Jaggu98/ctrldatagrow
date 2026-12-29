# Components

All components are named exports in [`src/components/`](../../src/components). Page order is in the [page map](../overview/project-overview.md#page-map).

## Page sections

| Component | Props | Content source | Behaviour |
| --- | --- | --- | --- |
| `Navbar` | `onOpenPartnerModal`, `onOpenSpeakerModal?`, `onOpenAmbassadorModal?` | Inline | Sticky; full menu from the `xl` breakpoint, drawer below it. The ambassador button appears only in the drawer; the desktop one is commented out |
| `Hero` | `onOpenPartnerModal`, `onExploreExperts?`, `onOpenSpeakerModal?` | `INSTITUTIONS` | Headline, two calls to action, institution marquee |
| `PlanCard` | `onSelectExpert(expert)` | `EXPERTS_DATA` | Four fields, but only the domain is used, to pick an expert. Format, date and department are dropped |
| `StatsStrip` | none | Inline | Counters that run once when visible |
| `TwelveWays` | `onSelectFormat?(name)` | Inline | Twelve formats; a click opens the booking form |
| `FounderVision` | `onOpenPartnerModal?` (unused) | Inline | Founder profile and external links |
| `ProcessSteps` | none | Inline | Four illustrative tiles |
| `StudentResources` | `onOpenAmbassadorModal?` (unused) | `resources` table or `DEFAULT_RESOURCES` | Type, category and text filters; detail overlay |
| `HackathonSponsorship` | `onRequestSponsorship?` | Inline | Two tabs and an inquiry form that saves nothing ([KI-05](../handoff/status-and-roadmap.md#ki-05)) |
| `TrustSafety` | none | Inline | Four pillars |
| `Gallery` | `onOpenPartnerModal`, `onOpenSpeakerModal?` | `galleryManifest.json` | Three featured photos, category filter, first 15 then all, lightbox with arrow and Escape keys |
| `Insights` | none | `ARTICLES_DATA` | Article overlay with the same body text for each article |
| `FaqSection` | `onContactClick` | `FAQ_DATA` | One answer open at a time |
| `FinalCta` | `onOpenPartnerModal` | Inline | Closing call to action |
| `Footer` | Three optional modal callbacks | Inline | Contact, navigation, social links |
| `Logo` | `variant?: 'full' \| 'compact' \| 'white'`, `className?` | Image and text | Used by `Navbar` and `Footer` |

## Overlays

### `PartnerModal` (campus booking)

Props: `isOpen`, `onClose`, `preselectedExpert?`, `initialFormat?`.

- Seventeen fields in three groups. The footer still says "15 Fields".
- "Live Location" asks for the browser's position and looks up the place name through [OpenStreetMap](integrations.md#openstreetmap-nominatim).
- After submission it offers two WhatsApp drafts: one to the requester, one to the CDG desk.
- Issues: [KI-01](../handoff/status-and-roadmap.md#ki-01) (nothing saved), [KI-08](../handoff/status-and-roadmap.md#ki-08) (selection ignored).

### `SpeakerApplicationModal`

Props: `isOpen`, `onClose`.

- Accepts one image up to 5 MB. The label marks it required, but the form submits without it. The text offers drag and drop, but only the file picker works.
- Resets its fields through the button on the confirmation screen, not through the top-right close button.

### `CampusAmbassadorModal`

Props: `isOpen`, `onClose`. Ten fields, one confirmation screen, no WhatsApp action and no file upload.

### `AdminDashboard`

Props: `isOpen`, `onClose`. One 1,200-line file with sign-in, four tabs, detail overlays and the resource editor. Usage is in the [admin portal guide](../guides/admin-portal.md).

## Not on the page

These files compile but nothing imports them, so they are not in the bundle.

| Component | State |
| --- | --- |
| `BridgingGap`, `BeyondClassroom`, `ExpertDirectory`, `ValueFeatures` | Commented out in `App.tsx` |
| `DualTestimonials`, `Testimonials`, `Engagements`, `Institutions` | Not referenced at all |

Before restoring any of them:

- `ExpertDirectory` reads approved speakers as an anonymous visitor. No policy allows that, so only the sample experts would appear ([KI-24](../handoff/status-and-roadmap.md#ki-24)).
- `Testimonials` and `DualTestimonials` contain named quotes with stock portraits. Confirm each one is real and approved before publishing.
- Both testimonial components use the id `testimonials`; mount only one.

## Shared data

[`src/data/mockData.ts`](../../src/data/mockData.ts) exports `EXPERTS_DATA`, `ENGAGEMENTS_DATA`, `TESTIMONIALS_DATA`, `ARTICLES_DATA`, `FAQ_DATA` and `INSTITUTIONS` with their types. Despite the file name, experts, articles, FAQs and institutions appear on the live page.

`RollingNumber` in `StatsStrip` and `RollingCounter` in `FounderVision` are near-duplicates and could be merged.

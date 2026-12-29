# Project overview

**Ctrl + Data + Grow (CDG)** connects Indian colleges with working industry professionals for guest lectures, workshops and mentorship. This repository holds its public website, the admin portal built into that website, and the database schema behind both.

It is a single-page React application that talks directly to Supabase. A small Express API is also in the repository, but the website does not call it.

## Who uses it

| Person | What they do here |
| --- | --- |
| College representative (dean, HOD, placement officer) | Requests a session through the campus booking form |
| Industry professional ("resource person") | Applies to speak, with LinkedIn profile and photo |
| Student | Applies as a campus ambassador; browses learning resources |
| Hackathon organiser or sponsor | Fills in an inquiry form (not yet saved, see below) |
| CDG administrator | Reviews submissions, sends WhatsApp confirmations, manages resources |

## Vocabulary

The interface and the code use different words for the same things.

| On screen | In code and database |
| --- | --- |
| Resource person, expert | `Speaker`, table `speakers` |
| Book Campus Session, campus request | `PartnerModal`, `CampusBooking`, table `campus_bookings` |
| Campus ambassador | `CampusAmbassador`, table `campus_ambassadors` |
| Books & CMS, Student Knowledge Hub | `ResourceItem`, table `resources` |
| Courses | `TwelveWays` component, section `#courses` |
| Team | `FounderVision` component, section `#team` |

Reference IDs look like `SPK-20261229-AB12CD` (speaker), `AMB-…` (ambassador) and `CB-…` (booking).

## Feature status

| Feature | Status | Notes |
| --- | --- | --- |
| Marketing page, navigation, FAQ | Working | Content is hard-coded |
| Speaker application | Working in code | Photo storage depends on the Supabase setup: [KI-09](../handoff/status-and-roadmap.md#ki-09) |
| Ambassador application | Working in code | |
| **Campus booking** | **Broken** | Shows success, saves nothing under the committed database policies: [KI-01](../handoff/status-and-roadmap.md#ki-01) |
| Learning resources list | Working | Falls back to built-in samples if the database is empty or unreachable |
| Paid resources (₹) | Not implemented | A price is shown; there is no payment: [KI-10](../handoff/status-and-roadmap.md#ki-10) |
| Hackathon inquiry | Interface only | Input is discarded: [KI-05](../handoff/status-and-roadmap.md#ki-05) |
| Gallery | Working | Captions do not describe the photos: [KI-12](../handoff/status-and-roadmap.md#ki-12) |
| Insights articles | Interface only | All three articles open the same two body paragraphs |
| Admin portal | Mostly working | Gaps listed in [KI-18](../handoff/status-and-roadmap.md#ki-18) |
| WhatsApp messages | Manual | Opens WhatsApp with a draft; a person presses send |
| Public expert directory | Built, not on the page | [KI-24](../handoff/status-and-roadmap.md#ki-24) |
| Express REST API | Built, not used by the website | [Backend API](../architecture/backend-api.md#express-server) |

"Working in code" means the insert is allowed when run against the repository's schema in a local Postgres engine. The production database was not inspected.

## Page map

Sections in the order [`src/App.tsx`](../../src/App.tsx) renders them:

| # | Component | Anchor |
| --- | --- | --- |
| 1 | `Navbar` | |
| 2 | `Hero` | `#hero` |
| 3 | `PlanCard` | `#plan` |
| 4 | `StatsStrip` | `#stats` |
| 5 | `TwelveWays` | `#courses`, `#programs` |
| 6 | `FounderVision` | `#team`, `#founder` |
| 7 | `ProcessSteps` | `#how-it-works` |
| 8 | `StudentResources` | `#resources` |
| 9 | `HackathonSponsorship` | `#hackathons` |
| 10 | `TrustSafety` | `#trust-safety` |
| 11 | `Gallery` | `#gallery` |
| 12 | `Insights` | `#insights` |
| 13 | `FaqSection` | `#faq` |
| 14 | `FinalCta` | |
| 15 | `Footer` | `#contact` |

Four overlays sit on top: `PartnerModal`, `SpeakerApplicationModal`, `CampusAmbassadorModal` and `AdminDashboard`.

Next: [System architecture](../architecture/system-architecture.md)

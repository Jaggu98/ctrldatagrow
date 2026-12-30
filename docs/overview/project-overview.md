# Project overview

**Ctrl + Data + Grow (CDG)** connects Indian colleges with working industry professionals for guest lectures, workshops and mentorship. This repository holds its public website, the admin portal built into that website, and the database schema behind both.

It is a single-page React application that talks directly to Supabase. A small Express API is also in the repository, but the website does not call it.

## Who uses it

| Person | What they do here |
| --- | --- |
| College representative (dean, HOD, placement officer) | Requests a session through the campus booking form |
| Industry professional ("resource person") | Applies to speak, with LinkedIn profile and photo |
| Student | Applies as a campus ambassador; browses learning resources |
| Hackathon organiser or sponsor | Sends an inquiry |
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
| Trainers & mentors | `TrainersMentors` component, `MENTORS` in `mentors.ts`, section `#mentors` |

Reference IDs look like `SPK-20261229-AB12CD` (speaker), `AMB-…` (ambassador), `CB-…` (booking) and `HK-…` (hackathon).

## Feature status

| Feature | Status | Notes |
| --- | --- | --- |
| Marketing page, navigation, FAQ | Working | Content is hard-coded |
| Speaker application | Working in code | |
| Ambassador application | Working in code | |
| Campus booking | Working in code | Earlier bookings were lost: [KI-01](../handoff/status-and-roadmap.md#ki-01) |
| Trainers & Mentors badges | Partly filled | Two mentors shown; two placeholder badges are public: [KI-25](../handoff/status-and-roadmap.md#ki-25) |
| Learning resources list | Working | Falls back to built-in samples if the database is empty or unreachable |
| Paid resources (₹) | Not implemented | Shown as "coming soon": [KI-10](../handoff/status-and-roadmap.md#ki-10) |
| Hackathon inquiry | Working in code | Needs the latest migration on production |
| Gallery | Working | Captions await the owner's approval: [KI-12](../handoff/status-and-roadmap.md#ki-12) |
| Insights articles | Interface only | All three articles open the same two body paragraphs |
| Admin portal | Working in code | |
| WhatsApp messages | Manual | Opens WhatsApp with a draft; a person presses send |
| Public expert directory | Built, not on the page | [KI-24](../handoff/status-and-roadmap.md#ki-24) |
| Express REST API | Built, not used by the website | [Backend API](../architecture/backend-api.md#express-server) |

"Working in code" means it passed against the repository's schema in a local Postgres engine and in a browser with a stand-in database. The website code is live, but the production database was not inspected; see [Check production now](../handoff/status-and-roadmap.md#check-production-now).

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
| 7 | `TrainersMentors` | `#mentors` |
| 8 | `ProcessSteps` | `#how-it-works` |
| 9 | `StudentResources` | `#resources` |
| 10 | `HackathonSponsorship` | `#hackathons` |
| 11 | `TrustSafety` | `#trust-safety` |
| 12 | `Gallery` | `#gallery` |
| 13 | `CollegeTestimonials` (hidden until it has quotes) | `#testimonials` |
| 14 | `FaqSection` | `#faq` |
| 15 | `FinalCta` | |
| 16 | `Footer` | `#contact` |

Four overlays sit on top: `PartnerModal`, `SpeakerApplicationModal`, `CampusAmbassadorModal` and `AdminDashboard`.

Next: [System architecture](../architecture/system-architecture.md)

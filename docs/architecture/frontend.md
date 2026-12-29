# Frontend architecture

A single React 18 page written in strict TypeScript, styled with Tailwind and bundled by Vite. For individual components see [Components](components.md).

## Start-up

```mermaid
flowchart TD
  H[index.html] --> M[src/main.tsx<br/>StrictMode]
  M --> A[App.tsx]
  A --> S[16 page sections]
  A --> O[4 overlays]
  O --> P[PartnerModal]
  O --> SP[SpeakerApplicationModal]
  O --> CA[CampusAmbassadorModal]
  O --> AD[AdminDashboard]
```

The three public forms stay mounted and render nothing while closed, so an unfinished form is still there when reopened. Values passed as props must be applied when the overlay opens, not through `useState`. The admin portal is loaded only when opened.

## Routing

There is no router. `App.tsx` reads the URL on load and on `hashchange` and `popstate`.

| URL | Result |
| --- | --- |
| `/register`, `/register…`, `#register`, `#register-speaker`, `#resource-person` | Opens the speaker application |
| `/admin`, `#admin` | Opens the admin portal |
| `#gallery`, `#team` and other section anchors | Native browser scrolling |

Behaviour to know about:

- Opening the speaker form from a button pushes `/register`; closing it pushes `/`.
- Closing the admin portal returns the address to `/`.
- The booking and ambassador forms have no URL.
- `/register` and `/admin` need the host to serve `index.html` for unknown paths. `vercel.json` does this.

## State

All state is local `useState`. `App` owns which overlay is open and the booking `prefill`, and passes callbacks down one level. There is no context, store or data cache.

| State | Owner | Lifetime |
| --- | --- | --- |
| Overlay visibility | `App` | Page |
| Form fields | Each form component | Page; cleared after a completed submission |
| Admin session | Supabase client | Browser local storage |
| Admin records | `AdminDashboard` | Refetched on tab, filter or search change |

## Data access

Components call functions in [`src/services/`](../../src/services) and receive a result object; services catch their own errors. The exceptions are `AdminDashboard`, which uses the Supabase client directly for sign-in, and the unmounted `ExpertDirectory`, which queries `speakers` itself. The service functions are listed in [Backend API](backend-api.md#service-layer).

## Styling

- Tailwind utility classes in the markup. [`src/index.css`](../../src/index.css) adds smooth scrolling, scrollbar styles, entrance animations, a visible keyboard focus outline and the `.animate-marquee-infinite` animation.
- The Trainers & Mentors section has its own stylesheet, [`mentors.css`](../../src/components/mentors/mentors.css), with colours and sizes scoped to `.mentors`.
- Brand colours are defined in [`tailwind.config.js`](../../tailwind.config.js) as `cdg-*`, but most components use hex values directly.

| Role | Hex | Token |
| --- | --- | --- |
| Primary action, accents | `#027B6F` | `cdg-teal` |
| Headings, dark surfaces | `#021D41` | `cdg-deepNavy` |
| Links, secondary accent | `#0364ED` | `cdg-blue` |
| Borders | `#C6E0E2` | `cdg-lightBlue` |
| Pale surfaces | `#E5F2F2`, `#F0F6FA` | `cdg-iceBlue`, `cdg-paleBlue` |
| Highlight | `#FEC106` | `cdg-yellow` |

- Typeface: Inter, from Google Fonts, in `index.html`. The Trainers & Mentors section uses Manrope and Instrument Serif.
- Entrance classes such as `animate-in fade-in` are defined in `src/index.css`; no plugin is needed.

## Motion

Counters in `StatsStrip` and `FounderVision` use `IntersectionObserver` with `requestAnimationFrame` and run once. The institution marquee is CSS. [`useBadgeMotion`](../../src/lib/useBadgeMotion.ts) swings the mentor badges and slides out their ribbons; it runs only while they are on screen and not at all under reduced motion. `src/index.css` turns off CSS motion for visitors who ask for reduced motion.

## Build

`npm run build` regenerates the gallery manifest, type-checks `src/`, then bundles. Measured on 30 December 2026:

| Output | Size | Gzipped |
| --- | --- | --- |
| Page script | 269 kB | 61 kB |
| Supabase library | 227 kB | 59 kB |
| React library | 142 kB | 45 kB |
| Admin portal, loaded when opened | 45 kB | 11 kB |
| CSS | 86 kB | 16 kB |
| `dist/` including images | 23 MB | |

Most of the 23 MB is images the page does not use ([KI-23](../handoff/status-and-roadmap.md#ki-23)).

`tsconfig.json` includes only `src`, so `vite.config.ts`, `scripts/` and `server/` are not type-checked.

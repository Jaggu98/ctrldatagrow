# Frontend architecture

A single React 18 page written in strict TypeScript, styled with Tailwind and bundled by Vite. For individual components see [Components](components.md).

## Start-up

```mermaid
flowchart TD
  H[index.html] --> M[src/main.tsx<br/>StrictMode]
  M --> A[App.tsx]
  A --> S[15 page sections]
  A --> O[4 overlays, always mounted]
  O --> P[PartnerModal]
  O --> SP[SpeakerApplicationModal]
  O --> CA[CampusAmbassadorModal]
  O --> AD[AdminDashboard]
```

The overlays are always mounted and return `null` while closed. Their state therefore **survives closing**, and values passed to `useState` from props are read only once, when the page loads. That is the cause of [KI-08](../handoff/status-and-roadmap.md#ki-08).

## Routing

There is no router. `App.tsx` reads the URL on load and on `hashchange` and `popstate`.

| URL | Result |
| --- | --- |
| `/register`, `/register…`, `#register`, `#register-speaker`, `#resource-person` | Opens the speaker application |
| `/admin`, `#admin` | Opens the admin portal |
| `#gallery`, `#team` and other section anchors | Native browser scrolling |

Behaviour to know about:

- Opening the speaker form from a button pushes `/register`; closing it pushes `/`.
- Closing the admin portal leaves `#admin` in the address bar. Clicking the same link again does nothing, because the hash has not changed. Reload instead.
- The booking and ambassador forms have no URL.
- `/register` and `/admin` need the host to serve `index.html` for unknown paths. The live site does not: [KI-06](../handoff/status-and-roadmap.md#ki-06).

## State

All state is local `useState`. `App` owns which overlay is open plus `selectedExpert` and `selectedFormat`, and passes callbacks down one level. There is no context, store or data cache.

| State | Owner | Lifetime |
| --- | --- | --- |
| Overlay visibility | `App` | Page |
| Form fields | Each form component | Page (kept when the overlay closes) |
| Admin session | Supabase client | Browser local storage |
| Admin records | `AdminDashboard` | Refetched on tab, filter or search change |
| Unlocked resources | `StudentResources` | Lost on reload |

## Data access

Components call functions in [`src/services/`](../../src/services) and receive a result object; services catch their own errors. The exceptions are `AdminDashboard`, which uses the Supabase client directly for sign-in, and the unmounted `ExpertDirectory`, which queries `speakers` itself. The service functions are listed in [Backend API](backend-api.md#service-layer).

## Styling

- Tailwind utility classes in the markup. [`src/index.css`](../../src/index.css) adds smooth scrolling, scrollbar styles and the `.animate-marquee-infinite` animation.
- Brand colours are defined in [`tailwind.config.js`](../../tailwind.config.js) as `cdg-*`, but most components use hex values directly.

| Role | Hex | Token |
| --- | --- | --- |
| Primary action, accents | `#027B6F` | `cdg-teal` |
| Headings, dark surfaces | `#021D41` | `cdg-deepNavy` |
| Links, secondary accent | `#0364ED` | `cdg-blue` |
| Borders | `#C6E0E2` | `cdg-lightBlue` |
| Pale surfaces | `#E5F2F2`, `#F0F6FA` | `cdg-iceBlue`, `cdg-paleBlue` |
| Highlight | `#FEC106` | `cdg-yellow` |

- Typeface: Inter, from Google Fonts, in `index.html`.
- Overlays use classes such as `animate-in fade-in`. These need the `tailwindcss-animate` plugin, which is not installed, so they have no effect.

## Motion

Counters in `StatsStrip` and `FounderVision` use `IntersectionObserver` with `requestAnimationFrame` and run once. The institution marquee is CSS. Nothing checks `prefers-reduced-motion`.

## Build

`npm run build` regenerates the gallery manifest, type-checks `src/`, then bundles. Measured on 29 December 2026:

| Output | Size | Gzipped |
| --- | --- | --- |
| JavaScript (one chunk) | 664 kB | 166 kB |
| CSS | 70 kB | 12 kB |
| `dist/` including images | 24 MB | |

Vite warns that the chunk is over 500 kB. The admin portal ships to every visitor because nothing is lazy-loaded ([KI-23](../handoff/status-and-roadmap.md#ki-23)).

`tsconfig.json` includes only `src`, so `vite.config.ts`, `scripts/` and `server/` are not type-checked.

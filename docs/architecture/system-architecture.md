# System architecture

The browser application talks straight to Supabase. There is no application server in the request path, so **the database's row-level security policies are the real backend authorization layer**.

```mermaid
flowchart LR
  subgraph Browser
    UI[React components]
    SVC[Service modules<br/>src/services]
    UI --> SVC
  end
  subgraph Supabase
    AUTH[Auth]
    REST[PostgREST API]
    DB[(PostgreSQL<br/>with row-level security)]
    STORE[Storage buckets]
    REST --> DB
  end
  SVC -->|anon or admin session| REST
  SVC -->|speaker photos| STORE
  UI -->|admin sign-in| AUTH
  UI -->|reverse geocoding| OSM[OpenStreetMap Nominatim]
  UI -->|opens draft message| WA[WhatsApp wa.me]
  API[Express server<br/>server/index.mjs] -.->|not called by the website| REST
```

## Parts

| Part | Location | Runs where |
| --- | --- | --- |
| Web application | [`src/`](../../src) | Browser |
| Supabase client | [`src/lib/supabase.ts`](../../src/lib/supabase.ts) | Browser |
| Data access | [`src/services/`](../../src/services) | Browser |
| Database schema | [`supabase/`](../../supabase) | Applied by hand in the Supabase SQL editor |
| REST API | [`server/index.mjs`](../../server/index.mjs) | Optional Node process |
| Gallery generator | [`scripts/generate-gallery.mjs`](../../scripts/generate-gallery.mjs) | Before `dev` and `build`, and inside Vite |
| Admin bootstrap | [`scripts/setup-admin.mjs`](../../scripts/setup-admin.mjs) | Developer machine, by hand |

## Repository layout

```text
.
├── index.html              HTML shell, page title, web fonts
├── vite.config.ts          Port 3000 and the gallery watcher plugin
├── tailwind.config.js      Brand colours under `cdg`
├── public/
│   ├── gallery/            Photos the gallery displays
│   ├── GALLAERY/           Descriptively named copies; not referenced by code
│   ├── images/, assets/    Page images and logo
│   └── _redirects          SPA fallback for Netlify-style hosts (Vercel ignores it)
├── scripts/                Gallery generator, admin bootstrap
├── server/index.mjs        Optional Express API
├── tests/                  Automated tests
├── src/
│   ├── App.tsx             Page composition, overlay state, URL handling
│   ├── components/         Page sections and forms
│   │   ├── admin/          Admin portal
│   │   └── mentors/        Trainers & Mentors badges and their styles
│   ├── data/               Hard-coded content, generated gallery manifest
│   ├── lib/                Shared client, saving, admin records, CSV, dialogs, badge motion
│   ├── services/           Database access and validation per form, WhatsApp text
│   └── types/database.ts   Hand-written row types
└── supabase/
    ├── full_schema.sql     Everything in one script
    └── migrations/         Dated changes for existing projects
```

`powershell.cmd` at the root forwards to Windows PowerShell; nothing in the project calls it.

## Dependencies

| Package | Installed | Used for |
| --- | --- | --- |
| `react`, `react-dom` | 18.3.1 | Interface |
| `@supabase/supabase-js` | 2.118.0 | Database, auth, storage. Declares Node 22 or newer |
| `lucide-react` | 0.468.0 | Icons |
| `express`, `cors` | 5.3.0, 2.8.6 | Optional API only; not in the browser bundle |
| `vite` | 6.4.6 | Development server and build |
| `vitest`, `@electric-sql/pglite` | 5.1, 0.3 | Tests only |
| `typescript` | 5.6.3 | Type checking |
| `tailwindcss` | 3.4.19 | Styling |

There is no router, state library, form library or linter.

## Trust boundaries

1. **Everything in the browser is public**, including the anon key and all validation in `src/services`. Anyone can call Supabase directly and skip it.
2. **Row-level security decides** what an anonymous visitor or admin may do. See [Database](database.md#row-level-security).
3. **The service-role key bypasses those policies.** It belongs only to the Express server and the bootstrap script, never in a `VITE_` variable.

See also: [Data flows](data-flows.md), [Security](security.md), [Decisions](decisions.md)

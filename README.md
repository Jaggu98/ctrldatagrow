# Ctrl + Data + Grow

The website of Ctrl + Data + Grow (CDG), which brings working industry professionals to Indian colleges for guest lectures, workshops and mentorship.

Colleges request sessions, professionals apply to speak, students apply as campus ambassadors, and CDG staff review it all in a built-in admin portal.

**Live site:** [ctrldatagrow.in](https://ctrldatagrow.in) · **Documentation:** [docs/](docs/README.md)

> **This code is live.** Confirm that its database migration was run on production: [Check production now](docs/handoff/status-and-roadmap.md#check-production-now). A password published in this repository's history must also be changed.

## Quick start

Requires Node.js 22.9 or newer.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. The page runs without a database; to connect one, follow [Development setup](docs/guides/development-setup.md#connect-a-database).

| Command | Does |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Type-check and build to `dist/` |
| `npm test` | Run the automated tests |
| `npm run preview` | Serve the build |
| `npm run update-gallery` | Regenerate the gallery manifest |
| `npm run server` | Optional REST API, not used by the website |

## How it works

```mermaid
flowchart LR
  B[Browser<br/>React + Vite] -->|forms, resources| S[(Supabase<br/>Postgres, Auth, Storage)]
  A[Admin portal<br/>/#admin] -->|signed-in session| S
  B -->|draft messages| W[WhatsApp]
```

The browser talks directly to Supabase, and row-level security policies decide what each visitor may do. See [System architecture](docs/architecture/system-architecture.md).

**Stack:** React 18, TypeScript, Vite 6, Tailwind CSS 3, Supabase. Hosted on Vercel.

## Project layout

| Path | Contents |
| --- | --- |
| [`src/`](src) | Website and admin portal |
| [`supabase/`](supabase) | Database schema, policies and seed data |
| [`server/`](server) | Optional Express API |
| [`scripts/`](scripts) | Gallery generator and admin bootstrap |
| [`public/`](public) | Images and static files |
| [`tests/`](tests) | Automated tests |
| [`docs/`](docs/README.md) | Documentation |

## Documentation

| Looking for | Read |
| --- | --- |
| What the product does and what works | [Project overview](docs/overview/project-overview.md) |
| How the code is organised | [Frontend](docs/architecture/frontend.md), [Components](docs/architecture/components.md), [Backend API](docs/architecture/backend-api.md) |
| Tables, policies, storage | [Database](docs/architecture/database.md) |
| Sign-in and open risks | [Security](docs/architecture/security.md) |
| Setting up and shipping | [Setup](docs/guides/development-setup.md), [Configuration](docs/guides/configuration.md), [Deployment](docs/guides/deployment.md) |
| Using the admin portal | [Admin portal](docs/guides/admin-portal.md) |
| Taking over the project | [Developer handoff](docs/handoff/developer-handoff.md) |
| Known issues and plans | [Status and roadmap](docs/handoff/status-and-roadmap.md) |

## Contributing

Read [Coding standards](docs/guides/coding-standards.md) and run through [Testing](docs/guides/testing.md#before-every-pull-request) before opening a pull request.

## Licence

No licence file is included, so no permission to reuse the code is granted. Ask the owner.

# Documentation

Everything here was written from the code and last checked against the code on 30 December 2026. Where the code and its own comments disagree, these documents follow the code.

## Start here

| You are… | Read in this order |
| --- | --- |
| New developer | [Project overview](overview/project-overview.md) → [Development setup](guides/development-setup.md) → [System architecture](architecture/system-architecture.md) → [Coding standards](guides/coding-standards.md) |
| Taking over the project | [Developer handoff](handoff/developer-handoff.md) → [Status and roadmap](handoff/status-and-roadmap.md) → [Security](architecture/security.md) |
| Fixing a bug | [Troubleshooting](guides/troubleshooting.md) → [Known issues](handoff/status-and-roadmap.md#known-issues) → [Data flows](architecture/data-flows.md) |
| Running operations, not writing code | [Admin portal guide](guides/admin-portal.md) → [Content and media](guides/content-and-media.md) |

## All documents

**Overview**
- [Project overview](overview/project-overview.md): what the product does, who uses it, vocabulary, feature status

**Architecture**
- [System architecture](architecture/system-architecture.md): the moving parts and how they connect
- [Frontend](architecture/frontend.md): entry point, routing, state, styling, build
- [Components](architecture/components.md): every component, its props, and whether it is on the page
- [Backend API](architecture/backend-api.md): the service layer and the optional Express server
- [Database](architecture/database.md): tables, triggers, row-level security, storage
- [Data flows](architecture/data-flows.md): each user action traced from click to database
- [Security](architecture/security.md): authentication, authorization, open risks
- [Integrations](architecture/integrations.md): Supabase, WhatsApp, OpenStreetMap and others
- [Decisions](architecture/decisions.md): why it is built this way, and the cost

**Guides**
- [Development setup](guides/development-setup.md)
- [Configuration](guides/configuration.md)
- [Coding standards](guides/coding-standards.md)
- [Testing](guides/testing.md)
- [Deployment](guides/deployment.md)
- [Troubleshooting](guides/troubleshooting.md)
- [Admin portal](guides/admin-portal.md)
- [Content and media](guides/content-and-media.md)

**Handoff**
- [Developer handoff](handoff/developer-handoff.md)
- [Status and roadmap](handoff/status-and-roadmap.md): the only place known issues are described in full

## Keeping this useful

- Known issues carry an ID such as `KI-01`. The full description lives only in [Status and roadmap](handoff/status-and-roadmap.md#known-issues); other documents link to it.
- Change the matching document in the same pull request as the code. The [documentation map](guides/coding-standards.md#documentation) says which one.
- Never put real credentials, personal data or applicant records in these files. The repository is public.

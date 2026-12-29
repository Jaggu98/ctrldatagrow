# Coding standards

There is no linter or formatter, so consistency depends on review. The first part describes what the code already does; the second lists what new code should improve.

## Existing conventions

### TypeScript and React

- Strict TypeScript. The build fails on type errors and on unused locals or parameters.
- Function components typed `React.FC<Props>`, with a `Props` interface above them. Named exports, one main component per file.
- Files: `PascalCase.tsx` for components, `camelCase.ts` for services.
- Overlays take `isOpen` and `onClose` and return `null` when closed.
- Types in `src/types/database.ts` use the database's `snake_case`; form inputs use `camelCase`. Services convert between them.

### Services

- Components do not build queries. Add a function in `src/services/`.
- Return `{ success, error? }` with a message fit for the visitor. Do not throw for expected failures.
- Validate in the service, and enforce anything that matters in the database as well.

### Styling

- Tailwind utilities in the markup, mobile first.
- Content width is `max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8` in most sections.
- Section headings use a small uppercase label, then a bold heading with one phrase in teal.

## For new code

1. **Never report success for a failed write.** See [KI-01](../handoff/status-and-roadmap.md#ki-01).
2. **Do not chain `.select()` to an anonymous insert.** See [Database](../architecture/database.md#row-level-security).
3. **Check that an admin update changed a row.** Add `.select('id')` and treat an empty result as a failure. Admins may read rows, so this is safe there.
4. **Do not copy props into `useState` in an always-mounted overlay.** Mount it only when open, give it a `key`, or update it in an effect.
5. **Use colour tokens** (`bg-cdg-teal`) rather than a new hex value.
6. **Avoid `any`.** Use `unknown` and narrow it.
7. **Make overlays accessible:** `role="dialog"`, `aria-modal`, a label, Escape to close, and focus kept inside. The gallery lightbox has the first two and Escape.
8. **Connect labels to inputs** with `htmlFor` and `id`.
9. **Publish only true content.** Statistics, quotes, partner names and captions need a source.
10. **Keep files focused.** Split `AdminDashboard.tsx` by tab before adding to it.

## Git

History uses short messages, some with `feat:` or `style:` prefixes. Suggested practice:

- Branch from `main`, for example `fix/booking-insert`, and open a pull request.
- Use `feat:`, `fix:`, `docs:`, `chore:` with a specific summary.
- Run `npm run build` and the relevant [manual checks](testing.md#manual-checks) first.
- Do not commit `.env`, browser profiles, exports with personal data, or a manifest whose only change is the timestamp.

`origin/dev` is behind `main` and has no commits of its own. Agree on whether it is still needed.

## Documentation

| If you change… | Update |
| --- | --- |
| A component or section | [Components](../architecture/components.md), [page map](../overview/project-overview.md#page-map) |
| A service or endpoint | [Backend API](../architecture/backend-api.md), [Data flows](../architecture/data-flows.md) |
| The schema or a policy | [Database](../architecture/database.md) |
| A variable or constant | [Configuration](configuration.md), `.env.example` |
| An external service | [Integrations](../architecture/integrations.md) |
| A known issue | [Status and roadmap](../handoff/status-and-roadmap.md) |

# Development setup

## You need

- **Node.js 22 or newer.** `@supabase/supabase-js` 2.118 requires it. This guide was checked with Node 22.23 and npm 11.
- Git.
- A Supabase project of your own for anything that reads or writes data. Do not develop against production.

## Run the site

```bash
git clone https://github.com/Jaggu98/ctrldatagrow.git
cd ctrldatagrow
npm ci
npm run dev
```

Open <http://localhost:3000>. The page works without a database: sample resources appear, the speaker and ambassador forms explain that Supabase is missing, and the admin portal opens in preview mode.

> The booking form will say "saved" even with no database. That is [KI-01](../handoff/status-and-roadmap.md#ki-01), not a working setup.

## Connect a database

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run [`supabase/full_schema.sql`](../../supabase/full_schema.sql) **once** ([why once](../architecture/database.md#which-script-to-run)).
3. Copy the environment template and fill it in. Each variable is explained in [Configuration](configuration.md).

   ```bash
   cp .env.example .env
   ```

4. Restart `npm run dev`. Vite reads `.env` only at start-up.

## Create an administrator

Use the Supabase dashboard. Avoid `scripts/setup-admin.mjs` until [KI-02](../handoff/status-and-roadmap.md#ki-02) is fixed: it sets a password that is published in this repository.

1. **Authentication → Users → Add user.** Use an email address you control and a unique password.
2. In the SQL editor, link that user:

   ```sql
   INSERT INTO public.admin_users (user_id, email, role, full_name)
   SELECT id, email, 'super_admin', 'Your name'
   FROM auth.users
   WHERE email = 'you@example.com'
   ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id;
   ```

3. Remove the seeded `admin@ctrldatagrow.com` row from `admin_users` if you do not use it.
4. Open <http://localhost:3000/#admin> and sign in.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Regenerates the gallery manifest and starts Vite on port 3000 |
| `npm run build` | Regenerates the manifest, type-checks `src/`, builds to `dist/` |
| `npm run preview` | Serves `dist/` |
| `npm run update-gallery` | Regenerates the manifest only |
| `npm run server` | Starts the optional API. Use `node --env-file=.env server/index.mjs` to load `.env` |

There are no `test` or `lint` scripts.

## Expect this

`dev` and `build` rewrite `src/data/galleryManifest.json` with a new timestamp. If that is the only change, discard it before committing:

```bash
git checkout -- src/data/galleryManifest.json
```

Next: [Coding standards](coding-standards.md), [Troubleshooting](troubleshooting.md)

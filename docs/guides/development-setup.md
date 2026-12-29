# Development setup

## You need

- **Node.js 22.9 or newer.** This guide was checked with Node 22.23 and npm 11.
- Git.
- A Supabase project of your own for anything that reads or writes data. Do not develop against production.

## Run the site

```bash
git clone https://github.com/Jaggu98/ctrldatagrow.git
cd ctrldatagrow
npm ci
npm run dev
```

Open <http://localhost:3000>. The page works without a database: sample resources appear, every form explains that Supabase is missing, and the admin portal opens in preview mode.

## Connect a database

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run [`supabase/full_schema.sql`](../../supabase/full_schema.sql) **once** ([why once](../architecture/database.md#which-script-to-run)).
3. Copy the environment template and fill it in. Each variable is explained in [Configuration](configuration.md).

   ```bash
   cp .env.example .env
   ```

4. Restart `npm run dev`. Vite reads `.env` only at start-up.

## Create an administrator

Use the Supabase dashboard as below, or set `ADMIN_EMAIL` and `ADMIN_PASSWORD` and run `node scripts/setup-admin.mjs`. The script resets the password of an existing account.

1. **Authentication → Users → Add user.** Use an email address you control and a unique password.
2. In the SQL editor, link that user:

   ```sql
   INSERT INTO public.admin_users (user_id, email, role, full_name)
   SELECT id, email, 'super_admin', 'Your name'
   FROM auth.users
   WHERE email = 'you@example.com'
   ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id;
   ```

3. Open <http://localhost:3000/#admin> and sign in.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Regenerates the gallery manifest and starts Vite on port 3000 |
| `npm run build` | Regenerates the manifest, type-checks `src/`, builds to `dist/` |
| `npm run preview` | Serves `dist/` |
| `npm run update-gallery` | Regenerates the manifest only |
| `npm test` | Runs the [automated tests](testing.md) |
| `npm run server` | Starts the optional API and loads `.env` |

There is no `lint` script.

## Gallery manifest

`dev` and `build` rewrite `src/data/galleryManifest.json` only when photos or captions change. Commit it when they do.

Next: [Coding standards](coding-standards.md), [Troubleshooting](troubleshooting.md)

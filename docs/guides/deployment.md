# Deployment

## What is known

| Fact | Source |
| --- | --- |
| `https://ctrldatagrow.in` is served by Vercel and runs the code merged to `main` on 30 December 2026 | Its stylesheet is identical to a build of commit `76a60ce` |
| `/register` and `/admin` open directly | Both returned 200, same day |
| The live build has Supabase values but no WhatsApp desk number | Its published script, same day |
| `ctrldatagrow.com` does not answer | Request, same day |
| `vercel.json` holds the rewrite rule; CI runs tests and a build, not deployments | Repository |

Not visible from the repository: the Vercel account and project settings, which branch deploys (`main` appears to), whether the latest migration was run, the Supabase project, and whether the Express server runs anywhere. Get these from the current owner; the list is in the [handoff](../handoff/developer-handoff.md#access-to-transfer).

```mermaid
flowchart LR
  G[GitHub repository] -->|presumed Git integration| V[Vercel build<br/>npm run build]
  V --> D[dist/ as static files]
  D --> U[ctrldatagrow.in]
  U -->|browser requests| S[(Supabase)]
  H[SQL run by hand] --> S
```

## Deploy to Vercel

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 22.9 or newer |
| Variables | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CDG_WHATSAPP_NUMBER` |

Do not add the service-role key to this project; the website does not use it.

### Direct links

[`vercel.json`](../../vercel.json) serves the page for `/register`, `/admin` and any other path. Both addresses worked on the live site on 30 December 2026. On Netlify and compatible hosts, `public/_redirects` does the same.

## Release checklist

1. `npm ci`, `npm test` and `npm run build` pass.
2. SQL changes are applied to production **before** the code that needs them.
3. Deploy, then open the home page, `/register` and `/admin`.
4. Submit one clearly labelled test entry per form, confirm it in the portal, then delete it from the Supabase dashboard.
5. Check the browser console.

## Database releases

Take a backup in Supabase, run the new migration in the SQL editor, and record the date and file name in the pull request. Nothing else tracks what has been applied.

## Roll back

- **Website:** promote the previous deployment in Vercel.
- **Database:** there are no down migrations. Write a corrective migration or restore a backup.

## Express server

Only needed if you decide to use it. It requires a Node host, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_ORIGINS` and `PORT`. After deploying, confirm that `/api/health` reports `"supabaseConfigured": true`; otherwise it answers every request with 503. Read [Before using it in production](../architecture/backend-api.md#before-using-it-in-production).

## Monitoring

None is configured. At minimum, add uptime checks and browser error reporting.

# Deployment

## What is known

| Fact | Source |
| --- | --- |
| `https://ctrldatagrow.in` is served by Vercel | Response headers, 29 December 2026 |
| `/register` and `/admin` return 404 when opened directly | Same check |
| `ctrldatagrow.com` does not resolve | DNS lookup, same day |
| No deployment configuration is in the repository | No `vercel.json`, workflow or Dockerfile |

Not visible from the repository: the Vercel account and project settings, which branch deploys, the production variables, the Supabase project, and whether the Express server runs anywhere. Get these from the current owner; the list is in the [handoff](../handoff/developer-handoff.md#access-to-transfer).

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
| Node.js | 22 or newer |
| Variables | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

Do not add the service-role key to this project; the website does not use it.

### Fix direct links

Vercel ignores `public/_redirects`. Adding this `vercel.json` at the root should make `/register` and `/admin` work ([KI-06](../handoff/status-and-roadmap.md#ki-06)). It has not been added or tested, because this documentation did not change application behaviour:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

On Netlify and compatible hosts, the existing `_redirects` file covers this.

## Release checklist

1. `npm ci` and `npm run build` pass.
2. SQL changes are applied to production **before** the code that needs them.
3. Deploy, then open the home page, `/register` and `/#admin`.
4. Submit one clearly labelled test entry per form, confirm it in the portal, then delete it from the Supabase dashboard.
5. Check the browser console.

## Database releases

Take a backup in Supabase, run the new migration in the SQL editor, and record the date and file name in the pull request. Nothing else tracks what has been applied.

## Roll back

- **Website:** promote the previous deployment in Vercel.
- **Database:** there are no down migrations. Write a corrective migration or restore a backup.

## Express server

Only needed if you decide to use it. It requires a Node host, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `PORT`. After deploying, confirm that `/api/health` reports `"supabaseConfigured": true`; otherwise it accepts submissions and discards them. Read [Before using it in production](../architecture/backend-api.md#before-using-it-in-production).

## Monitoring

None is configured. At minimum, add uptime checks and browser error reporting, and compare bookings received with WhatsApp messages until KI-01 is fixed.

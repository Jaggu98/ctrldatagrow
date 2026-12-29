# Configuration

## Environment variables

Copy [`.env.example`](../../.env.example) to `.env`, which Git ignores.

| Variable | Used by | Required | Notes |
| --- | --- | --- | --- |
| `VITE_SUPABASE_URL` | Website | For any data | Built into the public bundle |
| `VITE_SUPABASE_ANON_KEY` | Website | For any data | Built into the public bundle |
| `SUPABASE_URL` | Express, `setup-admin.mjs` | For those tools | Falls back to `VITE_SUPABASE_URL` |
| `SUPABASE_SERVICE_ROLE_KEY` | Express, `setup-admin.mjs` | For those tools | **Secret.** Bypasses all database policies |
| `SUPABASE_ANON_KEY` | Express | No | Read as a fallback; not in the template |
| `PORT` | Express | No | Default 5000 |
| `NODE_ENV` | Express | No | `test` stops the server from listening |

Rules:

- Anything starting with `VITE_` is visible to every visitor. Never put a secret there.
- Vite reads the variables when it starts or builds. On Vercel, changing one requires a new deployment.
- The website counts as unconfigured while the URL is empty or contains `your-project-id`.
- The Express server does not load `.env` itself; see [Backend API](../architecture/backend-api.md#express-server).

## Values set in code

These change behaviour but are not environment variables.

| Value | Location | Note |
| --- | --- | --- |
| WhatsApp desk number | `CDG_OFFICIAL_WHATSAPP` in [`whatsappService.ts`](../../src/services/whatsappService.ts) | Placeholder ([KI-04](../handoff/status-and-roadmap.md#ki-04)) |
| Site URL in messages | Templates in the same file | Domain does not resolve ([KI-07](../handoff/status-and-roadmap.md#ki-07)) |
| Contact email, social links | [`Footer.tsx`](../../src/components/Footer.tsx) | |
| Founder links and figures | [`FounderVision.tsx`](../../src/components/FounderVision.tsx) | |
| Headline statistics | [`StatsStrip.tsx`](../../src/components/StatsStrip.tsx) | |
| Default country code `91` | `formatWhatsAppNumber` | Added to ten-digit numbers |
| Photo limit 5 MB | [`SpeakerApplicationModal.tsx`](../../src/components/SpeakerApplicationModal.tsx) | Browser check only |
| Storage bucket name | `uploadSpeakerPhoto` in [`speakerService.ts`](../../src/services/speakerService.ts) | |

## Tool configuration

| File | Sets |
| --- | --- |
| [`vite.config.ts`](../../vite.config.ts) | Port 3000, React plugin, gallery watcher |
| [`tsconfig.json`](../../tsconfig.json) | Strict mode, no unused locals or parameters, `src` only |
| [`tailwind.config.js`](../../tailwind.config.js) | Brand colours, Inter |
| [`postcss.config.js`](../../postcss.config.js) | Tailwind and Autoprefixer |
| [`public/_redirects`](../../public/_redirects) | SPA fallback for hosts that read this file; Vercel does not |
| [`.gitignore`](../../.gitignore) | Also ignores `public/*.png` except `logo-full.png` and `favicon.png`. Put new images in a subfolder |

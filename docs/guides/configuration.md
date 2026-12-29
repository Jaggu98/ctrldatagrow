# Configuration

## Environment variables

Copy [`.env.example`](../../.env.example) to `.env`, which Git ignores.

| Variable | Used by | Required | Notes |
| --- | --- | --- | --- |
| `VITE_SUPABASE_URL` | Website | For any data | Built into the public bundle |
| `VITE_SUPABASE_ANON_KEY` | Website | For any data | Built into the public bundle |
| `SUPABASE_URL` | Express, `setup-admin.mjs` | For those tools | Falls back to `VITE_SUPABASE_URL` |
| `SUPABASE_SERVICE_ROLE_KEY` | Express, `setup-admin.mjs` | For those tools | **Secret.** Bypasses all database policies |
| `VITE_CDG_WHATSAPP_NUMBER` | Website | For desk buttons | Country code first, digits only. Buttons are hidden while it is empty |
| `ALLOWED_ORIGINS` | Express | No | Comma-separated sites that may call the API. Defaults to localhost:3000 and ctrldatagrow.in |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | `setup-admin.mjs` | For that script | Password of 12 characters or more. Remove after use |
| `PORT` | Express | No | Default 5000 |
| `NODE_ENV` | Express | No | `test` stops the server from listening |

Rules:

- Anything starting with `VITE_` is visible to every visitor. Never put a secret there.
- Vite reads the variables when it starts or builds. On Vercel, changing one requires a new deployment.
- The website counts as unconfigured while the URL or key is empty, or the URL still contains `your-project-id`.
- `npm run server` loads `.env` when the file exists.

## Values set in code

These change behaviour but are not environment variables.

| Value | Location | Note |
| --- | --- | --- |
| Site URL in messages | Templates in [`whatsappService.ts`](../../src/services/whatsappService.ts) | `ctrldatagrow.in` |
| Contact email, social links | [`Footer.tsx`](../../src/components/Footer.tsx) | |
| Founder links and figures | [`FounderVision.tsx`](../../src/components/FounderVision.tsx) | |
| Mentor ribbons and links | [`mentors.ts`](../../src/data/mentors.ts) | Repeat the founder figures; change both |
| Headline statistics | [`StatsStrip.tsx`](../../src/components/StatsStrip.tsx) | |
| Default country code `91` | `formatWhatsAppNumber` | Added to ten-digit numbers |
| Photo limit 5 MB and types | [`speakerService.ts`](../../src/services/speakerService.ts) | Also enforced by the bucket |
| Storage bucket name | `uploadSpeakerPhoto` in [`speakerService.ts`](../../src/services/speakerService.ts) | |

## Tool configuration

| File | Sets |
| --- | --- |
| [`vite.config.ts`](../../vite.config.ts) | Port 3000, React plugin, gallery watcher, separate library files |
| [`tsconfig.json`](../../tsconfig.json) | Strict mode, no unused locals or parameters, `src` only |
| [`tailwind.config.js`](../../tailwind.config.js) | Brand colours, Inter, a few extra sizes |
| [`vercel.json`](../../vercel.json) | Serves the page for `/register` and `/admin` |
| [`postcss.config.js`](../../postcss.config.js) | Tailwind and Autoprefixer |
| [`public/_redirects`](../../public/_redirects) | SPA fallback for hosts that read this file; Vercel does not |
| [`.gitignore`](../../.gitignore) | Also ignores `public/*.png` except `logo-full.png` and `favicon.png`. Put new images in a subfolder |

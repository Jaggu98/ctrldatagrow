# Troubleshooting

Start with the browser console and the network tab. Several failures are logged there but not shown on the page.

## Submissions

| Symptom | Cause | What to do |
| --- | --- | --- |
| A college has a `CB-…` reference but no booking exists | Submitted before [KI-01](../handoff/status-and-roadmap.md#ki-01) was fixed | Contact the college for the details; the data was not stored |
| Console: `new row violates row-level security policy` | `.select()` after an anonymous insert, or `status` is not `pending` | See [Database](../architecture/database.md#row-level-security) |
| `Supabase is not configured` | Missing variables, or not restarted or redeployed | [Configuration](configuration.md) |
| `permission denied for table …` | Table grants missing | Run the latest migration |
| The form says too many requests came from an email address | Five submissions in 24 hours | Wait, or add the record as an admin |
| The hackathon form shows an error | The `hackathon_inquiries` table is missing | Run the latest migration |

## Speaker photos

| Symptom | Cause |
| --- | --- |
| Broken image in the portal | An older photo in a private `speaker-resumes` bucket |
| `photo_url` starts with `data:` | The upload was refused. Check that the `speaker-photos` bucket exists |
| Portal is slow to list speakers | Many `data:` images |

See [Storage](../architecture/database.md#storage).

## Admin portal

| Symptom | Cause | What to do |
| --- | --- | --- |
| "No access" after signing in | The account's ID is not in `admin_users.user_id` | [Link the account](development-setup.md#create-an-administrator) |
| A status change shows an error | The update was refused | Same check |
| `/admin` shows 404 | The host is not using `vercel.json` | Use `/#admin`; see [KI-06](../handoff/status-and-roadmap.md#ki-06) |
| The portal opens without sign-in and says "Preview, no database connected" | Supabase variables missing from that build | Set them and redeploy |
| The same resources appear twice | The seed was run more than once | Delete the duplicates |

## Development

| Symptom | Cause | What to do |
| --- | --- | --- |
| Engine warning on install | Node older than 22.9 | Upgrade Node |
| Port 3000 in use | Another process | `npm run dev -- --port 3001` |
| Mentor badges hang still | The visitor or computer asks for reduced motion | Intended; every ribbon stays visible |
| New image in `public/` is not committed | `public/*.png` is ignored | Put it in a subfolder |
| API returns 503 | Variables missing | Fill in `.env` |

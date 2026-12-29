# Troubleshooting

Start with the browser console and the network tab. Several failures are logged there but not shown on the page.

## Submissions

| Symptom | Cause | What to do |
| --- | --- | --- |
| A college has a `CB-…` reference but no booking exists | [KI-01](../handoff/status-and-roadmap.md#ki-01): the insert was refused and success was shown | Contact the college for the details; the data was not stored |
| Console: `new row violates row-level security policy` | `.select()` after an anonymous insert, or `status` is not `pending` | See [Database](../architecture/database.md#row-level-security) |
| `Supabase is not configured` | Missing variables, or not restarted or redeployed | [Configuration](configuration.md) |
| `permission denied for table …` | Table grants missing | Grant the needed privilege to `anon` or `authenticated`; see [KI-11](../handoff/status-and-roadmap.md#ki-11) |
| `duplicate key value` after a slow submission | The first attempt was saved and its response lost | Check the table for that reference |
| A hackathon inquiry cannot be found | [KI-05](../handoff/status-and-roadmap.md#ki-05): never stored | Not recoverable |

## Speaker photos

| Symptom | Cause |
| --- | --- |
| Broken image in the portal | The bucket is private but the app stores public URLs |
| `photo_url` starts with `data:` | The upload was refused and the fallback was used |
| Portal is slow to list speakers | Large `data:` images in two columns |

All three are part of [KI-09](../handoff/status-and-roadmap.md#ki-09).

## Admin portal

| Symptom | Cause | What to do |
| --- | --- | --- |
| Signed in, every tab empty | The account is not in `admin_users`, there is no data, or a filter is active. Load errors are not displayed | Check the network response, then `admin_users` |
| A status returns to its old value after refresh | The update matched no rows | Same checks |
| `#admin` does nothing | The hash was already `#admin` | Reload the page |
| `/admin` shows 404 | Host has no SPA fallback | Use `/#admin`; fix [KI-06](../handoff/status-and-roadmap.md#ki-06) |
| Header says "Local Preview Mode" | Supabase variables missing from that build | Set them and redeploy |
| Search fails with commas or brackets | They have meaning in the filter syntax | Search a simpler term |
| Eye icon does nothing for ambassadors | The detail view was never built ([KI-18](../handoff/status-and-roadmap.md#ki-18)) | Export CSV |
| The same resources appear twice | The seed was run more than once | Delete the duplicates |
| Edits to a resource fail | The list is showing built-in samples after an error | Fix the connection first |

## Development

| Symptom | Cause | What to do |
| --- | --- | --- |
| `galleryManifest.json` always modified | Timestamp on every run | `git checkout -- src/data/galleryManifest.json` |
| Engine warning on install | Node older than 22 | Upgrade Node |
| Port 3000 in use | Another process | `npm run dev -- --port 3001` |
| New image in `public/` is not committed | `public/*.png` is ignored | Put it in a subfolder |
| API returns `simulated-…` IDs | Server started without variables | `node --env-file=.env server/index.mjs` |
| `animate-in` has no effect | Plugin not installed | Expected today |

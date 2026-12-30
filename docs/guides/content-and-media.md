# Content and media

Where each piece of public content lives. Everything except learning resources needs a code change and a deployment.

| Content | Edit |
| --- | --- |
| Learning resources | [Admin portal](admin-portal.md#books-and-resources) |
| Institutions in the marquee | `INSTITUTIONS` in [`mockData.ts`](../../src/data/mockData.ts), logos in `public/images/colleges/` |
| Experts used by "Plan your campus session" | `EXPERTS_DATA` in the same file |
| Articles | `ARTICLES_DATA` for cards; body text in [`Insights.tsx`](../../src/components/Insights.tsx) |
| Trainers and mentors | [`mentors.ts`](../../src/data/mentors.ts). See [Mentor badges](#mentor-badges) |
| FAQ | `FAQ_DATA` |
| Testimonials | `TESTIMONIALS` in [`testimonials.ts`](../../src/data/testimonials.ts). Real, approved quotes only; the section stays off the live site while the list is empty |
| Session formats | [`TwelveWays.tsx`](../../src/components/TwelveWays.tsx) |
| Statistics | [`StatsStrip.tsx`](../../src/components/StatsStrip.tsx) |
| Founder profile | [`FounderVision.tsx`](../../src/components/FounderVision.tsx) |
| Contact and social links | [`Footer.tsx`](../../src/components/Footer.tsx) |
| Page title and description | [`index.html`](../../index.html) |
| WhatsApp messages | [`whatsappService.ts`](../../src/services/whatsappService.ts) |

## Mentor badges

Each entry in `MENTORS` is one badge. The sixth is still a placeholder ([KI-25](../handoff/status-and-roadmap.md#ki-25)).

| Field | Shows |
| --- | --- |
| `name`, `role`, `tags` | Text under the photo |
| `kind` | Label in the coloured band |
| `photo` | Portrait, such as `/images/mentors/name.webp`. Without it the badge shows `monogram` and "Photo pending" |
| `ribbons` | Optional achievements, each with `value`, `label`, `href` and `colour`. The first is styled for a gold ribbon |
| `arched`, `tone`, `lanyard` | Photo shape and colours |

- Use a portrait about 720 × 774 pixels with space above the hair. The frame crops the sides when ribbons are present.
- Keep ribbon text short: up to about eight characters for `value`, and two short lines for `label`.
- The figures on Jagadeesh's ribbons also appear in `FounderVision.tsx`. Change both together.
- Publish only facts the mentor has confirmed.

## Gallery

1. Put JPG, PNG, WebP, SVG, AVIF or GIF files in `public/gallery/`.
2. The manifest updates when `dev` or `build` runs, or with `npm run update-gallery`.
3. Commit the photos and `src/data/galleryManifest.json`.

Photos are sorted by file name. The first three are featured.

### Captions

Captions live in [`src/data/gallery-meta.json`](../../src/data/gallery-meta.json), keyed by exact file name:

```json
{
  "photo-file-name.jpeg": {
    "title": "What happened",
    "description": "One factual sentence.",
    "institution": "College, city",
    "attendees": "Audience, if known",
    "category": "Workshops",
    "tag": "WORKSHOP",
    "focus": "50% 30%"
  }
}
```

Frames are wider than most phone photos, so they crop. `focus` is the point to keep, across then down: use a low second number when faces are near the top. Set `"whole": true` instead for newspaper cuttings, collages and wide groups, which are then shown uncropped.

Leave out what you do not know; empty fields are hidden. A photo with no entry gets a neutral title and nothing invented. Categories: `Keynotes`, `Workshops`, `Guest Lectures`, `Institutional`, `Leadership`.

The current captions were written from the file names in `public/GALLAERY/` and what each photo visibly shows. The owner should confirm them ([KI-12](../handoff/status-and-roadmap.md#ki-12)).

An identical copy of a photo is skipped, so each picture appears once.

### `public/GALLAERY/`

Copies with descriptive names, but nothing reads this folder. Fourteen of its 15 photos are byte-for-byte copies of files in `public/gallery/`; the exception is `Microsoft_Agentic_AI_Guest_Speaker_Banner.jpeg`. Its three PNG files duplicate the logos and a portrait. The folder is still published, adding about 3 MB.

`public/gallery/` also contains three redundant copies of its own photos. The generator skips them.

## Images

| Folder | Holds |
| --- | --- |
| `public/images/` | Page images. The hero is `hero-auditorium.webp`, 246 kB |
| `public/images/colleges/` | Institution logos |
| `public/images/mentors/` | Mentor portraits and the crest |
| `public/assets/` | `cdg-emblem.png`, used by the logo and speaker form |

Nothing resizes images at build time. Compress before committing; WebP under 300 kB suits most sections. About twenty image files here and in `public/` are not referenced by any code (`favicon.ico` aside), including five founder portraits totalling about 8 MB ([KI-23](../handoff/status-and-roadmap.md#ki-23)).

Do not add PNG files directly in `public/`; `.gitignore` excludes them.

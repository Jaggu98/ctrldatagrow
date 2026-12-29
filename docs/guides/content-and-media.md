# Content and media

Where each piece of public content lives. Everything except learning resources needs a code change and a deployment.

| Content | Edit |
| --- | --- |
| Learning resources | [Admin portal](admin-portal.md#books-and-resources) |
| Institutions in the marquee | `INSTITUTIONS` in [`mockData.ts`](../../src/data/mockData.ts), logos in `public/images/colleges/` |
| Experts used by "Plan your campus session" | `EXPERTS_DATA` in the same file |
| Articles | `ARTICLES_DATA` for cards; body text in [`Insights.tsx`](../../src/components/Insights.tsx) |
| FAQ | `FAQ_DATA` |
| Session formats | [`TwelveWays.tsx`](../../src/components/TwelveWays.tsx) |
| Statistics | [`StatsStrip.tsx`](../../src/components/StatsStrip.tsx) |
| Founder profile | [`FounderVision.tsx`](../../src/components/FounderVision.tsx) |
| Contact and social links | [`Footer.tsx`](../../src/components/Footer.tsx) |
| Page title and description | [`index.html`](../../index.html) |
| WhatsApp messages | [`whatsappService.ts`](../../src/services/whatsappService.ts) |

## Gallery

1. Put JPG, PNG, WebP, SVG, AVIF or GIF files in `public/gallery/`.
2. The manifest updates when `dev` or `build` runs, or with `npm run update-gallery`.
3. Commit the photos and `src/data/galleryManifest.json`.

Photos are sorted by file name. The first three are featured.

### Captions

**Without your own captions, the script assigns invented ones by position.** It cycles through 24 entries in `CURATED_MILESTONES`, so titles, institutions and attendance figures have no connection to the photo, and adding one file can shift all the others.

For example, the second photo is labelled "Agentic AI Conclave Keynote Speaker, 650+ Delegates". The identical image in `public/GALLAERY/` is named `Microsoft_Faculty_Development_session_New_Horizon_Banglore`. This affects every photo today ([KI-12](../handoff/status-and-roadmap.md#ki-12)).

To set real captions, create `src/data/gallery-meta.json`, keyed by exact file name. The script already supports it; the file does not exist yet.

```json
{
  "photo-file-name.jpeg": {
    "title": "What happened",
    "description": "One factual sentence.",
    "institution": "College, city",
    "attendees": "Audience, if known",
    "category": "Workshops",
    "tag": "WORKSHOP"
  }
}
```

Fill in **all six** fields. Any that are missing or empty fall back to the invented text. Categories: `Keynotes`, `Workshops`, `Guest Lectures`, `Institutional`, `Leadership`.

### `public/GALLAERY/`

Added in the latest commit with descriptive names, but nothing reads this folder. Fourteen of its 15 photos are byte-for-byte copies of files in `public/gallery/`; the exception is `Microsoft_Agentic_AI_Guest_Speaker_Banner.jpeg`. Its three PNG files duplicate the logos and a portrait. Its names are the best available source for real captions. The folder is still published, adding about 3 MB.

`public/gallery/` also contains three redundant copies of its own photos, so visitors see the same image under different captions.

## Images

| Folder | Holds |
| --- | --- |
| `public/images/` | Page images. The largest in use is `hero-auditorium.png`, 2.4 MB |
| `public/images/colleges/` | Institution logos |
| `public/assets/` | `cdg-emblem.png`, used by the logo and speaker form |

Nothing resizes images at build time. Compress before committing; WebP under 300 kB suits most sections. Twenty image files here and in `public/` are not referenced by any code (`favicon.ico` aside), including four founder portraits totalling about 7 MB ([KI-23](../handoff/status-and-roadmap.md#ki-23)).

Do not add PNG files directly in `public/`; `.gitignore` excludes them.

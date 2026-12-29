# Status and roadmap

Updated 30 December 2026, at commit `76a60ce` on `main`. Update this page whenever an issue is fixed or found.

**What the statuses mean**

- **Fixed in code**: changed, tested locally and live on the website. Parts that depend on the database also need the [latest migration](../../supabase/migrations/20261229_submission_and_access_fixes.sql) on production.
- **Needs the owner**: requires a decision, a password or an account that is not in the repository.
- **Open**: known and not fixed.

<a id="before-you-deploy"></a>
## Check production now

The live site was running this code on 30 December 2026. **Whether its database migration was run is not known**, because the production database was not inspected. Without the migration, hackathon inquiries show an error and speaker photos are stored as text in the table.

1. See whether the migration was run. This read-only query returns `true` twice if it was:

   ```sql
   SELECT to_regclass('public.hackathon_inquiries') IS NOT NULL AS has_hackathon_table,
          EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'speaker-photos') AS has_photo_bucket;
   ```

2. If either is `false`, take a backup in Supabase, then check that every administrator will keep access. Each should have a `user_id`, or a confirmed account with the same email:

   ```sql
   SELECT a.email, a.user_id, u.id AS account_id, u.email_confirmed_at
   FROM public.admin_users a
   LEFT JOIN auth.users u ON lower(u.email) = lower(a.email);
   ```

3. Run `supabase/migrations/20261229_submission_and_access_fixes.sql` in the SQL editor.
4. Set `VITE_CDG_WHATSAPP_NUMBER` in Vercel and redeploy. The live build has none.
5. Submit one test entry per form, following the [release checklist](../guides/deployment.md#release-checklist).

## Summary

| Status | Issues |
| --- | --- |
| Needs the owner | [KI-02](#ki-02), [KI-03](#ki-03), [KI-04](#ki-04), [KI-07](#ki-07), [KI-10](#ki-10), [KI-12](#ki-12), [KI-17](#ki-17), [KI-25](#ki-25) |
| Open or partly open | [KI-15](#ki-15), [KI-16](#ki-16), [KI-21](#ki-21), [KI-22](#ki-22), [KI-23](#ki-23), [KI-24](#ki-24) |
| Fixed in code | [KI-01](#ki-01), [KI-05](#ki-05), [KI-06](#ki-06), [KI-08](#ki-08), [KI-09](#ki-09), [KI-11](#ki-11), [KI-13](#ki-13), [KI-14](#ki-14), [KI-18](#ki-18), [KI-19](#ki-19), [KI-20](#ki-20) |

The status of each feature is in the [project overview](../overview/project-overview.md#feature-status).

## Known issues

<a id="urgent"></a>
### Needs the owner

<a id="ki-02"></a>
#### KI-02: An administrator password was published

- **Fixed in code:** `scripts/setup-admin.mjs` reads the password from the environment, and the schema no longer creates an administrator.
- **Still needed:** the old password remains in public Git history. If it was ever used on production, change it now and review the sign-in history in Supabase. Whether it works there was not tried.

<a id="ki-03"></a>
#### KI-03: A Chrome profile is in Git history

- **Where:** `temp-chrome/`, about 1,500 files, in commits `6cee94c`, `842a493` and `b332b3e`. It is no longer in the working tree.
- **Effect:** the files include `Login Data`, `Cookies` and `History`. Only the file names were read; the contents were **not opened**.
- **Needed:** the person who created it should sign out of those sessions and change any saved passwords. Rewriting history with `git filter-repo` removes it from new clones but affects everyone's copy, so agree on it first.

<a id="ki-04"></a>
#### KI-04: The WhatsApp desk number is not set

- **Fixed in code:** the placeholder `98765 43210` is gone. The number comes from `VITE_CDG_WHATSAPP_NUMBER`, and the "message the desk" buttons stay hidden while it is empty.
- **Needed:** set the real number in Vercel and redeploy. The live build of 30 December 2026 has none, so the buttons are hidden there.

<a id="ki-07"></a>
#### KI-07: An administrator may use a domain that does not resolve

- **Fixed in code:** links use `ctrldatagrow.in`, and administrators are recognised by account ID instead of email.
- **Needed:** if `admin@ctrldatagrow.com` exists on production and CDG does not own that domain, delete the account. Whoever registers the domain could receive its password reset.

<a id="ki-10"></a>
#### KI-10: There is no payment

- **Fixed in code:** priced resources read "coming soon", and the database hides a priced resource that has a real link.
- **Needed:** decide whether to sell resources. Selling needs a payment provider and a server that checks the purchase.

<a id="ki-12"></a>
#### KI-12: Published claims need the owner's approval

- **Fixed in code:** the invented gallery captions are gone. The 32 photos now use [`gallery-meta.json`](../../src/data/gallery-meta.json), written from the owner's own file names and what each photo shows. The gallery and the statistics both say 7,000+ students.
- **Please confirm:** the captions, the headline figures (30+ experts, 15+ institutions, 7,000+ students, 20+ lectures, 10+ workshops), "Save 70%", the 24-hour replacement guarantee, encrypted attendee data, the grant amounts, the quote from an unnamed dean, the founder figures shown in the Team section and on the mentor ribbons (Top 4 on Topmate, 20,000+ followers, 4.6 million Quora views, 6+ years), and whether the people in `EXPERTS_DATA` are real.

<a id="ki-17"></a>
#### KI-17: There is no privacy policy

The dead footer links are removed. The site still collects names, phones, emails and photos without a privacy notice. Obtain legal advice on Indian data-protection requirements.

<a id="ki-25"></a>
#### KI-25: Placeholder mentor badges are public

"Mentor Profile 03" and "Mentor Profile 04" are on the live site with "Photo pending" and "[Bio pending]", under text that says mentors are verified. **Needed:** send two confirmed mentors, or remove both entries from [`mentors.ts`](../../src/data/mentors.ts) until then.

### Open or partly open

<a id="ki-15"></a>
#### KI-15: The Express server is incomplete

It now answers 503 when unconfigured, loads `.env`, limits origins and submissions, and escapes search text. It still lacks bookings, hackathons and resources, and the website does not use it. **Decide** whether to remove it.

<a id="ki-16"></a>
#### KI-16: Spam protection is basic

The database accepts five submissions per email address, per form, in 24 hours. Someone who changes the address each time is not stopped, and photo uploads are not counted. **Next step:** a CAPTCHA checked by a server or edge function.

<a id="ki-21"></a>
#### KI-21: Accessibility has not been audited

Overlays now have a dialog role, keep keyboard focus inside and close with Escape. Labels are linked to fields, clickable cards work from the keyboard, and motion respects the reduced-motion setting. No screen reader or contrast audit has been run.

<a id="ki-22"></a>
#### KI-22: No linting or browser tests

Automated tests and CI exist; see [Testing](../guides/testing.md). There is no linter, and the forms were checked in a browser by hand.

<a id="ki-23"></a>
#### KI-23: Unused images are still published

The admin portal now loads separately, the main script fell from 664 kB to 269 kB, and the hero image from 2.4 MB to 246 kB. The build is still 23 MB, mostly unused images in `public/`, including `public/GALLAERY/`. **Next step:** delete them once the owner confirms.

<a id="ki-24"></a>
#### KI-24: Unused components

Eight components are not on the page ([list](../architecture/components.md#not-on-the-page)). To bring back the expert directory, expose a **view with only public columns**. A select policy on `speakers` would publish emails, phones and fees.

### Fixed in code

<a id="ki-01"></a>
#### KI-01: Campus bookings were lost while the visitor saw success

The insert asked for the row back, which visitors may not do, and the error was reported as success. Both are corrected: a booking is saved, or the visitor sees an error. **Still worth doing:** look for colleges that hold a `CB-` reference with no record, because those requests were never stored.

<a id="ki-05"></a>
#### KI-05: Hackathon inquiries were discarded

They are saved in `hackathon_inquiries` and appear in the admin portal. Earlier inquiries cannot be recovered.

<a id="ki-06"></a>
#### KI-06: Direct links to `/register` and `/admin` returned 404

`vercel.json` sends unknown paths to the page. Both addresses opened on the live site on 30 December 2026.

<a id="ki-08"></a>
#### KI-08: The booking form ignored the visitor's selection

Format, subject, date and department now carry into the form, and all lists share one source.

<a id="ki-09"></a>
#### KI-09: Speaker photo storage depended on the script used

Photos have their own public bucket, `speaker-photos`. Uploading was tested against the policies locally, not on a real Supabase project.

<a id="ki-11"></a>
#### KI-11: Refused admin changes looked successful

The portal checks that a row changed and shows an error otherwise. Table grants are explicit.

<a id="ki-13"></a>
#### KI-13: Schema scripts differed and were not repeatable

The new migration can be run again safely, `full_schema.sql` includes it, and starter resources are added only to an empty table.

<a id="ki-14"></a>
#### KI-14: Anyone could upload any file

The public bucket accepts JPEG, PNG and WebP up to 5 MB. The two older buckets refuse public uploads. Existing files and their visibility are unchanged.

<a id="ki-18"></a>
#### KI-18: Unfinished admin features

All four record types have a detail view with notes, "under review", approve and reject. The reviewer and time are recorded, lists page by 50, errors are shown, and messages match the status.

<a id="ki-19"></a>
#### KI-19: CSV exports were unsafe

One shared function quotes every cell and stops formulas from running.

<a id="ki-20"></a>
#### KI-20: Dependency advisories

`npm audit` reported none on 30 December 2026.

## Roadmap

A proposal. The team has not agreed to it.

**Now**

- [x] Deploy the website code
- [ ] Confirm the database migration: [Check production now](#check-production-now)
- [ ] Replace or remove the two placeholder mentors (KI-25)
- [ ] Change the published password and review access (KI-02, KI-07)
- [ ] Deal with the exposed browser profile (KI-03)
- [ ] Contact colleges whose bookings were not stored (KI-01)

**Next**

- [ ] Approve captions, figures and promises (KI-12)
- [ ] Publish a privacy policy (KI-17)
- [ ] Notify staff automatically of new submissions
- [ ] Add a CAPTCHA (KI-16)

**Later**

- [ ] Delete unused images and components (KI-23, KI-24)
- [ ] Keep or remove the Express server (KI-15)
- [ ] Browser tests, linting and an accessibility audit (KI-21, KI-22)
- [ ] Public expert directory and payments, if wanted (KI-10, KI-24)

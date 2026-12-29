# Status and roadmap

As of commit `2275a3e`, 29 December 2026. Update this page whenever an issue is fixed or found.

**How each issue was confirmed**

- **Tested**: reproduced by running the app, the SQL in a local Postgres engine, or a request to the live site.
- **Code**: read directly from the source.
- **Unconfirmed**: depends on production settings that were not visible.

## Summary

The website builds and renders. Speaker and ambassador applications are complete in code. **Campus booking, the main call to action, does not save**, hackathon inquiries are discarded, and credentials in the public repository need immediate attention.

| Priority | Issues |
| --- | --- |
| Urgent | [KI-01](#ki-01), [KI-02](#ki-02), [KI-03](#ki-03), [KI-04](#ki-04) |
| High | [KI-05](#ki-05), [KI-06](#ki-06), [KI-07](#ki-07), [KI-08](#ki-08), [KI-09](#ki-09), [KI-12](#ki-12) |
| Medium | [KI-10](#ki-10), [KI-11](#ki-11), [KI-14](#ki-14), [KI-15](#ki-15), [KI-16](#ki-16), [KI-17](#ki-17), [KI-18](#ki-18), [KI-19](#ki-19), [KI-20](#ki-20), [KI-22](#ki-22) |
| Low | [KI-13](#ki-13), [KI-21](#ki-21), [KI-23](#ki-23), [KI-24](#ki-24) |

The status of each feature is in the [project overview](../overview/project-overview.md#feature-status).

## Known issues

### Urgent

<a id="ki-01"></a>
#### KI-01: Campus bookings are lost while the visitor sees success

- **Where:** `submitCampusBooking` in [`campusBookingService.ts`](../../src/services/campusBookingService.ts)
- **Cause:** two faults together. The insert chains `.select()`, which anonymous visitors are not allowed to do, so Postgres refuses it. The error branch then returns `success: true` with a generated reference.
- **Effect:** the college reads "recorded in the database". No row exists. Network failures and missing configuration behave the same way.
- **Confirmed:** Tested. The insert fails with error `42501` under both script sets and succeeds without `.select()`. In the running app, the same error produced the success screen. If production has extra policies, bookings may be saved there; check the table.
- **Fix:** remove `.select().maybeSingle()`, return `success: false` in both error branches, and add the retry used by the other forms. Then look for colleges that messaged about a `CB-` reference with no record.

<a id="ki-02"></a>
#### KI-02: Administrator password committed to a public repository

- **Where:** [`scripts/setup-admin.mjs`](../../scripts/setup-admin.mjs)
- **Effect:** if the script was ever run against production and the password not changed, anyone can sign in and read every applicant's details. Running it again resets the password to the published value.
- **Confirmed:** Code; the repository is reachable without signing in. Whether the password works in production was not tried.
- **Fix:** change the password now, review sign-in history in Supabase, then make the script read the password from the environment. Removing it from the file does not remove it from history.

<a id="ki-03"></a>
#### KI-03: A Chrome profile is in Git history

- **Where:** `temp-chrome/`, about 1,500 files, in commits `6cee94c`, `842a493` and `b332b3e`. It is no longer in the working tree.
- **Effect:** the files include `Login Data`, `Cookies`, `History` and session data. It looks like a temporary automation profile, but the contents were **not opened** for this documentation.
- **Confirmed:** Code, file names only.
- **Fix:** the person who created it should decide what it contained, then sign out of those sessions and change any saved passwords. Rewriting history with `git filter-repo` removes it from new clones but affects everyone's copy, so agree on it first.

<a id="ki-04"></a>
#### KI-04: The WhatsApp desk number is a placeholder

- **Where:** `CDG_OFFICIAL_WHATSAPP` in [`whatsappService.ts`](../../src/services/whatsappService.ts). It is the same `98765 43210` sample shown as placeholder text in the forms.
- **Effect:** "Send Direct Notice to CDG Desk" and "Notify CDG Editorial Desk" open a chat with that number, carrying the applicant's name and phone. CDG receives nothing and a stranger may.
- **Confirmed:** Code. Ask the owner whether the number is really theirs.
- **Fix:** set the real number, ideally from an environment variable.

### High

<a id="ki-05"></a>
#### KI-05: Hackathon inquiries are discarded

- **Where:** `handleFormSubmit` in [`HackathonSponsorship.tsx`](../../src/components/HackathonSponsorship.tsx)
- **Effect:** college and sponsor inquiries show success and a promise of contact within 24 hours, but no request is sent. "Download Sponsor Deck" opens the same form.
- **Confirmed:** Tested.
- **Fix:** add a table and service, or replace the form with an email link until then.

<a id="ki-06"></a>
#### KI-06: Direct links to `/register` and `/admin` return 404

- **Cause:** Vercel needs a rewrite rule; the repository has only a Netlify-style `_redirects`.
- **Effect:** shared or refreshed registration links fail. Buttons on the page work, because they do not reload it.
- **Confirmed:** Tested on the live site.
- **Fix:** see [Deployment](../guides/deployment.md#fix-direct-links). `/#register` works meanwhile.

<a id="ki-07"></a>
#### KI-07: The code refers to a domain that does not resolve

- **Where:** WhatsApp templates and `admin@ctrldatagrow.com`. The live site and footer email use `ctrldatagrow.in`.
- **Effect:** links in messages are dead. More seriously, administrator access is matched by email: if CDG does not own `ctrldatagrow.com`, whoever registers it could receive that account's password reset.
- **Confirmed:** Tested (DNS). Who owns the domain is unconfirmed.
- **Fix:** move the admin account and links to a domain CDG controls, delete the old `admin_users` row, and consider matching on `user_id` only.

<a id="ki-08"></a>
#### KI-08: The booking form ignores what the visitor selected

- **Where:** [`PartnerModal.tsx`](../../src/components/PartnerModal.tsx), [`PlanCard.tsx`](../../src/components/PlanCard.tsx)
- **Effect:**
  - The chosen format or expert never reaches the form, because initial state is read once while the overlay is closed.
  - The default programme, "Business Analytics Workshops", is not in the list. The visitor sees "Azure Databricks & Cloud Analytics" while the other value is submitted.
  - The twelve format names do not match any programme option.
  - The chosen expert is not saved, and `PlanCard` drops format, date and department.
  - Old values remain after submitting and closing.
- **Confirmed:** Tested.
- **Fix:** mount the overlay only when open, align the option lists, and store the expert.

<a id="ki-09"></a>
#### KI-09: Speaker photo storage depends on which script was run

- **Effect:** `full_schema.sql` makes the bucket public and the migrations make it private, but the app always stores a public URL. In a private bucket, photos appear broken.
- The upload uses `upsert: true`. Supabase documents that as needing select and update permission as well; no update policy exists, so uploads may be refused and photos stored as text in the table.
- **Confirmed:** Bucket difference tested. Upload behaviour unconfirmed; test it on a real project.
- **Fix:** choose a dedicated photo bucket, remove `upsert`, stop copying the photo to `resume_url`, and make both scripts agree.

<a id="ki-12"></a>
#### KI-12: Published content is not verified

- **Gallery:** titles, institutions and attendance are assigned by position ([details](../guides/content-and-media.md#captions)). Named universities appear beside unrelated photos.
- **Figures disagree:** "7,000+ students" in the statistics, "10,000+" in the gallery, "50+ universities" for hackathons against "15+ institutions".
- **Experts:** the five people in `EXPERTS_DATA` are sample data, but two sections present them as bookable.
- **Promises:** a 24-hour replacement guarantee, encrypted attendee data, and grants up to ₹2 lakh.
- **Confirmed:** Code. Whether the claims are true is for the business to answer.
- **Fix:** write `gallery-meta.json`, and have the owner approve every figure, name and promise.

### Medium

<a id="ki-10"></a>
#### KI-10: Paid resources are not protected

A price shows a lock and "Unlock Now", but opening the item gives the link, and the public API returns `link_url` for every published row. There is no payment. The five seeded resources all link to `#`. **Fix:** hide prices until payment exists, then serve paid files through a server that checks the purchase. *Code.*

<a id="ki-11"></a>
#### KI-11: Refused admin changes look successful

Updates and deletes blocked by a policy affect zero rows without an error, and the portal then shows the new status until refresh. The SQL also never grants `UPDATE` or `DELETE` on submission tables to `authenticated`, relying on platform defaults. **Fix:** check the returned rows and add explicit grants. *Tested in SQL.*

<a id="ki-14"></a>
#### KI-14: Anyone can upload any file

The storage policy checks only the bucket name. Size and type are checked only in the browser. With a public bucket this is free anonymous file hosting. **Fix:** set `file_size_limit` and `allowed_mime_types` on both buckets, and close `ambassador-resumes`, which is unused. *Code.*

<a id="ki-15"></a>
#### KI-15: The Express server can discard submissions

Without configuration it returns 201 and simulated data. It does not load `.env`, lacks bookings and resources, accepts every origin and has no rate limiting. **Fix:** remove it, or make it fail at start-up when unconfigured and complete it. *Tested.*

<a id="ki-16"></a>
#### KI-16: No spam protection

Three public tables accept unlimited anonymous inserts. **Fix:** CAPTCHA verified on a server, or an edge function with rate limits. *Code.*

<a id="ki-17"></a>
#### KI-17: Missing privacy policy and dead links

`#privacy` and `#testimonials` in the footer point to nothing. The site collects names, phones, emails and photos without a privacy notice. Obtain legal advice on Indian data-protection requirements. *Tested.*

<a id="ki-18"></a>
#### KI-18: Unfinished admin features

- Ambassador detail view: the button sets state, but no overlay exists. No reject button for ambassadors.
- `reviewed_by` and `reviewed_at` are never set; internal notes and "under review" have no controls.
- Bookings stop at 50 rows without paging.
- Load errors are not displayed.
- The WhatsApp "approved" draft can be sent for any status.
- Badge, tag and button text cannot be edited for resources.
- Sign-out is hidden on phones.

*Code.*

<a id="ki-19"></a>
#### KI-19: CSV exports are unsafe and partly unquoted

Cells beginning with `=`, `+`, `-` or `@` may run as formulas. The booking export leaves several free-text fields unquoted, so a comma in a phone number shifts the columns. **Fix:** one shared CSV function that quotes everything and prefixes risky cells. *Code.*

<a id="ki-20"></a>
#### KI-20: Dependency advisories

`npm audit` on 29 December 2026 reported one critical (the installed Vite 6.4.4, affecting the development server) and two moderate (`postcss-selector-parser`, `semver`). All are build tools and `npm audit fix` offers updates. Until then, do not expose the development server to a network. *Tested.*

<a id="ki-22"></a>
#### KI-22: No tests, linting or CI

See [Testing](../guides/testing.md#what-to-automate-first). *Code.*

### Low

<a id="ki-13"></a>
#### KI-13: Schema scripts differ and are not repeatable

Differences are in [Database](../architecture/database.md#which-script-to-run). Running a seed twice duplicates resources. *Tested.*

<a id="ki-21"></a>
#### KI-21: Accessibility gaps

Form overlays have no dialog role, Escape handling or focus control, and most labels are not connected to inputs. Clickable cards are `div` elements that a keyboard cannot reach. Motion ignores the reduced-motion setting. *Code; no audit was run.*

<a id="ki-23"></a>
#### KI-23: Page weight

One 664 kB script that includes the admin portal, a 2.4 MB hero image, and 24 MB of public files, many unused or duplicated. **Fix:** lazy-load `AdminDashboard`, compress images, delete unused files after the owner confirms. *Tested.*

<a id="ki-24"></a>
#### KI-24: Unused components

Eight components are not on the page ([list](../architecture/components.md#not-on-the-page)). `handleExploreExperts` scrolls to `#experts`, which does not exist. The confirmation screen tells speakers they will appear in a live catalogue; there is none. To bring the directory back, expose a **view with only public columns**. A select policy on `speakers` would publish emails, phones and fees. *Code; policy behaviour tested.*

## Roadmap

A proposal based on the issues above. No roadmap existed in the repository, and the team has not agreed to this one.

### Phase 1: stop losing leads and close exposures

- [ ] Change the admin password and review access (KI-02)
- [ ] Assess the exposed browser profile (KI-03)
- [ ] Fix booking submission (KI-01)
- [ ] Set the real WhatsApp number (KI-04)
- [ ] Move to the correct domain (KI-07)
- [ ] Add the Vercel rewrite (KI-06)
- [ ] Save or remove the hackathon form (KI-05)

### Phase 2: make it trustworthy

- [ ] Correct captions, figures and claims (KI-12)
- [ ] Publish a privacy policy (KI-17)
- [ ] Carry selections into the booking form (KI-08)
- [ ] Settle photo storage and upload limits (KI-09, KI-14)
- [ ] Detect refused admin changes (KI-11)
- [ ] Add CI with policy tests, and update dependencies (KI-20, KI-22)

### Phase 3: make operations easier

- [ ] Finish the admin portal (KI-18) and exports (KI-19)
- [ ] Notify staff automatically of new submissions
- [ ] Add spam protection (KI-16)
- [ ] Keep or remove the Express server (KI-15)

### Phase 4: grow

- [ ] Public expert directory from approved speakers (KI-24)
- [ ] Payments, if the priced resources are to be sold (KI-10)
- [ ] Performance and accessibility work (KI-21, KI-23)

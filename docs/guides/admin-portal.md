# Admin portal

For the people who process applications and bookings.

> **Until [KI-01](../handoff/status-and-roadmap.md#ki-01) is fixed, do not rely on the Campus Bookings tab.** Colleges may hold a booking reference for a request that was never saved.

## Sign in

Go to `https://ctrldatagrow.in/#admin` and use your administrator email and password. `/admin` shows a 404 on the live site. There is no "forgot password" link; a developer resets passwords in Supabase.

You stay signed in on that browser. On a shared computer, sign out with the icon beside your email. That icon is hidden on phones, so sign out from a wider screen.

## Tabs

| Tab | You can |
| --- | --- |
| Resource Persons | Search, filter, view, approve, reject, message on WhatsApp, export |
| Campus Bookings | The same, with "Confirm" in place of "Approve". Shows the newest 50 |
| Books & CMS | Add, edit, publish, unpublish, delete |
| Ambassadors | Search, filter, approve, export |

The number on a tab counts the records loaded in that tab, not the total. It stays at 0 until you open the tab.

## Reviewing a speaker

1. Filter by **Pending** and open the eye icon.
2. Check the LinkedIn profile.
3. Choose **Approve Profile** or **Reject**.
4. Choose **Send WhatsApp Confirmation**, check the draft, and press send in WhatsApp.

Approving sends nothing by itself. The WhatsApp draft always says "approved", whatever the status, so use it only after approving. Approved speakers do not appear on the website; the directory is switched off.

## Ambassadors

The eye icon does nothing yet and there is no reject button. To read an outreach plan, export the CSV.

## Books and resources

- Put a working link in **Resource Link**. Without one, the visitor's button only closes the window.
- **Price** is a label. Nobody is charged, and the link is open to everyone. Do not add content you intend to sell.
- Untick **Publish immediately** to keep a draft.
- The form does not offer badge, tag or button text. New items get "FREE BOOK", "SQL & MySQL" and "Read Book", even for other subjects or paid items.
- If the public site shows items you did not create, it is using built-in samples because the table is empty or unreachable.
- Deleting is permanent.

## Export

**Export CSV** saves the rows currently listed, after filters. Files contain names, emails and phone numbers: store them privately and delete them when finished. Be careful opening them in a spreadsheet, because cells are not protected against formulas ([KI-19](../handoff/status-and-roadmap.md#ki-19)).

## Not available yet

Internal notes, "under review", reviewer history, undoing a decision to pending, and deleting a submission. The database has columns for the first three; a developer can edit them in Supabase.

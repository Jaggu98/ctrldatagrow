# Admin portal

For the people who process applications and bookings.

## Sign in

Go to `https://ctrldatagrow.in/#admin` and use your administrator email and password. There is no "forgot password" link; a developer resets passwords in Supabase.

You stay signed in on that browser. On a shared computer, use the sign-out icon at the top right. If the portal says your account has no access, ask a developer to add you as an administrator.

## Tabs

| Tab | Contains |
| --- | --- |
| Resource Persons | Speaker applications |
| Campus Bookings | Session requests from colleges |
| Hackathons | Inquiries from colleges and sponsors |
| Ambassadors | Student applications |
| Books & CMS | Learning resources on the website |

Each list shows 50 records at a time. **Load more** brings the next 50. Search and the status filter cover all records, not only those on screen.

## Reviewing a record

1. Filter by **Pending** and open the eye icon.
2. Read the details. For speakers and ambassadors, check the LinkedIn profile.
3. Write anything the team should know under **Private notes** and save. Applicants never see these.
4. Choose **Mark under review**, **Approve** or **Reject**.
5. Open the WhatsApp message, check the draft, and press send in WhatsApp.

Changing a status sends nothing by itself. The draft matches the current status, so set the status first. If a change could not be saved, the portal says so and keeps the old status.

Approved speakers do not appear on the website; the directory is switched off.

## Books and resources

- Put a working link in **Resource Link**. Without one, the website shows "coming soon".
- **Priced items always show "coming soon"**, because there is no payment. An item with both a price and a real link is hidden from the website, so the link cannot leak.
- Badge, topic tag and button text are yours to write.
- Untick **Publish immediately** to keep a draft.
- If the website shows items you did not create, it is using built-in samples because the table is empty or unreachable.
- Deleting is permanent.

## Export

**Export CSV** saves every record that matches the current search and filter, including those not loaded on screen. Files contain names, emails and phone numbers: store them privately and delete them when finished.

## Not available

Setting a record back to pending, and deleting a submission. A developer can do both in Supabase.

# Jenny’s Matcha

Mobile matcha bar in Los Angeles. The site takes requests for individual quotes. A request never reserves time or charges a card.

## Run locally

Use Node 22 and pnpm 10.4.1. Run `pnpm install --frozen-lockfile`, `pnpm check`, then `pnpm build` and `pnpm start`. The production files are in `dist/public`. For development use `pnpm dev`.

## Render and Google Apps Script

Bundle the private mail handler with `pnpm exec esbuild scripts/notification.ts --bundle --format=iife --global-name=Quotes --target=es2019 --outfile=dist/Code.js`, then append scripts/mail.gs to dist/Code.js. Deploy the combined file as a standalone Google Apps Script web app running as Jenny, with access for anyone. Set RECIPIENTS in Script Properties to the comma-separated team addresses. Redeploy with a new version when pricing changes. Use the public /exec URL for VITE_QUOTE_ENDPOINT in Render. Never put recipients or credentials in VITE variables. Test delivery from the Render URL before moving DNS.

## Original Netlify deployment

1. Import the repository in Netlify. The build settings are in netlify.toml. Enable [form detection](https://docs.netlify.com/manage/forms/setup/) and redeploy. Check that **event-quote** appears in Forms. Keep the hidden form in client/index.html in sync with EventQuote.tsx.
2. Under Project configuration → Notifications → Emails and webhooks → Form submission notifications, add a notification for **event-quote** to Jenny’s inbox. Confirm the recipient if prompted. The email field sets Reply-To. See [Netlify notifications](https://docs.netlify.com/manage/forms/notifications/).
3. Check a test submission in Forms and the destination inbox before sharing the site. Confirm that Reply addresses the test customer. Without form detection, the review screen offers an email draft that the customer must send manually.
4. Optionally set VITE_CALENDLY_URL to Jenny’s public https://calendly.com/username/event link and rebuild. The link appears only after a successful submission. Set Jenny’s available call times in Calendly.
5. Review the images with Jenny. They are AI-generated examples. The site does not rely on Manus storage.

## After a request

Check the date, time, service duration, venue, guests, package, and add-ons. Reply with availability and a written quote. Once the client agrees, Jenny can use [Stripe Invoicing](https://docs.stripe.com/invoicing/dashboard) to create a customer invoice with the agreed event date, items, amount, and due date. Select **Email invoice with link**, review, and send. Verify payment in Stripe. Test this in a sandbox before live use. Keep payment details and private keys out of this project.

To switch mailboxes, configure the domain’s email service first. Test incoming and outgoing mail. Then set VITE_CONTACT_EMAIL in the Netlify build environment, update the notification destination for event-quote in Netlify Forms, confirm the new recipient and rebuild. The site defaults to Jenny’s Gmail address until the public contact email is configured. Both VITE_ variables are public. Never put a private key in either one.

## Event pricing and Stripe drafts

Rates live in shared/pricing.ts. Review rates and package copy with Jenny before enabling the approved flag in Builder.tsx. Bump quoteVersion when changing prices. Test with `pnpm exec tsx --test shared/pricing.test.ts`. Sample pricing is visible at /#contact. The existing Calendly link schedules a 30-minute call only.

Recheck the actual date, venue, service capacity and price with Jenny. Never treat submitted totals as authoritative. For a booking matching the current calculator exactly, prepare a private JSON file outside this repository, one per quote. Use the Stripe customer ID verified against the request. Example test data follows.

```json
{"reference":"JM-12345678-ABC","pricing":"2026-12-v1","date":"2027-05-20","customer":"cus_REPLACE","guests":50,"hours":2,"tier":"Basic","extras":["oat"],"confirmed":true,"dueDays":7}
```

Keep STRIPE_SECRET_KEY in the operator’s private environment. Use a sandbox first. Run `pnpm exec tsx scripts/invoice.ts deposit /private/path/booking.json`. Review the draft in Stripe and send with a hosted payment link only after confirming all terms. For live drafts the tool additionally requires STRIPE_MODE=live. No browser keys, automatic charges or automatic email sends.

After service, verify the deposit was paid and has no refunds or disputes. Add "completed": true and "depositInvoice": "in_..." to the same file. Run the same command with **balance** in place of **deposit**. Verify and send the remaining draft in Stripe. Keep the adjacent status files to prevent duplicate runs and check Stripe before any retry. Handle any changed totals, tax, travel charges, cancellations or refunds manually. Do not run both a manual invoice and a script invoice for the same stage.

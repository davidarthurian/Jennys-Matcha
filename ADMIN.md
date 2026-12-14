# Event studio

Open https://www.jennysmatcha.com/admin. Use Google with an approved Gmail address or request a one-time code for an approved inbox. Email codes last ten minutes and allow five attempts. Sessions last up to four hours in one browser tab. Sign out when done. The server rechecks membership on every request. Never share a sign-in code or session token.

## Booking flow

1. New requests arrive by email and appear when you refresh the dashboard. Only requests submitted to the new version are recorded. Search by name, venue, email or reference. A dot on the calendar includes unapproved requests.
2. Confirm the date, Pacific start time, package, guest count, add-ons, travel and taxes with the client. Enter your agreed final total last. Changes to package, guests, duration and extras recalculate prices. Internal notes stay private. Saving as a request removes approval.
3. Approve the quote to hold its time. Overlapping approvals are blocked. Allow travel and setup time separately. Approval does not send an invoice.
4. Review the recipient and total. Send a 25% deposit invoice once. Test mode uses simulated invoices. Use Refresh Stripe payment status on the booking after payment. Only a verified paid deposit changes it to Booked. Confirm the reservation with the customer.
5. Check Stripe for any refunds or disputes before completing service. Click Mark service complete at the actual finish time, then send the balance invoice immediately. Its deadline is 24 hours from the completion click. For a missed deadline or changed amount, review it manually in Stripe.
6. Refresh payment status to update totals. Totals reflect gross payments, exclude sandbox bookings and do not reconcile refunds. No automatic card charges. For an unpaid invoice, void it in Stripe and sync before cancelling. Resolve paid cancellations and refunds directly in Stripe and contact the client.

## Operator configuration

The public Render site needs the /admin and /about rewrites to /index.html and VITE_QUOTE_ENDPOINT pointing to Jenny's versioned Apps Script /exec URL. This endpoint is public. Private keys belong only in Apps Script project settings under Script Properties. The Google client ID is public. Its authorized JavaScript origin is https://www.jennysmatcha.com. A GOOGLE_CLIENT_ID script property overrides the compiled public ID.

With ADMIN_EMAILS set in a private shell to the three comma-separated addresses, run:

```sh
node scripts/build-admin.mjs
node --test scripts/admin.test.mjs
pnpm exec tsx --test shared/*.test.ts
pnpm check
pnpm build
```

Only upload dist/PrivateAdmin.gs to Jenny's private Apps Script. Never publish it in dist/public. Keep test data and customer details out of Git. Save a new version in Manage deployments, retaining the existing deployment URL and executing as Jenny. This replaces the original mail-only handler. Review authorizations and verify both an inquiry and staff login. The script needs mail sending and external HTTPS access. Only the web app handler is exposed. Use separate projects for unrelated scripts.

For Stripe, start with a restricted sandbox key in STRIPE_SECRET_KEY. Allow customer creation, creating and reading invoices and writing invoice items. Review API logs and test the complete sequence using a test customer. Test mode does not deliver a real invoice email. Live billing requires a restricted live key plus STRIPE_LIVE set to yes. Never put a Stripe secret in Git, chat or a VITE variable. Keep sandbox and live invoice references separate. Check the Stripe Dashboard before resuming a failed stage. A payment sync always checks the invoice customer, stage, reference and amount.

The initial booking store uses private Script Properties and caps intake at 240 records or earlier if the Google storage limit is reached. Plan a migration before reaching capacity. Only project editors should be trusted with client data and Stripe access. Preserve private backups when archiving. Keep the public email fallback available for outages and Google quotas.

// Operator-only tool. Never imported into the website. Creates drafts only.
import { readFileSync, writeFileSync } from "node:fs";
import {
  calculate,
  quoteVersion,
  money,
  type Selection,
} from "../shared/pricing";

const [stage, file] = process.argv.slice(2);
if (!["deposit", "balance"].includes(stage) || !file)
  throw Error("Use deposit or balance and a private booking JSON path");
const booking = JSON.parse(readFileSync(file, "utf8")) as Selection & {
  reference: string;
  date: string;
  customer: string;
  depositInvoice?: string;
  confirmed: boolean;
  completed?: boolean;
  dueDays: number;
  pricing: string;
};
const key = process.env.STRIPE_SECRET_KEY || "";
const mode = key.includes("_test_") ? "test" : "live";
if (
  !/^(sk|rk)_(test|live)_/.test(key) ||
  (mode === "live" && process.env.STRIPE_MODE !== "live")
)
  throw Error(
    "Provide a server-side Stripe test key. Live mode requires explicit opt-in."
  );
const q = calculate(booking);
const { reference, date, customer, dueDays } = booking;
if (
  !/^JM-[A-F0-9]{8}-[A-F0-9]{3}$/.test(reference) ||
  !/^cus_\w+$/.test(customer) ||
  !/^\d{4}-\d\d-\d\d$/.test(date) ||
  Number.isNaN(Date.parse(date)) ||
  booking.pricing !== quoteVersion ||
  !Number.isInteger(dueDays) ||
  dueDays < 1 ||
  booking.confirmed !== true
)
  throw Error(
    "Check the approved booking, reference, customer, price version and terms"
  );
const stateFile = file + "." + mode + "." + stage;
async function stripe(path: string, fields?: Record<string, string>) {
  const response = await fetch("https://api.stripe.com/v1/" + path, {
    method: fields ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + key,
      ...(fields
        ? { "Idempotency-Key": reference + "-" + stage + "-" + path }
        : {}),
    },
    body: fields ? new URLSearchParams(fields) : undefined,
  });
  const data = await response.json();
  if (!response.ok)
    throw Error(
      "Stripe rejected " +
        path +
        " (" +
        response.status +
        "). Check Stripe logs before retrying."
    );
  return data;
}
async function main() {
  const final = stage === "balance";
  if (final) {
    if (!booking.completed || !/^in_\w+$/.test(booking.depositInvoice || ""))
      throw Error(
        "Confirm service completion and enter the paid deposit invoice ID."
      );
    const paid = await stripe("invoices/" + booking.depositInvoice);
    if (
      paid.status !== "paid" ||
      paid.currency !== "usd" ||
      paid.amount_paid !== q.deposit ||
      paid.customer !== customer ||
      paid.metadata?.reference !== reference ||
      paid.metadata.stage !== "deposit" ||
      paid.metadata.total !== String(q.total) ||
      paid.metadata.date !== date
    )
      throw Error("Deposit is unpaid or does not match this booking.");
  }
  const amount = final ? q.balance : q.deposit;
  // Block accidental re-runs after Stripe’s idempotency window has expired.
  writeFileSync(stateFile, "Started. Check Stripe before retrying.", {
    flag: "wx",
    mode: 0o600,
  });
  const draft = await stripe("invoices", {
    customer,
    collection_method: "send_invoice",
    days_until_due: String(dueDays),
    auto_advance: "false",
    pending_invoice_items_behavior: "exclude",
    "metadata[reference]": reference,
    "metadata[stage]": stage,
    "metadata[total]": String(q.total),
    "metadata[date]": date,
    description:
      reference +
      " · " +
      date +
      " · " +
      booking.tier +
      " · " +
      booking.guests +
      " guests · " +
      booking.hours +
      " hr. Event total " +
      money(q.total) +
      (final
        ? ". Deposit credited " + money(q.deposit)
        : ". Nonrefundable deposit credited toward the event total."),
  });
  writeFileSync(stateFile, draft.id);
  await stripe("invoiceitems", {
    invoice: draft.id,
    customer,
    amount: String(amount),
    currency: "usd",
    description: final
      ? "Matcha bar • remaining balance"
      : "Matcha bar • nonrefundable reservation deposit",
  });
  const invoice = await stripe("invoices/" + draft.id);
  if (invoice.status !== "draft" || invoice.amount_due !== amount)
    throw Error("Review draft totals in Stripe before sending.");
  console.log(
    "Review draft",
    draft.id,
    money(amount),
    "in Stripe. No invoice sent."
  );
}
main().catch(e => {
  console.error(e.message);
  process.exitCode = 1;
});

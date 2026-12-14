import { amounts, DAY } from "../shared/booking";
import { money } from "../shared/pricing";

export function stripeMode(props) {
  const key = props.getProperty("STRIPE_SECRET_KEY") || "";
  return /^rk_test_/.test(key)
    ? "test"
    : /^rk_live_/.test(key) && props.getProperty("STRIPE_LIVE") === "yes"
      ? "live"
      : "off";
}
export function stripeClient(props, ref) {
  return (path, fields, operation) => {
    const r = UrlFetchApp.fetch("https://api.stripe.com/v1/" + path, {
      method: fields ? "post" : "get",
      muteHttpExceptions: true,
      followRedirects: false,
      headers: {
        Authorization: "Bearer " + props.getProperty("STRIPE_SECRET_KEY"),
        "Stripe-Version": "2025-06-30.basil",
        ...(fields ? { "Idempotency-Key": ref + "-" + operation } : {}),
      },
      ...(fields ? { payload: fields } : {}),
    });
    if (r.getResponseCode() !== 200) throw Error("Stripe");
    return JSON.parse(r.getContentText());
  };
}
function check(b, stage, x, mode) {
  const due = amounts(b)[stage];
  if (
    x.id !== b[stage].id ||
    x.customer !== b.customer ||
    x.currency !== "usd" ||
    x.livemode !== (mode === "live") ||
    x.metadata?.reference !== b.reference ||
    x.metadata?.stage !== stage ||
    x.amount_due !== due ||
    x.total !== due ||
    x.metadata.total !== String(b.total) ||
    x.customer_email !== b.email ||
    (x.status === "paid" && x.amount_paid !== due) ||
    !["open", "paid", "draft", "void"].includes(x.status)
  )
    throw Error("Mismatch");
  b[stage] = {
    id: x.id,
    status: x.status,
    paid: x.amount_paid,
    due: x.due_date,
    url: x.hosted_invoice_url || "",
  };
}
export function bill(b, action, mode, call, save, now) {
  if (
    mode === "off" ||
    (b.mode && b.mode !== mode) ||
    b.cancelled ||
    !b.approved
  )
    throw Error("Blocked");
  const refresh = stage =>
    check(b, stage, call("invoices/" + b[stage].id), mode);
  if (action === "sync") {
    for (const stage of ["deposit", "balance"])
      if (b[stage]?.id) {
        refresh(stage);
        if (b.sending === stage && ["open", "paid"].includes(b[stage].status))
          delete b.sending;
      }
    save();
    return;
  }
  if (!["deposit", "balance"].includes(action)) throw Error("Blocked");
  const final = action === "balance";
  if (
    (b.sending && b.sending !== action) ||
    (!b.sending && b[action]) ||
    (!final && b.completed)
  )
    throw Error("Blocked");
  if (final) {
    if (!b.completed || !b.deposit) throw Error("Blocked");
    refresh("deposit");
    if (b.deposit.status !== "paid") throw Error("Unpaid");
  }
  if (b.sending && now - b.started >= 23 * 3600) throw Error("Review");
  const due = final
    ? b.completed + DAY
    : (b.started && b.sending ? b.started : now) + DAY;
  if (due <= now) throw Error("Overdue");
  const amount = amounts(b)[action];
  b.mode = mode;
  if (!b.sending) {
    b.sending = action;
    b.started = now;
    save();
  }
  const post = (path, fields, op) => call(path, fields, action + "-" + op);
  if (!b.customer) {
    b.customer = post(
      "customers",
      { email: b.email, name: b.name, "metadata[reference]": b.reference },
      "customer"
    ).id;
    save();
  }
  if (!b[action]) {
    const inv = post(
      "invoices",
      {
        customer: b.customer,
        collection_method: "send_invoice",
        auto_advance: "false",
        pending_invoice_items_behavior: "exclude",
        due_date: String(due),
        "metadata[reference]": b.reference,
        "metadata[stage]": action,
        "metadata[total]": String(b.total),
        description: [
          b.reference,
          b.date,
          b.tier,
          b.guests + " guests",
          b.hours + " hr",
          "Event total " + money(b.total),
          final
            ? "Deposit credited " +
              money(amounts(b).deposit) +
              ". Balance due within 24 hours of completion."
            : "Nonrefundable 25% deposit credited toward your event.",
        ].join(" · "),
      },
      "invoice"
    );
    b[action] = { id: inv.id, status: "draft", paid: 0, due };
    save();
  }
  const path = "invoices/" + b[action].id;
  let x = call(path);
  if (x.status === "draft" && x.amount_due === 0) {
    post(
      "invoiceitems",
      {
        invoice: b[action].id,
        customer: b.customer,
        currency: "usd",
        amount: String(amount),
        description: final
          ? "Matcha bar · remaining balance"
          : "Matcha bar · reservation deposit",
      },
      "line"
    );
    x = call(path);
  }
  check(b, action, x, mode);
  if (x.status === "draft") {
    check(b, action, post(path + "/send", {}, "send"), mode);
  }
  if (!["paid", "open"].includes(b[action].status)) throw Error("Review");
  delete b.sending;
  save();
}

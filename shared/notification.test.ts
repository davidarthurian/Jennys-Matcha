import { test } from "node:test";
import assert from "node:assert/strict";
import { notification } from "../scripts/notification";
const p = {
  event: "Wedding",
  date: "2027-05-10",
  name: "<b>Example</b>",
  email: "sample@example.com",
  venue: "Los Angeles",
  reference: "JM-01234567-ABC",
  package: "Plus",
  guests: "50",
  hours: "2",
  extraIds: "oat",
  total: "$0",
  message: "<script>alert(1)</script>",
};
test("notification recalculates sample costs and escapes user input", () => {
  const m = notification(p);
  assert.equal(m.replyTo, p.email);
  assert.ok(m.subject.includes("$725"));
  for (const amount of ["$725", "$181.25", "$543.75"])
    assert.ok(m.htmlBody.includes(amount));
  assert.ok(
    !m.htmlBody.includes("<script>") && !m.htmlBody.includes("<b>Example")
  );
});
test("reject invalid recipients, bots and invalid selections", () => {
  for (const bad of [
    { email: "a@b.com,c@d.com" },
    { "bot-field": "spam" },
    { guests: "501" },
    { extraIds: "free" },
  ])
    assert.throws(() => notification({ ...p, ...bad }));
});

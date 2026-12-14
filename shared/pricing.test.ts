import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, initialQuote, tiers, upgrades } from "./pricing";
test("uses cents for the full price and credits the deposit exactly once", () => {
  for (const guests of [10, 51, 500])
    for (const hours of [1, 6])
      for (const tier of tiers) {
        const x = calculate({
          guests,
          hours,
          tier: tier.name,
          extras: upgrades.map(u => u.id),
        });
        assert.equal(x.deposit + x.balance, x.total);
        assert.ok(
          x.deposit > 0 && x.balance > 0 && Number.isInteger(x.balance)
        );
      }
});
test("rejects invalid selections", () => {
  for (const input of [
    { guests: 9 },
    { guests: 501 },
    { hours: 0 },
    { hours: 7 },
    { hours: 1.2 },
    { tier: "invalid" },
    { extras: ["unknown"] },
    { extras: ["oat", "oat"] },
  ])
    assert.throws(() => calculate({ ...initialQuote, ...input }));
});

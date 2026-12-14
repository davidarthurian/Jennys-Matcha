import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID, createHash, generateKeyPairSync, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const src = readFileSync("dist/PrivateAdmin.gs", "utf8");
function setup() {
  const store = new Map(),
    cache = new Map(),
    sent = [],
    invoices = {};
  const c = {
    self: {},
    Utilities: {
      getUuid: randomUUID,
      DigestAlgorithm: { SHA_256: 1 },
      computeDigest: (_, v) => createHash("sha256").update(v).digest(),
      base64EncodeWebSafe: b => b.toString("base64url"),
      newBlob: v => ({ getBytes: () => Buffer.from(v) }),
      formatDate: () => "2027-06-01",
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: k => store.get(k),
        setProperty: (k, v) => store.set(k, v),
        getKeys: () => Array.from(store.keys()),
        deleteProperty: k => store.delete(k),
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: k => cache.get(k),
        put: (k, v) => cache.set(k, v),
        remove: k => cache.delete(k),
      }),
    },
    MailApp: {
      sendEmail: m => sent.push(m),
      getRemainingDailyQuota: () => 100,
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => true,
        hasLock: () => true,
        releaseLock() {},
      }),
    },
    ContentService: {
      createTextOutput: s => ({ setMimeType: () => JSON.parse(s) }),
      MimeType: {},
    },
    UrlFetchApp: {
      fetch: (url, o) => {
        if (url.includes("googleapis"))
          return { getContentText: () => JSON.stringify({ keys: c.keys }) };
        const p = o.payload,
          path = url.split("/v1/")[1];
        let result;
        if (path === "customers") result = { id: "cus_1" };
        else if (path === "invoices") {
          const id = "in_" + p["metadata[stage]"];
          result = invoices[id] = {
            id,
            customer: p.customer,
            customer_email: request.email,
            amount_paid: 0,
            total: 0,
            amount_due: 0,
            currency: "usd",
            livemode: false,
            status: "draft",
            due_date: Number(p.due_date),
            metadata: {
              reference: p["metadata[reference]"],
              stage: p["metadata[stage]"],
              total: p["metadata[total]"],
            },
          };
        } else if (path === "invoiceitems") {
          result = invoices[p.invoice];
          result.amount_due = result.total = Number(p.amount);
        } else {
          result = invoices[path.split("/")[1]];
          if (path.endsWith("/send")) result.status = "open";
        }
        return {
          getResponseCode: () => 200,
          getContentText: () => JSON.stringify(result),
        };
      },
    },
  };
  vm.runInNewContext(src, c);
  const run = (action, data = {}) =>
    c.doPost({
      parameter: action ? { action, ...data } : data,
      contentLength: 1000,
    });
  return { run, store, cache, sent, invoices, c };
}
const request = {
  name: "Test",
  email: "client@example.com",
  reference: "JM-AB123456-ABC",
  date: "2027-05-01",
  time: "10:00",
  venue: "LA",
  guests: "50",
  hours: "2",
  package: "Plus",
  extraIds: "oat",
  event: "Other",
};
function login(s) {
  const email = process.env.ADMIN_EMAILS.split(",")[0];
  s.run("request", { email });
  const code = s.sent.at(-1).body.match(/\d{8}/)[0];
  const token = s.run("verify", { email, code }).token;
  assert.ok(token);
  assert.equal(s.run("verify", { email, code }).error, "Login");
  return token;
}
test("private list, code expiry, lockout and logout", () => {
  const s = setup();
  assert.equal(s.run("list").error, "Login");
  s.run("request", { email: request.email });
  assert.equal(s.sent.length, 0);
  const token = login(s);
  s.run("logout", { token });
  assert.equal(s.run("list", { token }).error, "Login");
  const email = process.env.ADMIN_EMAILS.split(",")[1];
  s.run("request", { email });
  const code = s.sent.at(-1).body.match(/\d{8}/)[0];
  for (let i = 0; i < 5; i++) s.run("verify", { email, code: "x" });
  assert.equal(s.run("verify", { email, code }).error, "Login");
});
test("verify signed Google credential, audience, email, nonce and replay protection", () => {
  const s = setup(),
    key = generateKeyPairSync("rsa", { modulusLength: 2048 });
  s.c.keys = [
    { ...key.publicKey.export({ format: "jwk" }), kid: "1", alg: "RS256" },
  ];
  s.store.set("GOOGLE_CLIENT_ID", "demo");
  const b = x => Buffer.from(JSON.stringify(x)).toString("base64url");
  const email = process.env.ADMIN_EMAILS.split(",").find(x =>
    x.endsWith("@gmail.com")
  );
  for (const aud of ["wrong", "demo"]) {
    const { nonce } = s.run("config"),
      iat = Math.floor(Date.now() / 1000);
    const text =
      b({ kid: "1", alg: "RS256" }) +
      "." +
      b({
        iat,
        exp: iat + 600,
        aud,
        iss: "accounts.google.com",
        nonce,
        sub: "123",
        email,
        email_verified: true,
      });
    const credential =
      text +
      "." +
      sign("sha256", Buffer.from(text), key.privateKey).toString("base64url");
    const result = s.run("google", { nonce, credential });
    assert.equal(!!result.token, aud === "demo", JSON.stringify(result));
    assert.equal(s.run("google", { nonce, credential }).error, "Login");
  }
});
test("submission, edits, overlap, paid deposit, completion, exact 24-hour deadline and duplicate prevention", () => {
  const s = setup(),
    token = login(s);
  const result = s.run(null, request);
  assert.equal(result.reference, request.reference, JSON.stringify(result));
  s.run(null, request);
  assert.equal(s.sent.length, 2);
  const list = () => s.run("list", { token }).bookings;
  let b = list()[0];
  assert.equal(b.total, 72500);
  const act = (action, row = b) =>
    s.run(action, {
      token,
      reference: row.reference,
      version: row.version,
      patch: JSON.stringify(row),
    });
  assert.equal(act("deposit").error, "Blocked");
  b.total = 72501;
  const approved = act("approve");
  assert.ok(approved.booking?.approved);
  assert.equal(act("edit").error, "Conflict");
  b = approved.booking;
  s.run(null, { ...request, reference: "JM-AB123456-ABD" });
  assert.equal(act("approve", list()[1]).error, "Conflict");
  assert.ok(act("cancel", list()[1]).booking.cancelled);
  assert.equal(act("deposit").error, "Blocked");
  s.store.set("STRIPE_SECRET_KEY", "rk_test_fake");
  b = act("deposit").booking;
  assert.equal(s.invoices.in_deposit.total, 18125);
  assert.equal(act("deposit").error, "Blocked");
  assert.equal(act("complete").error, "Blocked");
  Object.assign(s.invoices.in_deposit, { status: "paid", amount_paid: 18125 });
  b = act("sync").booking;
  b = act("complete").booking;
  b = act("balance").booking;
  assert.equal(b.balance.due, b.completed + 86400);
  assert.equal(s.invoices.in_balance.total, 54376);
  assert.equal(act("balance").error, "Blocked");
});

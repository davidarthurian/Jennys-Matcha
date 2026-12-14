import { notification } from "./notification";
import { createBooking, validate, status } from "../shared/booking";
import { bill, stripeMode, stripeClient } from "./billing";
import { identity } from "./google";

const id = () => Utilities.getUuid().replace(/-/g, "");
const hash = text =>
  Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text)
  );
const parse = x => (x ? JSON.parse(x) : null);
const permitted = [
  "Input",
  "Blocked",
  "Conflict",
  "Stripe",
  "Mismatch",
  "Unpaid",
  "Review",
  "Overdue",
  "Login",
  "Wait",
  "Storage",
];
export function handle(e, recipients) {
  const props = PropertiesService.getScriptProperties(),
    cache = CacheService.getScriptCache(),
    lock = LockService.getScriptLock();
  const now = Math.floor(Date.now() / 1000);
  const allowed = email =>
    typeof email === "string" && recipients.includes(email);
  const mode = stripeMode(props);
  const clientId =
    props.getProperty("GOOGLE_CLIENT_ID") ||
    "306455144414-rmsm2a3nv3hdkqb876tj90gtdml8ll05.apps.googleusercontent.com";
  const fail = msg => {
    throw Error(msg);
  };
  const session = email => {
    if (!allowed(email)) fail("Login");
    const token = id() + id();
    cache.put("s:" + hash(token), email, 14400);
    return { token, email };
  };
  const rows = () =>
    props
      .getKeys()
      .filter(k => k.startsWith("b:"))
      .map(k => parse(props.getProperty(k)));
  try {
    if (e.contentLength > 16000 || !recipients.length) fail("Input");
    const p = e.parameter;
    if (!lock.tryLock(8000)) fail("Wait");
    if (!p.action) {
      const mail = notification(p),
        b = createBooking(p, now);
      const k = "b:" + b.reference;
      const previous = parse(props.getProperty(k));
      if (previous) {
        if (previous.email !== b.email) fail("Conflict");
        return { reference: b.reference };
      }
      const hour = "hour:" + Math.floor(now / 3600),
        n = Number(cache.get(hour) || 0);
      if (n >= 12 || MailApp.getRemainingDailyQuota() < recipients.length)
        fail("Wait");
      const json = JSON.stringify(b);
      if (
        Utilities.newBlob(json).getBytes().length > 6000 ||
        props.getKeys().filter(k => k.startsWith("b:")).length >= 240
      )
        fail("Storage");
      props.setProperty(k, json);
      try {
        MailApp.sendEmail({ ...mail, to: recipients.join(",") });
      } catch (err) {
        props.deleteProperty(k);
        throw err;
      }
      cache.put(hour, String(n + 1), 3600);
      return { reference: b.reference };
    }
    const email = (p.email || "").trim().toLowerCase();
    const otpKey = "otp:" + hash(email);
    if (p.action === "config") {
      if (!clientId) return { clientId: null };
      const nonce = id();
      cache.put("n:" + nonce, "1", 600);
      return { clientId, nonce };
    }
    if (p.action === "google") {
      if (!clientId || !p.nonce || !cache.get("n:" + p.nonce)) fail("Login");
      cache.remove("n:" + p.nonce);
      let keys = parse(cache.get("google-public-keys"));
      if (!keys) {
        const res = UrlFetchApp.fetch(
          "https://www.googleapis.com/oauth2/v3/certs"
        );
        keys = JSON.parse(res.getContentText()).keys;
        cache.put("google-public-keys", JSON.stringify(keys), 900);
      }
      try {
        return session(identity(p.credential, clientId, p.nonce, keys, now));
      } catch {
        fail("Login");
      }
    }
    if (p.action === "request") {
      if (!allowed(email)) return { ok: true };
      const bucket = otpKey + ":" + Math.floor(now / 3600),
        count = Number(cache.get(bucket) || 0);
      if (count >= 5 || cache.get("cool:" + otpKey)) return { ok: true };
      const code = (parseInt(id().slice(0, 12), 16) % 100000000)
        .toString()
        .padStart(8, "0");
      cache.put(
        otpKey,
        JSON.stringify({ digest: hash(code), expires: now + 600, left: 5 }),
        600
      );
      cache.put("cool:" + otpKey, "1", 60);
      cache.put(bucket, String(count + 1), 3600);
      MailApp.sendEmail({
        to: email,
        name: "Jenny’s Matcha",
        subject: "Your Jenny’s Matcha sign-in code",
        body:
          "Your private sign-in code is " +
          code +
          ". It expires in 10 minutes. Enter it only at https://www.jennysmatcha.com/admin. Ignore this email if you did not request it.",
      });
      return { ok: true };
    }
    if (p.action === "verify") {
      const otp = parse(cache.get(otpKey));
      if (!otp || otp.expires <= now || !allowed(email)) fail("Login");
      cache.remove(otpKey);
      if (hash(p.code || "") !== otp.digest) {
        if (--otp.left > 0)
          cache.put(otpKey, JSON.stringify(otp), otp.expires - now);
        fail("Login");
      }
      return session(email);
    }
    const sessionKey = "s:" + hash(p.token || "");
    const actor = cache.get(sessionKey);
    if (!allowed(actor)) fail("Login");
    if (p.action === "logout") {
      cache.remove(sessionKey);
      return { ok: true };
    }
    if (p.action === "list") return { bookings: rows(), mode, email: actor };
    if (!/^JM-[0-9A-F]{8}-[0-9A-F]{3}$/.test(p.reference)) fail("Input");
    const key = "b:" + p.reference,
      b = parse(props.getProperty(key));
    if (!b || b.version !== Number(p.version) || b.cancelled) fail("Conflict");
    const save = () => {
      b.version++;
      b.lastBy = actor;
      props.setProperty(key, JSON.stringify(b));
    };
    switch (p.action) {
      case "approve":
      case "edit": {
        if (b.deposit || b.sending || b.completed) fail("Blocked");
        const patch = JSON.parse(p.patch);
        for (const k of [
          "date",
          "time",
          "venue",
          "guests",
          "hours",
          "tier",
          "extras",
          "notes",
          "total",
        ])
          b[k] = patch[k];
        validate(b);
        if (p.action === "approve") {
          if (!b.time) fail("Input");
          if (
            rows().some(
              x =>
                x.reference !== b.reference &&
                x.approved &&
                !x.cancelled &&
                Math.abs(
                  Date.parse(x.date + "T" + x.time + "Z") -
                    Date.parse(b.date + "T" + b.time + "Z")
                ) <
                  3600000 *
                    (x.date + x.time < b.date + b.time ? x.hours : b.hours)
            )
          )
            fail("Conflict");
          b.approved = now;
        } else delete b.approved;
        save();
        break;
      }
      case "cancel":
        if (
          b.sending ||
          b.completed ||
          b.balance ||
          (b.deposit && b.deposit.status !== "void")
        )
          fail("Blocked");
        b.cancelled = now;
        save();
        break;
      case "complete":
        if (
          status(b) !== "Booked" ||
          b.date >
            Utilities.formatDate(
              new Date(),
              "America/Los_Angeles",
              "yyyy-MM-dd"
            )
        )
          fail("Blocked");
        bill(b, "sync", mode, stripeClient(props, b.reference), save, now);
        if (status(b) !== "Booked") fail("Unpaid");
        b.completed = now;
        save();
        break;
      case "sync":
      case "deposit":
      case "balance":
        bill(b, p.action, mode, stripeClient(props, b.reference), save, now);
        break;
      default:
        fail("Blocked");
    }
    return { booking: b };
  } catch (err) {
    return { error: permitted.includes(err.message) ? err.message : "Failed" };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

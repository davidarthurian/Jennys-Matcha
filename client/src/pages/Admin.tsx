import { useEffect, useState, useRef, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LogOut,
  RefreshCw,
  Search,
  Leaf,
  X,
} from "lucide-react";
import { tiers, upgrades, money, calculate } from "@shared/pricing";
import { amounts, DAY, status, type Booking } from "@shared/booking";
import "./admin.css";

const endpoint = import.meta.env.VITE_QUOTE_ENDPOINT;
const sessionKey = "jm-staff";
const errors: Record<string, string> = {
  Login: "Sign-in expired or invalid. Try signing in again.",
  Wait: "Please wait a minute before trying again.",
  Conflict:
    "Another booking overlaps this time or this request changed. Refresh before editing.",
  Input:
    "Check the event details. Approval requires a date, start time and valid total.",
  Blocked: "That action is unavailable for this booking.",
  Stripe:
    "Stripe couldn’t confirm this action. Check the invoice in Stripe before retrying.",
  Mismatch: "Invoice details do not match. Review them in Stripe.",
  Unpaid: "The deposit hasn’t cleared.",
  Review: "Check the invoice directly in Stripe before proceeding.",
  Overdue: "The 24-hour due time has passed. Review this balance in Stripe.",
  Failed: "Couldn’t confirm this action. Refresh to check the latest status.",
};
type Result = {
  bookings: Booking[];
  booking: Booking;
  mode: string;
  email: string;
  token: string;
  nonce: string;
  clientId: string;
  error?: string;
};
async function api(
  action: string,
  params: Record<string, string> = {}
): Promise<Result> {
  if (!endpoint) throw Error("This deployment has no booking service.");
  const result = await fetch(endpoint, {
    method: "POST",
    body: new URLSearchParams({
      ...params,
      action,
      token: sessionStorage.getItem(sessionKey) || "",
    }),
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(45000),
  });
  if (!result.ok) throw Error(errors.Failed);
  const data = await result.json();
  if (data.error) {
    if (data.error === "Login") sessionStorage.removeItem(sessionKey);
    throw Error(errors[data.error] || errors.Failed);
  }
  return data;
}
const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Los_Angeles" }).format(
    new Date()
  );
const dateText = (s: string) =>
  new Date(s + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
const deadline = (x: number) =>
  new Date(1000 * x).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Los_Angeles",
    timeZoneName: "short",
  });
function Login({ start }: { start: () => void }) {
  const [email, setEmail] = useState(""),
    [code, setCode] = useState(""),
    [sent, setSent] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [google, setGoogle] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  async function enter(action: string, fields: Record<string, string>) {
    setBusy(true);
    setError("");
    try {
      const result = await api(action, fields);
      if (action === "request") {
        setSent(true);
        return;
      }
      if (!result.token) throw Error(errors.Login);
      sessionStorage.setItem(sessionKey, result.token);
      start();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    let active = true;
    api("config")
      .then(({ clientId, nonce }) => {
        if (!active || !clientId) return;
        function init() {
          if (!active || !box.current) return;
          const gis = (window as any).google.accounts.id;
          gis.initialize({
            client_id: clientId,
            nonce,
            auto_select: false,
            callback: ({ credential }: { credential: string }) =>
              enter("google", { credential, nonce }),
          });
          gis.renderButton(box.current, {
            theme: "outline",
            size: "large",
            width: Math.min(340, box.current.clientWidth),
          });
          setGoogle(true);
        }
        if ((window as any).google?.accounts?.id) init();
        else {
          const tag = document.createElement("script");
          tag.src = "https://accounts.google.com/gsi/client";
          tag.async = true;
          tag.onload = init;
          document.head.appendChild(tag);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return (
    <div className="desk-login">
      <div className="desk-photo">
        <a href="/">Jenny’s Matcha</a>
        <span>Los Angeles · California</span>
      </div>
      <div className="desk-welcome">
        <form
          onSubmit={e => {
            e.preventDefault();
            enter(sent ? "verify" : "request", { email, code });
          }}
        >
          <a className="desk-back" href="/">
            <ArrowLeft size={15} />
            Back to website
          </a>
          <Leaf size={30} strokeWidth={1.4} />
          <div className="eyebrow">
            Jenny’s Matcha &nbsp; / &nbsp; Staff only
          </div>
          <h1>{sent ? "Check your inbox" : "Event studio"}</h1>
          <p>
            {sent
              ? "If this address has access, we’ve sent an eight-digit code. It expires in 10 minutes."
              : "Sign in to review event requests, manage dates and track payments."}
          </p>
          <div ref={box} hidden={sent} />
          {google && !sent && <div className="or">or use email</div>}
          {sent ? (
            <label>
              Code for {email}
              <input
                autoFocus
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{8}"
                maxLength={8}
                value={code}
                onChange={e => setCode(e.target.value)}
              />
            </label>
          ) : (
            <label>
              Work email
              <input
                required
                type="email"
                autoComplete="email"
                placeholder="Your approved email address"
                value={email}
                onChange={e => setEmail(e.target.value.trim())}
              />
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="solid" disabled={busy}>
            {busy ? "Please wait…" : sent ? "Sign in" : "Email me a code"}{" "}
            <ArrowRight size={16} />
          </button>
          {sent && (
            <button
              type="button"
              className="plain"
              onClick={() => {
                setSent(false);
                setError("");
                setCode("");
              }}
            >
              Change email or request a new code
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

function Calendar({
  items,
  pick,
  day,
}: {
  items: Booking[];
  pick: (s: string) => void;
  day: string;
}) {
  const [month, setMonth] = useState(
    () => new Date(today().slice(0, 7) + "-01T12:00:00")
  );
  const first = month.getDay(),
    n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const move = (i: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + i, 1));
  return (
    <section className="desk-cal">
      <div className="cal-top">
        <button onClick={() => move(-1)} aria-label="Previous month">
          <ChevronLeft size={17} />
        </button>
        <strong>
          {month.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </strong>
        <button aria-label="Next month" onClick={() => move(1)}>
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="cal-grid">
        {"SMTWTFS".split("").map((v, i) => (
          <small key={i}>{v}</small>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <span key={"blank" + i} />
        ))}
        {Array.from({ length: n }, (_, i) => {
          const date = [
            month.getFullYear(),
            String(month.getMonth() + 1).padStart(2, "0"),
            String(i + 1).padStart(2, "0"),
          ].join("-");
          const count = items.filter(
            b => b.date === date && !b.cancelled
          ).length;
          return (
            <button
              key={date}
              aria-label={dateText(date) + ", " + count + " events"}
              aria-pressed={day === date}
              className={
                (count ? "marked " : "") + (date === today() ? "today" : "")
              }
              onClick={() => pick(day === date ? "" : date)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <small>Dots mark event dates · Pacific time</small>
    </section>
  );
}
type Change = (action: string, b: Booking) => Promise<void>;
function Details({
  b,
  change,
  mode,
  close,
  busy,
}: {
  b: Booking;
  change: Change;
  mode: string;
  close: () => void;
  busy: boolean;
}) {
  const [draft, set] = useState(b);
  const adjust = (patch: Partial<Booking>, price = false) => {
    const x = { ...draft, ...patch };
    if (price)
      try {
        x.total = calculate(x).total;
      } catch {}
    set(x);
  };
  const editable = !b.deposit && !b.cancelled && !b.sending;
  const { deposit, balance } = amounts(draft);
  const dirty = JSON.stringify(b) !== JSON.stringify(draft);
  const [totalText, setTotal] = useState(String(b.total / 100));
  const recalc = (patch: Partial<Booking>) => {
    adjust(patch, true);
    try {
      setTotal(String(calculate({ ...draft, ...patch }).total / 100));
    } catch {}
  };
  const step = status(b);
  function confirmAction(action: string, question: string) {
    if (window.confirm(question)) void change(action, draft);
  }
  const send = (stage: "deposit" | "balance") =>
    confirmAction(
      stage,
      (mode === "test" ? "Create a sandbox" : "Send a live") +
        " " +
        stage +
        " invoice for " +
        money(amounts(b)[stage]) +
        " to " +
        b.email +
        "? " +
        (stage === "balance"
          ? "Due " + deadline(b.completed! + DAY) + "."
          : "This 25% deposit is nonrefundable and due in 24 hours.")
    );
  return (
    <article className="desk-detail">
      <div className="desk-line">
        <span className="eyebrow">{b.reference}</span>
        <button onClick={close} aria-label="Close booking">
          <X size={19} />
        </button>
      </div>
      <h2>{b.name}</h2>
      <p>
        {b.event} · {step}
      </p>
      <a href={"mailto:" + b.email}>{b.email}</a>{" "}
      {b.phone && <span> · {b.phone}</span>}
      <p>{b.followup}</p>
      {b.message && <blockquote>{b.message}</blockquote>}
      <form
        onSubmit={(e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          if (
            (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
            "approve"
          )
            confirmAction(
              "approve",
              "Approve the date and " +
                money(draft.total) +
                " total? This holds the time internally. No invoice will be sent."
            );
          else void change("edit", draft);
        }}
      >
        <fieldset disabled={!editable || busy} className="desk-fields">
          <label>
            Date
            <input
              type="date"
              required
              value={draft.date}
              onChange={e => adjust({ date: e.target.value })}
            />
          </label>
          <label>
            Start · Pacific
            <input
              type="time"
              value={draft.time}
              onChange={e => adjust({ time: e.target.value })}
            />
          </label>
          <label className="wide">
            Venue
            <input
              required
              maxLength={160}
              value={draft.venue}
              onChange={e => adjust({ venue: e.target.value })}
            />
          </label>
          <label>
            Guests
            <input
              type="number"
              min={10}
              max={500}
              required
              value={draft.guests || ""}
              onChange={e => recalc({ guests: +e.target.value })}
            />
          </label>
          <label>
            Hours
            <input
              type="number"
              min={1}
              max={6}
              required
              value={draft.hours || ""}
              onChange={e => recalc({ hours: +e.target.value })}
            />
          </label>
          <label className="wide">
            Package
            <select
              value={draft.tier}
              onChange={e => recalc({ tier: e.target.value })}
            >
              {tiers.map(t => (
                <option key={t.name}>{t.name}</option>
              ))}
            </select>
          </label>
          <div className="wide">
            {upgrades.map(u => (
              <label key={u.id} className="desk-extra">
                <input
                  type="checkbox"
                  checked={draft.extras.includes(u.id)}
                  onChange={e =>
                    recalc({
                      extras: e.target.checked
                        ? [...draft.extras, u.id]
                        : draft.extras.filter(x => x !== u.id),
                    })
                  }
                />
                {u.name}
              </label>
            ))}
          </div>
          <label className="wide">
            Private notes
            <textarea
              rows={2}
              maxLength={600}
              value={draft.notes}
              onChange={e => adjust({ notes: e.target.value })}
            />
          </label>
          <label className="wide">
            Event total in USD · Original estimate {money(b.estimate)}
            <input
              type="number"
              min="2"
              step="0.01"
              max="999999.99"
              required
              value={totalText}
              onChange={e => {
                setTotal(e.target.value);
                adjust({ total: Math.round(+e.target.value * 100) });
              }}
            />
          </label>
        </fieldset>
        {editable && (
          <small>
            Changing guests, hours, package or extras recalculates the total.
            Apply custom adjustments last.
          </small>
        )}
        <div className="breakdown">
          <div>
            25% deposit <b>{money(deposit)}</b>
          </div>
          <div>
            After service <b>{money(balance)}</b>
          </div>
        </div>
        {editable && (
          <div className="desk-actions">
            <button className="outline" value="edit" disabled={!dirty || busy}>
              Save as request
            </button>
            <button
              className="solid"
              value="approve"
              disabled={busy || (!dirty && !!b.approved)}
            >
              {b.approved && !dirty ? "Approved" : "Approve quote"}
            </button>
          </div>
        )}
      </form>
      {!b.cancelled && (
        <div className="desk-ops">
          {b.completed && <p>Balance due {deadline(b.completed + DAY)}</p>}
          {(["deposit", "balance"] as const).map(
            k =>
              b[k] && (
                <p key={k}>
                  {k === "balance" ? "Balance" : "Deposit"} · {b[k]?.status} ·{" "}
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={
                      "https://dashboard.stripe.com/" +
                      (b.mode === "test" ? "test/" : "") +
                      "invoices/" +
                      b[k]?.id
                    }
                  >
                    View in Stripe ↗
                  </a>
                </p>
              )
          )}
          {mode === "off" && (
            <small>Stripe is disconnected. Invoice sending is disabled.</small>
          )}
          {b.deposit && (
            <button
              className="outline"
              disabled={busy || mode === "off"}
              onClick={() => change("sync", b)}
            >
              Refresh Stripe payment status
            </button>
          )}
          {b.sending ? (
            <button
              className="outline"
              disabled={busy || mode === "off"}
              onClick={() => send(b.sending!)}
            >
              Resume {b.sending} invoice
            </button>
          ) : step === "Approved" ? (
            <button
              className="solid"
              disabled={busy || mode === "off" || dirty}
              onClick={() => send("deposit")}
            >
              Send deposit invoice · {money(deposit)}
            </button>
          ) : step === "Booked" ? (
            <button
              className="solid"
              disabled={busy || mode === "off"}
              onClick={() =>
                confirmAction(
                  "complete",
                  "Confirm service is complete now? The 24-hour payment window starts immediately."
                )
              }
            >
              Mark service complete
            </button>
          ) : step === "Completed" ? (
            <button
              className="solid"
              disabled={busy || mode === "off"}
              onClick={() => send("balance")}
            >
              Send final invoice · {money(balance)}
            </button>
          ) : null}
          {!b.sending &&
          !b.completed &&
          (!b.deposit || b.deposit.status === "void") ? (
            <button
              className="plain"
              disabled={busy}
              onClick={() =>
                confirmAction(
                  "cancel",
                  "Cancel this booking internally? No email or refund will be issued."
                )
              }
            >
              Cancel request
            </button>
          ) : (
            b.deposit &&
            b.deposit.status !== "void" && (
              <small>
                For cancellations with an invoice, handle voids or refunds in
                Stripe first. Check refunds separately before final billing.
              </small>
            )
          )}
        </div>
      )}
    </article>
  );
}

export default function Admin() {
  const [signed, setSigned] = useState(
      () => !!sessionStorage.getItem(sessionKey)
    ),
    [items, setItems] = useState<Booking[]>([]),
    [mode, setMode] = useState("off"),
    [user, setUser] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [id, setId] = useState(""),
    [term, setTerm] = useState(""),
    [day, setDay] = useState(""),
    [filter, setFilter] = useState("Active");
  const selected = items.find(x => x.reference === id);
  function exit() {
    sessionStorage.removeItem(sessionKey);
    setSigned(false);
    setItems([]);
    setUser("");
    setId("");
    setError("");
  }
  async function run(action = "list", b?: Booking) {
    setBusy(true);
    setError("");
    try {
      const data = await api(
        action,
        b
          ? {
              reference: b.reference,
              version: String(b.version),
              patch: JSON.stringify(b),
            }
          : {}
      );
      if (action === "list") {
        if (!Array.isArray(data.bookings)) throw Error(errors.Failed);
        setItems(data.bookings);
        setMode(data.mode);
        setUser(data.email);
      } else
        setItems(prev =>
          prev.map(x => (x.reference === b?.reference ? data.booking : x))
        );
    } catch (e) {
      if (!sessionStorage.getItem(sessionKey)) exit();
      else setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    document.title = "Event studio · Jenny’s Matcha";
    if (signed) void run();
  }, [signed]);
  useEffect(() => {
    if (!signed) return;
    const t = setTimeout(exit, 4 * 3600000);
    return () => clearTimeout(t);
  }, [signed]);
  const visible = items
    .filter(
      b =>
        (!day || day === b.date) &&
        (filter === "All" ||
          (filter === "Active"
            ? !b.cancelled && status(b) !== "Paid"
            : filter === status(b))) &&
        [b.name, b.reference, b.venue, b.email, b.event]
          .join(" ")
          .toLowerCase()
          .includes(term.toLowerCase().trim())
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const summary = items.filter(x => !x.cancelled && x.mode !== "test");
  const paid = summary.reduce(
    (v, x) => v + (x.deposit?.paid || 0) + (x.balance?.paid || 0),
    0
  );
  const outstanding = summary.reduce(
    (v, x) =>
      v +
      (x.deposit?.status === "open" ? amounts(x).deposit : 0) +
      (x.balance?.status === "open" ? amounts(x).balance : 0),
    0
  );
  return (
    <main className="desk">
      {!signed ? (
        <Login start={() => setSigned(true)} />
      ) : (
        <>
          <header>
            <a href="/">Jenny’s Matcha</a>
            <span>{user}</span>
            <button
              onClick={() => {
                void api("logout").catch(() => {});
                exit();
              }}
            >
              <LogOut size={16} />
              Sign out
            </button>
          </header>
          <div className="desk-body">
            <div className="desk-line">
              <div>
                <div className="eyebrow">Private workspace · Los Angeles</div>
                <h1>Event studio</h1>
              </div>
              <button className="outline" onClick={() => run()} disabled={busy}>
                <RefreshCw size={15} className={busy ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
            <div className="desk-stats">
              {[
                [
                  "New requests",
                  items.filter(x => status(x) === "Request").length,
                ],
                ["Booked", items.filter(x => status(x) === "Booked").length],
                ["Collected", money(paid)],
                ["Open invoices", money(outstanding)],
              ].map(([label, v]) => (
                <div key={label}>
                  <span>{label}</span>
                  <b>{v}</b>
                </div>
              ))}
            </div>
            <div className="desk-line">
              <small>
                Stripe ·{" "}
                {mode === "off"
                  ? "Not connected"
                  : mode === "test"
                    ? "Sandbox"
                    : "Live"}{" "}
                · Totals exclude tests and reflect last payment checks.
              </small>
              {busy && <small role="status">Updating…</small>}
            </div>
            {items.length >= 180 && (
              <p role="alert">
                The booking store contains {items.length} of 240 requests.
                Arrange an archive before accepting more events.
              </p>
            )}
            {error && <p role="alert">{error}</p>}
            <div className={"desk-content " + (selected ? "inspecting" : "")}>
              <div className="desk-list">
                <div className="desk-tools">
                  <label>
                    <Search size={17} />
                    <input
                      placeholder="Search requests"
                      aria-label="Search requests"
                      value={term}
                      onChange={e => setTerm(e.target.value)}
                    />
                  </label>
                  <select
                    aria-label="Booking status"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                  >
                    {[
                      "Active",
                      "All",
                      "Request",
                      "Approved",
                      "Deposit sent",
                      "Booked",
                      "Completed",
                      "Balance sent",
                      "Paid",
                      "Cancelled",
                      "Check invoice",
                    ].map(x => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>
                {day && (
                  <button className="plain" onClick={() => setDay("")}>
                    {dateText(day)} <X size={14} />
                  </button>
                )}
                {visible.map(b => (
                  <button
                    className="desk-row"
                    key={b.reference}
                    aria-pressed={id === b.reference}
                    onClick={() => {
                      setId(b.reference);
                      setError("");
                    }}
                  >
                    <span className="stamp">
                      {dateText(b.date).split(" ")[0]}
                      <b>{b.date.slice(-2)}</b>
                    </span>
                    <span>
                      <strong>{b.name}</strong>
                      <small>
                        {b.event} · {b.guests} guests · {b.time || "Time open"}
                      </small>
                    </span>
                    <span className="desk-price">
                      {money(b.total)}
                      <small>
                        {b.mode === "test" ? "Test · " : ""}
                        {status(b)}
                      </small>
                    </span>
                  </button>
                ))}
                {!visible.length && (
                  <div className="desk-empty">
                    <CalendarDays size={30} strokeWidth={1.3} />
                    <h2>
                      {busy
                        ? "Loading requests…"
                        : items.length
                          ? "No matching events"
                          : "No event requests yet"}
                    </h2>
                    <p>
                      {items.length
                        ? "Try another date or filter."
                        : "New inquiries from the website will appear here."}
                    </p>
                  </div>
                )}
              </div>
              {selected ? (
                <Details
                  b={selected}
                  key={selected.reference + "-" + selected.version}
                  mode={mode}
                  change={run}
                  close={() => {
                    setId("");
                    setError("");
                  }}
                  busy={busy}
                />
              ) : (
                <Calendar
                  items={items}
                  pick={v => {
                    setDay(v);
                    setFilter("All");
                  }}
                  day={day}
                />
              )}
            </div>
          </div>
        </>
      )}
    </main>
  );
}

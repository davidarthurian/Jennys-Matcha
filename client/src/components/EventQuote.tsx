import { Builder, approved, showRates } from "./Builder";
import { calculate, initialQuote, money, quoteVersion } from "@shared/pricing";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Instagram, Leaf, Mail, MapPin, Phone } from "lucide-react";

// Public contact address. The recipient of server-side notifications is set separately in Netlify.
const publicEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? "";
const inbox = /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(publicEmail)
  ? publicEmail
  : "jenny@jennysmatcha.com";
// Calendly share links can include tracking parameters. Keep just the public event path.
const calendar = (import.meta.env.VITE_CALENDLY_URL ?? "")
  .trim()
  .split(/[?#]/)[0];
const callLink = /^https:\/\/calendly\.com\/[\w-]+\/[\w-]+\/?$/.test(calendar)
  ? calendar
  : "https://calendly.com/janggjenny/30min";
export const packages = [
  "Wedding Matcha Bar",
  "Corporate Events",
  "Intimate Celebrations",
];
export const addOns = [
  "Vanilla Bean Syrup",
  "Rose Water",
  "Lavender Honey",
  "Cardamom Spice",
  "Oat Milk Upgrade",
  "Extra Matcha Shot",
  "Custom Latte Art",
  "Ceremonial Demonstration",
];

export function ContactLinks() {
  const links = [
    { Icon: Mail, text: inbox, href: `mailto:${inbox}` },
    { Icon: Phone, text: "+1 (213) 247-6034", href: "tel:+12132476034" },
    { Icon: MapPin, text: "Los Angeles, CA" },
    {
      Icon: Instagram,
      text: "@jiyoonjangg",
      href: "https://www.instagram.com/jiyoonjangg/",
    },
  ];
  return (
    <>
      {links.map(({ Icon, text, href }) => (
        <div className="flex items-center gap-3 text-sm" key={text}>
          <Icon size={16} aria-hidden="true" />
          {href ? (
            <a href={href} className="underline-offset-4 hover:underline">
              {text}
            </a>
          ) : (
            text
          )}
        </div>
      ))}
    </>
  );
}

const fields = {
  name: "Full name",
  email: "Email",
  phone: "Phone",
  event: "Event type",
  date: "Preferred date",
  time: "Start time (Pacific)",
  duration: "Service length",
  guests: "Estimated guests",
  venue: "City or venue",
  package: "Service package",
  extras: "Add-ons",
  total: "Estimated total",
  deposit: "Nonrefundable deposit",
  balance: "After service",
  reference: "Quote reference",
  followup: "Follow-up",
  message: "Other details",
};

function todayInLA() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Los_Angeles",
  }).format(new Date());
}

type Props = { service: string; choose: (name: string) => void };

export function Contact({ service, choose }: Props) {
  const [selection, setSelection] = useState(initialQuote);
  const estimate = calculate(selection);
  const [review, setReview] = useState<URLSearchParams | null>(null);
  const [status, setStatus] = useState<
    "editing" | "sending" | "error" | "sent"
  >("editing");
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const busy = status === "sending";
  // Netlify adds this field when it registers the static form in index.html.
  const endpoint = import.meta.env.VITE_QUOTE_ENDPOINT?.trim() || "";
  const enabled =
    Boolean(endpoint) ||
    Boolean(
      document.querySelector(
        'form[hidden][name="event-quote"] input[name="form-name"]'
      )
    );
  const details = Object.entries(fields).flatMap(([key, label]) => {
    const value = review?.get(key);
    return value ? [label + " — " + value] : [];
  });
  const draft = `mailto:${inbox}?subject=Matcha%20event%20quote&body=${encodeURIComponent(details.join("\n"))}`;

  useEffect(() => {
    if (review || status === "sent") {
      summary.current?.focus({ preventScroll: true });
      summary.current?.scrollIntoView({ block: "start" });
    }
  }, [review, status]);

  useEffect(() => {
    if (!busy && status !== "sent") {
      setReview(null);
      setStatus("editing");
    }
  }, [service]);

  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const body = new URLSearchParams();
    data.forEach((value, key) => body.set(key, String(value).trim()));
    body.set(
      "extras",
      estimate.options.map(u => u.name).join(", ") || "None selected"
    );
    body.set("package", selection.tier);
    body.set("guests", String(selection.guests));
    body.set(
      "duration",
      selection.hours + (selection.hours === 1 ? " hour" : " hours")
    );
    body.set(
      "reference",
      "JM-" + crypto.randomUUID().slice(0, 12).toUpperCase()
    );
    if (showRates) {
      body.set("total", money(estimate.total));
      body.set("deposit", money(estimate.deposit));
      body.set("balance", money(estimate.balance));
      body.set("pricing", approved ? quoteVersion : "SAMPLE ONLY");
      if (!approved)
        for (const k of ["total", "deposit", "balance"])
          body.set(k, "Sample only · " + body.get(k));
    }
    setReview(body);
  }

  async function send() {
    if (!enabled || !review || busy || review.get("bot-field")) return;
    setStatus("sending");
    try {
      const payload = new URLSearchParams(review);
      if (endpoint) {
        payload.set("extraIds", selection.extras.join(","));
        payload.set("hours", String(selection.hours));
      }
      // Group related fields for the original form service during migration.
      if (!endpoint) {
        const value = (key: string) => review.get(key) || "";
        payload.set(
          "subject",
          [
            value("event"),
            value("date"),
            money(estimate.total) + " sample",
            value("reference"),
          ].join(" · ")
        );
        payload.set(
          "event",
          [
            value("event"),
            value("date"),
            value("time") && value("time") + " PT",
            value("venue"),
          ]
            .filter(Boolean)
            .join(" · ")
        );
        payload.set(
          "service",
          [
            selection.tier,
            selection.guests + " guests",
            value("duration"),
            value("extras"),
          ].join(" · ")
        );
        payload.set(
          "sample-estimate",
          [
            money(estimate.total) + " total",
            money(estimate.deposit) + " deposit",
            money(estimate.balance) + " after service",
          ].join(" · ")
        );
        payload.set(
          "client",
          [value("name"), value("phone"), value("followup")]
            .filter(Boolean)
            .join(" · ")
        );
        for (const key of [
          "date",
          "time",
          "venue",
          "duration",
          "guests",
          "package",
          "extras",
          "total",
          "deposit",
          "balance",
          "pricing",
          "name",
          "phone",
          "followup",
        ])
          payload.delete(key);
      }
      const result = await fetch(endpoint || "/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString(),
        signal: AbortSignal.timeout(30000),
      });
      if (
        !result.ok ||
        (endpoint &&
          (await result.json()).reference !== review.get("reference"))
      )
        throw new Error("Request failed");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="py-20 md:py-28 bg-[var(--ivory)]">
      {!review && (
        <div className="container text-[var(--matcha)]">
          <h2 className="font-display italic text-5xl md:text-6xl mb-10">
            Build your quote
          </h2>
          <p className="mb-8 -mt-5">
            See sample pricing as you plan. Jenny will confirm your final quote
            before you book.
          </p>
          <Builder value={selection} change={setSelection} />
        </div>
      )}
      <div
        id="details"
        className="scroll-mt-28 container grid lg:grid-cols-[2fr_3fr] gap-12 lg:gap-20"
      >
        <div>
          <p className="text-xs tracking-[0.28em] uppercase mb-4 text-[var(--gold-dark)]">
            Get in touch
          </p>
          <h2 className="text-5xl md:text-6xl font-light italic text-[var(--matcha)]">
            Event details
          </h2>
          <div className="rule-gold my-7 w-24" />
          <p className="max-w-md leading-relaxed mb-8">
            Share your plans and Jenny will email you about availability and
            pricing. No call is required. Sending a request doesn’t reserve your
            date or take payment.
          </p>
          <div className="space-y-4">
            <ContactLinks />
          </div>
        </div>
        <div className="min-w-0">
          <form
            ref={form}
            hidden={!!review || status === "sent"}
            className="quote"
            name="event-quote"
            method="POST"
            onSubmit={prepare}
          >
            <input type="hidden" name="form-name" value="event-quote" />
            <input hidden name="bot-field" tabIndex={-1} autoComplete="off" />
            <p className="text-sm mb-6">* Required fields</p>
            <div className="grid sm:grid-cols-2 gap-6">
              <label>
                Full name *
                <input
                  name="name"
                  autoComplete="name"
                  required
                  pattern=".*\S.*"
                  maxLength={100}
                />
              </label>
              <label>
                Email *
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                />
              </label>
              <label>
                Phone
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={32}
                />
              </label>
              <label>
                Event type *
                <select
                  name="event"
                  key={service}
                  defaultValue={
                    ["Wedding", "Corporate event", "Other"][
                      packages.indexOf(service)
                    ] || ""
                  }
                  required
                >
                  <option value="" disabled>
                    Choose an event
                  </option>
                  {[
                    "Wedding",
                    "Corporate event",
                    "Bridal shower",
                    "Birthday",
                    "Other",
                  ].map(t => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Preferred date *
                <input name="date" type="date" min={todayInLA()} required />
              </label>
              <label>
                Start time (Pacific)
                <input name="time" type="time" />
              </label>
              <label>
                City or venue *
                <input
                  name="venue"
                  required
                  pattern=".*\S.*"
                  maxLength={160}
                  placeholder="City is enough"
                />
              </label>
            </div>
            <p className="text-sm my-6">
              Your selection · {selection.tier} · {selection.guests} guests ·{" "}
              {selection.hours} hr · Sample estimate {money(estimate.total)}
            </p>
            <label>
              Other details
              <textarea
                rows={3}
                name="message"
                maxLength={1200}
                placeholder="Drink preferences, alternate dates, or questions"
              />
            </label>
            <label className="block mt-6">
              Preferred follow-up
              <select name="followup">
                <option>Email me a quote</option>
                <option>I’d like to arrange a call</option>
              </select>
            </label>
            <p className="text-sm my-5">
              Jenny will use these details to respond to your request. Please
              leave out payment information.
            </p>
            <button className="quote-action" type="submit">
              Review request
            </button>
          </form>
          {(review || status === "sent") && (
            <div
              ref={summary}
              tabIndex={-1}
              className="scroll-mt-28 bg-[var(--ivory-deep)] p-6 md:p-9 outline-none"
            >
              {status === "sent" ? (
                <div role="status">
                  <Leaf className="mb-5 text-[var(--gold-dark)]" />
                  <h3 className="text-4xl italic mb-5">Request sent</h3>
                  <p>
                    Reference {review?.get("reference")}. Your service date is
                    pending. You can book a 30-minute call to discuss the venue
                    and timing. Jenny will confirm the details before emailing a
                    Stripe deposit invoice. The remaining balance is invoiced
                    within 24 hours of service completion.
                  </p>
                  {callLink && (
                    <a
                      href={callLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="quote-action mt-6"
                    >
                      Book a 30-minute call with Jenny
                    </a>
                  )}
                </div>
              ) : (
                <>
                  <h3 className="text-4xl italic mb-6">Review your request</h3>
                  <dl className="mb-7 text-sm">
                    {Object.entries(fields).map(
                      ([key, label]) =>
                        review?.get(key) && (
                          <div
                            key={key}
                            className="grid sm:grid-cols-[40%_1fr] py-2 border-b gap-1"
                          >
                            <dt className="font-medium">{label}</dt>
                            <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                              {review.get(key)}
                            </dd>
                          </div>
                        )
                    )}
                  </dl>
                  {status === "error" && (
                    <p role="alert" className="mb-5">
                      We couldn’t confirm your request. Try again or{" "}
                      <a className="underline" href={draft}>
                        email your details to Jenny
                      </a>
                      .
                    </p>
                  )}
                  {enabled ? (
                    <button
                      className="quote-action"
                      onClick={send}
                      disabled={busy}
                    >
                      {busy ? "Sending…" : "Send request"}
                    </button>
                  ) : (
                    <>
                      <p className="text-sm mb-4">
                        Online submission is unavailable. Open your email app
                        and press Send there, or copy the details above to{" "}
                        {inbox}.
                      </p>
                      <a className="quote-action" href={draft}>
                        Open email draft
                      </a>
                    </>
                  )}
                  <button
                    type="button"
                    className="underline underline-offset-4 w-full py-4"
                    disabled={busy}
                    onClick={() => {
                      setReview(null);
                      setStatus("editing");
                      requestAnimationFrame(() =>
                        form.current
                          ?.querySelector<HTMLInputElement>(
                            'input[name="name"]'
                          )
                          ?.focus()
                      );
                    }}
                  >
                    Edit details
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

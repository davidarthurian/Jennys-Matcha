import { useEffect, useRef, useState, type FormEvent } from "react";
import { Instagram, Leaf, Mail, MapPin, Phone } from "lucide-react";

// Public contact address. The recipient of server-side notifications is set separately in Netlify.
const publicEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? "";
const inbox = /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(publicEmail)
  ? publicEmail
  : "janggjenny@gmail.com";
// Calendly share links can include tracking parameters. Keep just the public event path.
const calendar = (import.meta.env.VITE_CALENDLY_URL ?? "")
  .trim()
  .split(/[?#]/)[0];
const callLink = /^https:\/\/calendly\.com\/[\w-]+\/[\w-]+\/?$/.test(calendar)
  ? calendar
  : null;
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
  const [review, setReview] = useState<URLSearchParams | null>(null);
  const [status, setStatus] = useState<
    "editing" | "sending" | "error" | "sent"
  >("editing");
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const busy = status === "sending";
  // Netlify adds this field when it registers the static form in index.html.
  const enabled = Boolean(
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
    body.set("extras", data.getAll("extras").join(", ") || "None selected");
    if (!body.get("package")) body.set("package", "Help me choose");
    setReview(body);
  }

  async function send() {
    if (!enabled || !review || busy || review.get("bot-field")) return;
    setStatus("sending");
    try {
      const result = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: review.toString(),
        signal: AbortSignal.timeout(15000),
      });
      if (!result.ok) throw new Error("Request failed");
      setStatus("sent");
      setReview(null);
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="py-20 md:py-28 bg-[var(--ivory)]">
      <div className="container grid lg:grid-cols-[2fr_3fr] gap-12 lg:gap-20">
        <div>
          <p className="text-xs tracking-[0.28em] uppercase mb-4 text-[var(--gold-dark)]">
            Get in touch
          </p>
          <h2 className="text-5xl md:text-6xl font-light italic text-[var(--matcha)]">
            Request a quote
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
                <select name="event" defaultValue="" required>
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
                Service length
                <select name="duration">
                  {[
                    "Not sure yet",
                    "1 hour",
                    "2 hours",
                    "3 hours",
                    "4+ hours",
                  ].map(t => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Estimated guests *
                <input
                  name="guests"
                  type="number"
                  min={1}
                  step={1}
                  required
                  placeholder="e.g. 80"
                />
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
              <label>
                Service package
                <select
                  name="package"
                  value={service}
                  onChange={e => choose(e.target.value)}
                >
                  <option value="">Help me choose</option>
                  {packages.map(t => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
            <fieldset className="my-7">
              <legend className="mb-3">Add-ons of interest</legend>
              <div className="flex flex-wrap gap-2">
                {addOns.map(extra => (
                  <label key={extra} className="extra">
                    <input type="checkbox" name="extras" value={extra} />
                    {extra}
                  </label>
                ))}
              </div>
            </fieldset>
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
                    Jenny will follow up by email to confirm availability and
                    pricing. Your date is still pending.
                  </p>
                  {callLink && (
                    <a
                      href={callLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="quote-action mt-6"
                    >
                      Schedule an optional call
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

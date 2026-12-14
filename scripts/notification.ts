import { calculate, money, depositPercent } from "../shared/pricing";

function html(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replace(/\r?\n/g, "<br>");
}

export function notification(p: Record<string, string>) {
  if (
    p["bot-field"] ||
    !/^JM-[0-9A-F]{8}-[0-9A-F]{3}$/.test(p.reference) ||
    !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(p.email) ||
    !/^\d{4}-\d\d-\d\d$/.test(p.date) ||
    ![
      "Wedding",
      "Corporate event",
      "Bridal shower",
      "Birthday",
      "Other",
    ].includes(p.event) ||
    !p.name?.trim() ||
    !p.venue?.trim() ||
    Object.values(p).some(v => typeof v !== "string" || v.length > 1200)
  )
    throw Error("Invalid request");
  const q = calculate({
    guests: Number(p.guests),
    hours: Number(p.hours),
    tier: p.package,
    extras: p.extraIds ? p.extraIds.split(",") : [],
  });
  const date = new Date(p.date + "T12:00:00Z").toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const when = date + (p.time ? " · " + p.time + " PT" : " · Time open");
  const service =
    p.package +
    " · " +
    Number(p.guests) +
    " guests · " +
    Number(p.hours) +
    (Number(p.hours) === 1 ? " hour" : " hours");
  const split = "Nonrefundable deposit (" + depositPercent + "%)";
  const cost = [
    ...q.lines,
    { name: "Sample total", amount: q.total },
    { name: split, amount: q.deposit },
    { name: "After service", amount: q.balance },
  ];
  const subject = [
    p.event,
    date,
    money(q.total) + " estimate",
    p.reference,
  ].join(" · ");
  const body = [
    when,
    p.venue,
    service,
    "",
    ...cost.map(l => l.name + "  " + money(l.amount)),
    "",
    p.name,
    p.email,
    p.phone,
    p.followup,
    p.message,
  ].join("\n");
  const rows = cost
    .map(l => {
      const emphasis =
        l.name === "Sample total"
          ? "font-weight:bold;font-size:19px;background:#e2edda;"
          : "";
      return (
        '<tr style="' +
        emphasis +
        '"><td style="padding:9px">' +
        html(l.name) +
        '</td><td align="right" style="padding:9px">' +
        money(l.amount) +
        "</td></tr>"
      );
    })
    .join("");
  const htmlBody = `<div style="background:#f5f3e9;padding:16px;font:16px/1.5 Arial;color:#203829">
  <div style="max-width:570px;margin:auto;background:#fff">
  <div style="padding:24px;background:#1e402e;color:white">
  <div style="font:italic 23px Georgia;color:#eddaa8">Jenny’s Matcha</div>
  <div style="font:30px Georgia;margin:16px 0 8px">${html(p.event)} · ${money(q.total)} estimate</div>
  ${html(when)}<br>${html(p.venue)}<br>${html(service)}</div>
  <div style="padding:22px;overflow-wrap:anywhere">
  <b>${html(p.name)}</b><br><a style="color:#285739" href="mailto:${html(p.email)}">${html(p.email)}</a>${p.phone ? " · " + html(p.phone) : ""}
  <p>${html(p.followup || "Email me a quote")}</p>
  ${p.message ? '<div style="padding:14px;background:#faf7ee;border-left:3px solid #b49554">' + html(p.message) + "</div>" : ""}
  <h2 style="font:24px Georgia">Sample pricing</h2>
  <table role="presentation" width="100%" cellspacing="0" style="font:15px Arial;color:#203829">${rows}</table>
  <p style="font-size:13px;color:#536454">Confirm availability, travel and taxes before invoicing. No payment taken.</p>
  <a href="mailto:${html(p.email)}" style="display:inline-block;padding:12px 20px;color:white;background:#234831;text-decoration:none">Reply to client</a>
  <p style="font-size:12px;color:#536454">Request ${p.reference}</p></div></div></div>`;
  return { subject, body, htmlBody, replyTo: p.email, name: "Jenny’s Matcha" };
}

import { calculate, type Selection, depositPercent } from "./pricing";

export type Invoice = {
  id: string;
  status: string;
  paid: number;
  due: number;
  url?: string;
};
export type Booking = Selection & {
  reference: string;
  name: string;
  email: string;
  phone: string;
  event: string;
  date: string;
  time: string;
  venue: string;
  message: string;
  followup: string;
  notes: string;
  total: number;
  estimate: number;
  created: number;
  version: number;
  approved?: number;
  completed?: number;
  cancelled?: number;
  customer?: string;
  deposit?: Invoice;
  balance?: Invoice;
  mode?: "test" | "live";
  lastBy?: string;
  sending?: "deposit" | "balance";
  started?: number;
};
export const DAY = 86400;
export function amounts(b: Pick<Booking, "total">) {
  const deposit = Math.round((b.total * depositPercent) / 100);
  return { deposit, balance: b.total - deposit };
}
export function status(b: Booking) {
  if (b.cancelled) return "Cancelled";
  if (b.sending) return "Check invoice";
  if (b.balance?.status === "paid") return "Paid";
  if (b.balance?.status === "open") return "Balance sent";
  if (b.completed) return "Completed";
  if (b.deposit?.status === "paid") return "Booked";
  if (b.deposit?.status === "open") return "Deposit sent";
  if (b.approved) return "Approved";
  return "Request";
}
export function validate(b: Booking) {
  calculate(b);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(b.date) ||
    !Number.isFinite(Date.parse(b.date)) ||
    new Date(b.date).toISOString().slice(0, 10) !== b.date ||
    (b.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)) ||
    !b.venue.trim() ||
    b.venue.length > 160 ||
    !b.name.trim() ||
    b.name.length > 100 ||
    !Number.isSafeInteger(b.total) ||
    b.total < 200 ||
    b.total > 99999999 ||
    b.notes.length > 600
  )
    throw Error("Input");
}
export function createBooking(p: Record<string, string>, now: number): Booking {
  const selection = {
    tier: p.package,
    hours: Number(p.hours),
    guests: Number(p.guests),
    extras: p.extraIds ? p.extraIds.split(",") : [],
  };
  const { total } = calculate(selection);
  const b = {
    ...selection,
    reference: p.reference,
    created: now,
    version: 1,
    name: p.name,
    email: p.email,
    phone: p.phone || "",
    event: p.event,
    date: p.date,
    time: p.time || "",
    venue: p.venue,
    message: p.message || "",
    followup: p.followup || "",
    notes: "",
    total,
    estimate: total,
  };
  validate(b);
  return b;
}

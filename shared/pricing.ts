// USD cents. Use the same calculation in the browser and on the server.
export const tiers = [
  {
    name: "Basic",
    rate: 700,
    description: "Classic matcha latte, hot or iced.",
  },
  {
    name: "Plus",
    rate: 900,
    description: "Classic lattes and a choice of two syrups.",
  },
  {
    name: "Premium",
    rate: 1200,
    description: "The Plus menu, a signature drink and custom menu cards.",
  },
] as const;
export const upgrades = [
  { id: "oat", name: "Oat milk", rate: 100, perGuest: true },
  { id: "sign", name: "Custom signage", rate: 5000, perGuest: false },
  { id: "demo", name: "Whisking demonstration", rate: 7500, perGuest: false },
] as const;
export const setup = 15000;
export const extraHour = 7500;
export const depositPercent = 25;
export const quoteVersion = "2026-12-v1";

export type Selection = {
  guests: number;
  hours: number;
  tier: string;
  extras: string[];
};

export const initialQuote: Selection = {
  guests: 50,
  hours: 2,
  tier: "Basic",
  extras: [],
};
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
export const money = (amount: number) =>
  usd.format(amount / 100).replace(/\.00$/, "");

export function calculate({ guests, hours, tier, extras }: Selection) {
  const plan = tiers.find(t => t.name === tier);
  if (
    !plan ||
    !Number.isInteger(guests) ||
    guests < 10 ||
    guests > 500 ||
    !Number.isInteger(hours) ||
    hours < 1 ||
    hours > 6 ||
    !Array.isArray(extras) ||
    extras.length > upgrades.length ||
    new Set(extras).size !== extras.length ||
    !extras.every(e => upgrades.some(u => u.id === e))
  ) {
    throw new Error("Invalid quote selection");
  }
  const options = upgrades.filter(item => extras.includes(item.id));
  const lines = [
    { name: "Setup & first hour", amount: setup },
    {
      name: plan.name + " · " + guests + " × " + money(plan.rate),
      amount: guests * plan.rate,
    },
    ...(hours > 1
      ? [
          {
            name: "Additional time · " + (hours - 1) + " hr",
            amount: (hours - 1) * extraHour,
          },
        ]
      : []),
    ...options.map(u => ({
      name: u.name,
      amount: u.rate * (u.perGuest ? guests : 1),
    })),
  ];
  const total = lines.reduce((sum, item) => sum + item.amount, 0);
  const deposit = Math.round((total * depositPercent) / 100);
  return { lines, total, deposit, balance: total - deposit, options };
}

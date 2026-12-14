import {
  calculate,
  depositPercent,
  extraHour,
  money,
  tiers,
  upgrades,
  type Selection,
} from "@shared/pricing";
import { Leaf } from "lucide-react";

export const approved = false;
export const showRates =
  approved ||
  import.meta.env.DEV ||
  new URLSearchParams(location.search).get("preview") === "pricing";

export function Builder({
  value: v,
  change,
}: {
  value: Selection;
  change: (v: Selection) => void;
}) {
  const result = calculate(v);
  const set = (update: Partial<Selection>) => change({ ...v, ...update });
  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] items-start mb-14">
      <div className="space-y-8">
        <div className="grid sm:grid-cols-2 gap-8">
          {(["guests", "hours"] as const).map(key => {
            const guests = key === "guests",
              min = guests ? 10 : 1,
              max = guests ? 500 : 6;
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor={key} className="font-medium">
                    {guests ? "Guests" : "Service hours"}
                  </label>
                  <input
                    aria-label={guests ? "Exact guest count" : "Exact hours"}
                    type="number"
                    min={min}
                    max={max}
                    step="1"
                    key={v[key]}
                    defaultValue={v[key]}
                    className="border bg-white py-2 w-20 text-center"
                    onKeyDown={e => {
                      if (e.key === "Enter") e.currentTarget.blur();
                    }}
                    onBlur={e => {
                      const x = Math.round(e.target.valueAsNumber);
                      const next = isNaN(x)
                        ? v[key]
                        : Math.max(min, Math.min(max, x));
                      e.target.value = String(next);
                      set({ [key]: next });
                    }}
                  />
                </div>
                <input
                  id={key}
                  type="range"
                  min={min}
                  max={max}
                  value={v[key]}
                  onChange={e => set({ [key]: e.target.valueAsNumber })}
                  className="w-full accent-[var(--matcha)] h-8 cursor-pointer"
                />
                <div className="flex justify-between text-xs">
                  <span>{min}</span>
                  <span>{max}</span>
                </div>
              </div>
            );
          })}
        </div>
        <fieldset>
          <legend className="font-display italic text-3xl mb-4">
            Choose your package
          </legend>
          <div className="grid sm:grid-cols-3 gap-3">
            {tiers.map(t => (
              <label
                key={t.name}
                className="border p-4 cursor-pointer has-checked:border-[var(--matcha)] has-checked:bg-[#edf1e6]"
              >
                <span className="flex items-center justify-between">
                  <span className="text-2xl font-display italic">{t.name}</span>
                  <input
                    type="radio"
                    className="accent-[var(--matcha)] size-4"
                    name="tier"
                    value={t.name}
                    checked={v.tier === t.name}
                    onChange={() => set({ tier: t.name })}
                  />
                </span>
                {showRates && (
                  <span className="block font-medium my-2">
                    {money(t.rate)} / guest
                  </span>
                )}
                <span className="block text-sm leading-relaxed">
                  {t.description}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-display italic text-3xl mb-3">
            Optional extras
          </legend>
          {upgrades.map(u => (
            <label
              key={u.id}
              className="flex items-center py-3 gap-3 border-b cursor-pointer"
            >
              <input
                className="accent-[var(--matcha)] size-4"
                type="checkbox"
                checked={v.extras.includes(u.id)}
                onChange={e =>
                  set({
                    extras: e.target.checked
                      ? [...v.extras, u.id]
                      : v.extras.filter(id => id !== u.id),
                  })
                }
              />
              <span>{u.name}</span>
              {showRates && (
                <span className="ml-auto shrink-0 text-sm">
                  +{money(u.rate)}
                  {u.perGuest ? " / guest" : ""}
                </span>
              )}
            </label>
          ))}
        </fieldset>
      </div>
      <aside className="bg-[var(--matcha)] text-white p-6 sm:p-9 lg:sticky lg:top-28 space-y-5">
        <div className="flex items-center justify-between text-[var(--gold-light)]">
          <span className="text-xs tracking-[.22em] uppercase">
            {showRates
              ? approved
                ? "Your estimate"
                : "Sample prices only"
              : "Your event"}
          </span>
          <Leaf size={20} />
        </div>
        <h3 className="font-display italic text-4xl">
          {v.guests} guests · {v.hours} {v.hours === 1 ? "hour" : "hours"}
        </h3>
        {showRates ? (
          <>
            <div className="space-y-3 text-sm">
              {result.lines.map(l => (
                <div key={l.name} className="flex gap-4 justify-between">
                  <span>{l.name}</span>
                  <span>{money(l.amount)}</span>
                </div>
              ))}
            </div>
            <div
              aria-live="polite"
              className="border-t border-white/30 pt-5 space-y-3 text-sm tabular-nums"
            >
              <div className="flex justify-between items-center">
                <span>Estimated total</span>
                <strong className="text-3xl font-display">
                  {money(result.total)}
                </strong>
              </div>
              <div className="flex justify-between gap-3">
                <span>Nonrefundable deposit ({depositPercent}%)</span>
                <span>{money(result.deposit)}</span>
              </div>
              <div className="flex justify-between">
                <span>After service</span>
                <span>{money(result.balance)}</span>
              </div>
            </div>
            <p className="text-sm leading-relaxed">
              One drink per guest. Additional hours are {money(extraHour)} each.
              Jenny will confirm availability and any travel charges or
              applicable taxes before payment.
            </p>
          </>
        ) : (
          <p>
            {[v.tier, ...result.options.map(o => o.name)].join(" · ")}
            <br />
            Jenny will email your itemized price and deposit after reviewing the
            venue and date.
          </p>
        )}
        <a
          href="#details"
          className="block text-center py-4 text-sm font-medium bg-[var(--gold-light)] text-[var(--charcoal)]"
        >
          Continue to event details →
        </a>
      </aside>
    </div>
  );
}

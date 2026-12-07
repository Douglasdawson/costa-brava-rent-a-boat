import { useId, useState } from "react";
import {
  BOAT_CLUB_MONTHLY_EUR,
  BOAT_CLUB_SEASON_MONTHS,
  boatClubSeasonTotals,
} from "@shared/boatClubPricing";

interface Plan {
  name: string;
  price: string;
  per: string;
  summary: string;
  features: string[];
}

interface PricingCopy {
  payLabel: string;
  payMonthly: string;
  payUpfront: string;
  /** "{months} cuotas ...: {total}" */
  monthlyLine: string;
  /** "Por temporada, en un solo pago. Mes a mes serian {total}" */
  upfrontLine: string;
}

type Mode = "monthly" | "upfront";

export function eur(lang: string, amount: number) {
  // "always": a 4-digit total reads 1.260 (not 1260) in every locale; the DOM lib types lag behind.
  return new Intl.NumberFormat(lang, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    useGrouping: "always",
  } as Intl.NumberFormatOptions).format(amount);
}

/** Plan columns with a billing switch: month by month for the season, or one payment with a discount. */
export function PlansComparison({ plans, copy, lang }: { plans: Plan[]; copy: PricingCopy; lang: string }) {
  const [mode, setMode] = useState<Mode>("monthly");
  const groupId = useId();
  const options: Array<[Mode, string]> = [
    ["monthly", copy.payMonthly],
    ["upfront", copy.payUpfront],
  ];

  return (
    <>
      <div className="mt-8 flex justify-center">
        <div
          role="radiogroup"
          aria-label={copy.payLabel}
          className="inline-flex rounded-full border border-border bg-card p-1"
        >
          {options.map(([value, label]) => {
            const checked = mode === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={checked}
                id={`${groupId}-${value}`}
                onClick={() => setMode(value)}
                className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 sm:px-6 ${
                  checked ? "bg-cta text-cta-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
        {plans.map((plan, i) => {
          const monthly = BOAT_CLUB_MONTHLY_EUR[i];
          const { monthlyTotal, upfrontTotal } = boatClubSeasonTotals(monthly);
          const upfront = mode === "upfront";
          return (
            <div key={plan.name} className="flex flex-col p-5 md:row-span-4 md:grid md:grid-rows-subgrid md:p-6 lg:p-8">
              <h3 className="font-heading text-lg font-semibold text-foreground">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground text-pretty">{plan.summary}</p>
              <div className="mt-4 sm:mt-5">
                <p className="flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-semibold tabular-nums tracking-tight text-foreground sm:text-5xl">
                    {upfront ? eur(lang, upfrontTotal) : plan.price}
                  </span>
                  {!upfront && <span className="text-sm text-muted-foreground">{plan.per}</span>}
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground text-pretty">
                  {upfront
                    ? copy.upfrontLine.replace("{total}", eur(lang, monthlyTotal))
                    : copy.monthlyLine
                        .replace("{months}", String(BOAT_CLUB_SEASON_MONTHS))
                        .replace("{total}", eur(lang, monthlyTotal))}
                </p>
              </div>
              <ul className="mt-4 divide-y divide-border/70 text-sm text-foreground sm:mt-5">
                {plan.features.map(f => (
                  <li key={f} className="py-2 text-pretty sm:py-2.5">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );
}

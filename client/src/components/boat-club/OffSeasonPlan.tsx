import {
  BOAT_CLUB_OFFSEASON_MONTHLY_EUR,
  BOAT_CLUB_OFFSEASON_MONTHS,
} from "@shared/boatClubPricing";
import { eur } from "@/components/boat-club/PlansComparison";

interface OffSeasonCopy {
  name: string;
  price: string;
  per: string;
  summary: string;
  /** "{total}" = season total */
  totalLine: string;
  features: string[];
  note: string;
}

/**
 * Fourth plan, outside the 7-month season grid: April, May, September and October only. Its own strip
 * (not a 4th column) because it sells a different period, and its figures come from boatClubPricing.ts.
 */
export function OffSeasonPlan({ copy, lang }: { copy: OffSeasonCopy; lang: string }) {
  const total = BOAT_CLUB_OFFSEASON_MONTHLY_EUR * BOAT_CLUB_OFFSEASON_MONTHS;
  return (
    <div className="mt-4 grid gap-4 rounded-2xl border border-border bg-card p-5 md:grid-cols-[14rem_1fr] md:gap-8 md:p-6 lg:p-8">
      <div>
        <h3 className="font-heading text-lg font-semibold text-foreground">{copy.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">{copy.summary}</p>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="font-heading text-4xl font-semibold tabular-nums tracking-tight text-foreground">
            {copy.price}
          </span>
          <span className="text-sm text-muted-foreground">{copy.per}</span>
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground text-pretty">
          {copy.totalLine.replace("{total}", eur(lang, total))}
        </p>
      </div>
      <div>
        <ul className="divide-y divide-border/70 text-sm text-foreground">
          {copy.features.map(f => (
            <li key={f} className="py-2 text-pretty sm:py-2.5">
              {f}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground text-pretty">{copy.note}</p>
      </div>
    </div>
  );
}

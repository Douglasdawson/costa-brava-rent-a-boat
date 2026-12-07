import {
  BOAT_CLUB_DUO_INDEX,
  BOAT_CLUB_MONTHLY_EUR,
  BOAT_CLUB_OUTING_TRIPS,
  boatClubCostPerOuting,
} from "@shared/boatClubPricing";
import { BOAT_DATA } from "@shared/boatData";
import { eur } from "@/components/boat-club/PlansComparison";

interface OutingCopy {
  title: string;
  intro: string;
  planCol: string;
  /** "{n} salidas" */
  trips: string;
  /** "por socio", appended to the Duo row (its fee covers two members). */
  perPartner: string;
  /** "... desde {price} ..." */
  rentalRef: string;
  fuelNote: string;
}

// Same reference the season model uses (low season, 2 h): the rental price lives in boatData, the DB and the CRM.
const RENTAL_REF_EUR = BOAT_DATA["pacific-craft-625"]?.pricing.BAJA.prices["2h"];

/**
 * Cost of one outing for each plan at 12, 17 and 25 outings a season, from the same constants as the
 * plan cards (shared/boatClubPricing.ts). Fees only: the sign-up fee and fuel are out, and says so.
 */
export function CostPerOuting({
  planNames,
  copy,
  lang,
}: {
  planNames: string[];
  copy: OutingCopy;
  lang: string;
}) {
  return (
    <div className="mt-6 sm:mt-8">
      <h3 className="font-heading text-xl font-semibold text-foreground text-balance">
        {copy.title}
      </h3>
      <p className="mt-2 max-w-2xl text-muted-foreground text-pretty">{copy.intro}</p>
      <div className="mt-4 max-w-3xl overflow-x-auto">
        <table className="w-full min-w-[20rem] border-collapse text-left">
          <caption className="sr-only">{copy.title}</caption>
          <thead>
            <tr className="border-b border-border text-sm text-muted-foreground">
              <th scope="col" className="py-2 pr-3 font-medium">
                {copy.planCol}
              </th>
              {BOAT_CLUB_OUTING_TRIPS.map(n => (
                <th key={n} scope="col" className="px-2 py-2 text-right font-medium">
                  {copy.trips.replace("{n}", String(n))}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {BOAT_CLUB_MONTHLY_EUR.map((monthly, i) => {
              const partners = i === BOAT_CLUB_DUO_INDEX ? 2 : 1;
              return (
                <tr key={planNames[i]}>
                  <th scope="row" className="py-3 pr-3 font-semibold text-foreground">
                    {planNames[i]}
                    {partners > 1 && (
                      <span className="block text-sm font-normal text-muted-foreground">
                        {copy.perPartner}
                      </span>
                    )}
                  </th>
                  {BOAT_CLUB_OUTING_TRIPS.map(n => (
                    <td
                      key={n}
                      className="px-2 py-3 text-right font-heading text-lg font-semibold tabular-nums text-foreground"
                    >
                      {eur(lang, boatClubCostPerOuting(monthly, n, partners))}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground text-pretty">
        {RENTAL_REF_EUR ? `${copy.rentalRef.replace("{price}", eur(lang, RENTAL_REF_EUR))} ` : ""}
        {copy.fuelNote}
      </p>
    </div>
  );
}

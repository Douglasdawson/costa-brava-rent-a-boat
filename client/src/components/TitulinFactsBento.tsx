import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "@/lib/translations";

/**
 * Titulín page: the licence facts as one bento group on a 12-column grid (6 on tablet, 2 on
 * phone). One lead (6 x 2), then five footprints: 3 x 2, 3 x 1, 5 x 1, 3 x 1 and 4 x 1. Rows sum
 * to 12 and no seam runs the full height. Numbers must agree with the rest of the page
 * (6 h = 2 theory + 4 practice, 2 nautical miles, 6 m, 80/110/115 CV from shared/boatData.ts).
 * Copy: t.navigationLicensePage.bento.
 */
const BOATS = [
  { name: "Mingolla Brava 19", hp: 80 },
  { name: "Trimarchi 57S", hp: 110 },
  { name: "Pacific Craft 625", hp: 115 },
];

const TILE =
  "relative flex h-full flex-col overflow-hidden rounded-[20px] p-5 sm:rounded-3xl sm:p-6";
const LABEL = "text-[13px] font-medium leading-tight text-muted-foreground";
const FIG = "font-heading font-semibold tabular-nums tracking-[-0.045em] leading-[0.95]";
const UNIT = "ml-1.5 font-heading text-[0.4em] font-semibold tracking-normal text-muted-foreground";
const STATEMENT =
  "font-heading text-xl font-semibold leading-[1.18] tracking-[-0.02em] text-balance sm:text-[22px]";

export default function TitulinFactsBento({ fleetHref }: { fleetHref: string }) {
  const t = useTranslations();
  const b = t.navigationLicensePage?.bento;
  if (!b) return null;

  return (
    <ul
      role="list"
      className="mx-auto mt-10 grid w-full max-w-6xl grid-flow-row-dense auto-rows-[minmax(120px,auto)] grid-cols-2 gap-3 px-4 sm:auto-rows-[184px] sm:grid-cols-6 sm:gap-4 lg:auto-rows-[192px] lg:grid-cols-12 xl:auto-rows-[216px]"
    >
      {/* LEAD 6 x 2: the course length, with the 2 + 4 split drawn as cells */}
      <li className="col-span-2 sm:col-span-6 sm:row-span-2 lg:col-span-6">
        <article className={`${TILE} bg-background text-foreground`}>
          <h3 className={`${LABEL} font-body`}>{b.durationLabel}</h3>
          <div className="mt-auto">
            <p className={`${FIG} text-[80px] text-foreground sm:text-[112px]`}>
              {b.durationFigure}
              <span className={UNIT}>{b.durationUnit}</span>
            </p>
            <p className="mt-3 text-sm font-medium text-muted-foreground">{b.durationNote}</p>
            <div
              role="img"
              aria-label={b.durationCellsAria}
              className="mt-5 grid grid-cols-6 gap-2"
            >
              {[0, 1, 2, 3, 4, 5].map(i => (
                <span
                  key={i}
                  className={`h-12 rounded-lg sm:h-16 ${i < 2 ? "bg-primary/25" : "bg-primary"}`}
                />
              ))}
            </div>
          </div>
        </article>
      </li>

      {/* TALL 3 x 2: where the licence is valid (text only, the photo was decoration) */}
      <li className="col-span-2 sm:col-span-3 sm:row-span-2 lg:col-span-3">
        <article className={`${TILE} bg-background text-foreground`}>
          <h3 className={`${LABEL} font-body`}>{b.validLabel}</h3>
          <p className={`${STATEMENT} mt-auto`}>{b.validStatement}</p>
        </article>
      </li>

      {/* CHIP 3 x 1: exam */}
      <li className="col-span-1 sm:col-span-3 lg:col-span-3">
        <article className={`${TILE} bg-background text-foreground`}>
          <h3 className={`${LABEL} font-body`}>{b.examLabel}</h3>
          <div className="mt-auto">
            <p
              className={`${FIG} flex flex-wrap items-baseline text-[48px] text-foreground sm:text-[72px]`}
            >
              {b.examFigure}
              <span className={UNIT}>{b.examUnit}</span>
            </p>
            <p className="mt-2 text-sm font-medium leading-snug text-muted-foreground">
              {b.examNote}
            </p>
          </div>
        </article>
      </li>

      {/* CHIP 3 x 1: expiry */}
      <li className="col-span-1 sm:col-span-3 lg:col-span-3">
        <article className={`${TILE} bg-background text-foreground`}>
          <h3 className={`${LABEL} font-body`}>{b.expiryLabel}</h3>
          <p className={`${STATEMENT} mt-auto`}>{b.expiryStatement}</p>
        </article>
      </li>

      {/* WIDE 5 x 1: range, with the route drawn in the accent */}
      <li className="col-span-2 sm:col-span-6 lg:col-span-5">
        <article className={`${TILE} bg-background text-foreground`}>
          <h3 className={`${LABEL} font-body`}>{b.rangeLabel}</h3>
          <div className="mt-auto">
            <p className={`${FIG} text-[56px] text-foreground sm:text-[72px]`}>
              {b.rangeFigure}
              <span className={UNIT}>{b.rangeUnit}</span>
            </p>
            <p className="mt-2 max-w-[16rem] text-sm font-medium leading-snug text-muted-foreground">
              {b.rangeNote}
            </p>
          </div>
          <svg
            role="img"
            aria-label={b.rangeAria}
            viewBox="0 0 220 120"
            className="pointer-events-none absolute right-5 top-5 h-[46%] w-auto max-w-[42%] sm:right-6 sm:top-6"
            fill="none"
          >
            <path
              d="M0 98 C 30 92, 48 104, 80 96 S 140 84, 220 92"
              className="stroke-border"
              strokeWidth="1.5"
            />
            <path
              d="M30 94 C 70 60, 110 78, 150 38 S 196 22, 206 20"
              className="stroke-popular"
              strokeWidth="2"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />
            <circle cx="30" cy="94" r="5" className="fill-foreground" />
            <circle cx="206" cy="20" r="5" className="fill-popular" />
          </svg>
        </article>
      </li>

      {/* CHIP 3 x 1: maximum length */}
      <li className="col-span-2 sm:col-span-3 lg:col-span-3">
        <article className={`${TILE} bg-background text-foreground`}>
          <h3 className={`${LABEL} font-body`}>{b.lengthLabel}</h3>
          <div className="mt-auto">
            <p className={`${FIG} text-[56px] text-foreground sm:text-[72px]`}>
              {b.lengthFigure}
              <span className={UNIT}>{b.lengthUnit}</span>
            </p>
            <p className="mt-2 text-sm font-medium leading-snug text-muted-foreground">
              {b.lengthNote}
            </p>
          </div>
        </article>
      </li>

      {/* STANDARD 4 x 1, ink: the three boats the licence covers (the group's one link) */}
      <li className="col-span-2 sm:col-span-3 lg:col-span-4">
        <Link
          href={fleetHref}
          className="group block h-full rounded-[20px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta sm:rounded-3xl"
        >
          <article
            className={`${TILE} bg-primary text-primary-foreground dark:bg-[hsl(215_45%_16%)]`}
          >
            <h3 className="text-[13px] font-medium leading-tight text-primary-foreground/75">
              {b.fleetLabel}
            </h3>
            <ul className="mt-3 text-sm font-medium">
              {BOATS.map(boat => (
                <li
                  key={boat.name}
                  className="flex items-baseline justify-between border-b border-primary-foreground/15 py-1.5 last:border-b-0"
                >
                  <span>{boat.name}</span>
                  <span className="tabular-nums text-primary-foreground/75">{boat.hp} CV</span>
                </li>
              ))}
            </ul>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold">
              {b.fleetCta}
              <ArrowRight
                className="h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </article>
        </Link>
      </li>
    </ul>
  );
}

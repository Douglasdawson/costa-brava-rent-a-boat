import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "@/lib/translations";
import { useLanguage } from "@/hooks/use-language";

/**
 * Home, right under the hero: the three business lines as a bento (boat rental, Boat Club,
 * nautical school). Copy lives in t.businessLinesSection and is policed by
 * shared/boatClubCopy.test.ts: the school is always future tense with no date, price or
 * enrolment, the club has no member counts, no insurance claims and no "unlimited".
 */
const IMAGES = [
  "/images/boats/mingolla/alquiler-barco-mingolla-brava-19-rent-a-boat-costa-brava-blanes-lateral-navegando.webp",
  "/images/boat-club/boat-club-blanes-socios.webp",
  "/images/locations/hero-blanes-mobile.webp",
];

const TILE_BASE =
  "group relative isolate flex min-h-[320px] flex-col md:min-h-0 justify-end overflow-hidden rounded-2xl text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta";

export default function BusinessLinesBento() {
  const t = useTranslations();
  const { localizedPath } = useLanguage();
  const s = t.businessLinesSection;

  // Boats tile jumps to the fleet, which sits right below this section.
  const hrefs = ["#fleet", localizedPath("boatClub"), localizedPath("navigationLicense")];

  return (
    <section
      id="business-lines"
      className="bg-background py-12 sm:py-16"
      aria-labelledby="business-lines-title"
    >
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 md:flex-row md:items-end md:justify-between md:gap-12">
          <h2
            id="business-lines-title"
            className="max-w-xl font-heading text-h2 font-semibold leading-[1.08] tracking-tight text-balance text-foreground"
          >
            {s.title}
          </h2>
          <p className="max-w-sm text-base text-muted-foreground text-pretty">{s.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:h-[680px] md:grid-cols-3 md:grid-rows-2">
          {s.tiles.map((tile, i) => {
            const big = i === 0;
            const content = (
              <>
                <img
                  src={IMAGES[i]}
                  alt={tile.imageAlt}
                  width={1200}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 -z-10 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
                />
                {/* Scrim: keeps the white copy above 4.5:1 whatever the photo behind it */}
                <div
                  className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
                  aria-hidden="true"
                />
                <div className="flex flex-col items-start gap-2.5 p-5 sm:p-6">
                  <h3 className="rounded-full bg-cta px-5 py-2 font-heading text-lg font-semibold text-cta-foreground sm:text-xl">
                    {tile.name}
                  </h3>
                  <p
                    className={`max-w-md text-white text-pretty [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] ${
                      big ? "text-base sm:text-lg" : "text-[15px]"
                    }`}
                  >
                    {tile.status}
                  </p>
                  <span className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold">
                    {tile.cta}
                    <ArrowRight
                      className="h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </>
            );
            const cls = `${TILE_BASE} ${big ? "md:col-span-2 md:row-span-2" : ""}`;
            return i === 0 ? (
              <a key={tile.name} href={hrefs[i]} className={cls} data-testid={`tile-line-${i}`}>
                {content}
              </a>
            ) : (
              <Link key={tile.name} href={hrefs[i]} className={cls} data-testid={`tile-line-${i}`}>
                {content}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

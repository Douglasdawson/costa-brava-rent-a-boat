import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "@/lib/translations";
import { useLanguage } from "@/hooks/use-language";
import { GalleryDots, PHONE_SCROLLER, usePhoneGallery } from "@/components/ui/phone-gallery";

/**
 * Home, right under the hero: the three business lines as a bento (boat rental, Boat Club,
 * nautical school). Copy lives in t.businessLinesSection and is policed by
 * shared/boatClubCopy.test.ts: the school is always future tense with no date, price or
 * enrolment, the club has no member counts, no insurance claims and no "unlimited".
 *
 * Phones (under sm): the tiles become a horizontal scroll-snap gallery in the style of Apple's
 * media-card gallery: caption on top and centred, a white pill CTA, the photo free below, the next
 * card peeking in, dots underneath; it advances by itself every 3 s until the visitor takes over.
 * From sm up it is the bento it always was.
 */
const IMAGES = [
  "/images/alquiler-barco-brava-familia-cala-costa-brava.webp",
  "/images/boat-club/boat-club-blanes-consola-puerto.webp",
  "/images/escuela-nautica-blanes-timon-hd.webp",
];

// Vertical source photos are cropped to landscape by object-cover; this picks the visible band.
const POSITIONS = ["center", "center", "50% 78%"];

const TILE_BASE =
  "group relative isolate flex min-h-[320px] flex-col md:min-h-0 justify-end overflow-hidden rounded-2xl text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta";

// Phone-only layer on top of TILE_BASE (every class is max-sm: so sm and up are untouched).
const TILE_PHONE =
  "max-sm:min-h-[28rem] max-sm:w-[84%] max-sm:shrink-0 max-sm:snap-start max-sm:justify-start max-sm:text-center";

export default function BusinessLinesBento() {
  const t = useTranslations();
  const { localizedPath } = useLanguage();
  const s = t.businessLinesSection;

  // Boats tile jumps to the fleet, which sits right below this section.
  const hrefs = ["#fleet", localizedPath("boatClub"), localizedPath("navigationLicense")];

  const gallery = usePhoneGallery(s.tiles.length, 3000);

  return (
    <section
      id="business-lines"
      className="bg-background py-10 sm:py-16"
      aria-labelledby="business-lines-title"
    >
      <div className="container mx-auto max-w-6xl px-4">
        {/* v2: no visible heading (the tiles say it); kept for the outline and the SSR copy. */}
        <h2 id="business-lines-title" className="sr-only">
          {s.title}
        </h2>

        <div
          ref={gallery.ref}
          onScroll={gallery.onScroll}
          className={`grid grid-cols-1 gap-4 md:h-[640px] md:grid-cols-3 md:grid-rows-2 ${PHONE_SCROLLER}`}
        >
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
                  style={{ objectPosition: POSITIONS[i] }}
                  className="absolute inset-0 -z-10 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
                />
                {/* Scrim: keeps the white copy above 4.5:1 whatever the photo behind it */}
                <div
                  className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/25 to-transparent max-sm:bg-gradient-to-b max-sm:from-black/65 max-sm:via-black/25"
                  aria-hidden="true"
                />
                <div className="flex flex-col items-start gap-2.5 p-5 sm:p-6 max-sm:items-center max-sm:gap-3 max-sm:px-4 max-sm:pt-7">
                  <h3 className="font-heading text-2xl font-semibold leading-tight tracking-tight text-balance [text-shadow:0_1px_12px_rgba(0,0,0,0.35)] sm:text-3xl">
                    {tile.name}
                  </h3>
                  <p
                    className={`max-w-md whitespace-pre-line text-white text-pretty max-sm:text-[length:calc(clamp(11.5px,3.7vw,15px)_-_var(--fs-cut))] [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] ${
                      big ? "text-base sm:text-lg" : "text-[length:calc(15px_-_var(--fs-cut))]"
                    }`}
                  >
                    {tile.statusShort ? (
                      <>
                        {/* Phones: two short lines that never wrap, so it is two lines on any screen. */}
                        <span className="sm:hidden">
                          {tile.statusShort.split("\n").map(line => (
                            <span key={line} className="block whitespace-nowrap">
                              {line}
                            </span>
                          ))}
                        </span>
                        <span className="max-sm:hidden">{tile.status}</span>
                      </>
                    ) : (
                      tile.status
                    )}
                  </p>
                  <span className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold max-sm:mt-1 max-sm:min-h-11 max-sm:justify-center max-sm:rounded-[calc(14.67px*var(--rs,1))] max-sm:bg-white max-sm:px-[18px] max-sm:text-foreground">
                    {tile.cta}
                    <ArrowRight
                      className="h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </>
            );
            const cls = `${TILE_BASE} ${TILE_PHONE} ${big ? "md:col-span-2 md:row-span-2" : ""}`;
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

        <GalleryDots
          labels={s.tiles.map(tile => tile.name)}
          active={gallery.active}
          onSelect={gallery.goTo}
          progressMs={gallery.progressMs}
          onAdvance={gallery.advance}
        />
      </div>
    </section>
  );
}

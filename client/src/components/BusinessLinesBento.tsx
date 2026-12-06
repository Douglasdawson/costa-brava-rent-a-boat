import { useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "@/lib/translations";
import { useLanguage } from "@/hooks/use-language";

/**
 * Home, right under the hero: the three business lines as a bento (boat rental, Boat Club,
 * nautical school). Copy lives in t.businessLinesSection and is policed by
 * shared/boatClubCopy.test.ts: the school is always future tense with no date, price or
 * enrolment, the club has no member counts, no insurance claims and no "unlimited".
 *
 * Phones (under sm): the tiles become a horizontal scroll-snap gallery in the style of Apple's
 * media-card gallery: caption on top and centred, a white pill CTA, the photo free below, the next
 * card peeking in, dots underneath. From sm up it is the bento it always was.
 */
const IMAGES = [
  "/images/alquiler-barco-brava-familia-cala-costa-brava.webp",
  "/images/boat-club/boat-club-blanes-consola-puerto.webp",
  "/images/escuela-nautica-blanes-timon.webp",
];

// Vertical source photos are cropped to landscape by object-cover; this picks the visible band.
const POSITIONS = ["center", "center", "50% 78%"];

const TILE_BASE =
  "group relative isolate flex min-h-[320px] flex-col md:min-h-0 justify-end overflow-hidden rounded-2xl text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta";

// Phone-only layer on top of TILE_BASE (every class is max-sm: so sm and up are untouched).
const TILE_PHONE =
  "max-sm:min-h-[28rem] max-sm:w-[84%] max-sm:shrink-0 max-sm:snap-start max-sm:justify-start max-sm:text-center";
const SCROLLER_PHONE =
  "max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:gap-3 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:scroll-px-4 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden";

export default function BusinessLinesBento() {
  const t = useTranslations();
  const { localizedPath } = useLanguage();
  const s = t.businessLinesSection;

  // Boats tile jumps to the fleet, which sits right below this section.
  const hrefs = ["#fleet", localizedPath("boatClub"), localizedPath("navigationLicense")];

  // Phone gallery: which card is in view (for the dots) and a way to jump to one.
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const step = () => {
    const el = scroller.current;
    const first = el?.children[0] as HTMLElement | undefined;
    if (!el || !first) return 0;
    return first.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
  };
  const onScroll = () => {
    const el = scroller.current;
    const w = step();
    if (el && w) setActive(Math.min(s.tiles.length - 1, Math.round(el.scrollLeft / w)));
  };
  const goTo = (i: number) =>
    scroller.current?.scrollTo({
      left: i * step(),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });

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
          ref={scroller}
          onScroll={onScroll}
          className={`grid grid-cols-1 gap-4 md:h-[640px] md:grid-cols-3 md:grid-rows-2 ${SCROLLER_PHONE}`}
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
                <div className="flex flex-col items-start gap-2.5 p-5 sm:p-6 max-sm:items-center max-sm:gap-3 max-sm:px-5 max-sm:pt-7">
                  <h3 className="font-heading text-2xl font-semibold leading-tight tracking-tight text-balance [text-shadow:0_1px_12px_rgba(0,0,0,0.35)] sm:text-3xl">
                    {tile.name}
                  </h3>
                  <p
                    className={`max-w-md whitespace-pre-line text-white text-pretty [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] ${
                      big ? "text-base sm:text-lg" : "text-[15px]"
                    }`}
                  >
                    {tile.status}
                  </p>
                  <span className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold max-sm:mt-1 max-sm:min-h-11 max-sm:justify-center max-sm:rounded-[22px] max-sm:bg-white max-sm:px-[18px] max-sm:text-foreground">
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

        {/* Phone-only dots; the cards stay plain links, so no tab semantics are needed. */}
        <div className="mt-4 flex justify-center sm:hidden">
          {s.tiles.map((tile, i) => (
            <button
              key={tile.name}
              type="button"
              onClick={() => goTo(i)}
              aria-label={tile.name}
              aria-current={active === i ? "true" : undefined}
              className="flex size-8 items-center justify-center"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                  active === i ? "w-5 bg-foreground" : "w-2 bg-foreground/25"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

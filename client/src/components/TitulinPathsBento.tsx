import { Sheet } from "@/components/page";
import { GalleryDots, PHONE_SCROLLER, usePhoneGallery } from "@/components/ui/phone-gallery";
import { useTranslations } from "@/lib/translations";

/**
 * Titulín page, right under the hero: the three steps of the course as the same bento the home opens with
 * (one big photo tile + two small ones; on phones a snap gallery with dots). Title and text of each step come
 * from t.navigationLicensePage.course.steps; this bento is the only place the page shows them.
 * Heading and image alt texts: t.navigationLicensePage.paths.
 */
const IMAGES = [
  "/images/boats/pacific-craft/alquiler-barco-pacific-craft-625-rent-a-boat-costa-brava-blanes-puerto-blanes.webp",
  "/images/titulin-curso-timon-pacific-craft.webp",
  "/images/alquiler-barco-brava-familia-cala-costa-brava.webp",
];

// Vertical source photos are cropped to landscape by object-cover; this picks the visible band.
const POSITIONS = ["center", "50% 58%", "center"];

const TILE_BASE =
  "group relative isolate flex min-h-[320px] flex-col md:min-h-0 justify-end overflow-hidden rounded-2xl text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta";

// Phone-only layer on top of TILE_BASE (every class is max-sm: so sm and up are untouched).
const TILE_PHONE =
  "max-sm:min-h-[23.8rem] max-sm:w-[84%] max-sm:shrink-0 max-sm:snap-start max-sm:justify-start max-sm:text-center";

export default function TitulinPathsBento() {
  const t = useTranslations();
  const paths = t.navigationLicensePage?.paths;
  const steps = t.navigationLicensePage?.course?.steps;
  const gallery = usePhoneGallery(steps?.length ?? 0, 3000);
  if (!paths || !steps) return null;

  return (
    <Sheet
      tone="background"
      next="muted"
      pad="none"
      className="py-10 sm:py-16 max-sm:rounded-b-[calc(26.67px*var(--rs,1))] max-sm:[--sq:2.5rem]"
      aria-labelledby="titulin-paths-title"
    >
      <div className="container mx-auto max-w-6xl px-4">
        {/* No visible heading (the tiles say it); kept for the outline and the SSR copy. */}
        <h2 id="titulin-paths-title" className="sr-only">
          {paths.title}
        </h2>

        <div
          ref={gallery.ref}
          onScroll={gallery.onScroll}
          className={`grid grid-cols-1 gap-4 md:h-[560px] md:grid-cols-3 md:grid-rows-2 ${PHONE_SCROLLER}`}
        >
          {steps.map((step, i) => (
            <div
              key={step.title}
              className={`${TILE_BASE} ${TILE_PHONE} ${i === 0 ? "md:col-span-2 md:row-span-2" : ""}`}
              data-testid={`tile-titulin-${i}`}
            >
              <img
                src={IMAGES[i]}
                alt={paths.tiles[i]?.imageAlt ?? ""}
                width={1200}
                height={800}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: POSITIONS[i] }}
                className="absolute inset-0 -z-10 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
              />
              {/* Scrim: keeps the white copy above 4.5:1 whatever the photo behind it */}
              <div
                className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/35 to-transparent max-sm:bg-gradient-to-b max-sm:from-black/65 max-sm:via-black/30"
                aria-hidden="true"
              />
              <div className="flex flex-col items-start gap-2.5 p-5 sm:p-6 max-sm:items-center max-sm:gap-3 max-sm:px-4 max-sm:pt-7">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-foreground"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <h3 className="font-heading text-2xl font-semibold leading-tight tracking-tight text-balance [text-shadow:0_1px_12px_rgba(0,0,0,0.35)] sm:text-3xl">
                  {step.title}
                </h3>
                <p
                  className={`max-w-md text-white text-pretty [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] ${
                    i === 0 ? "text-base sm:text-lg" : "text-[length:calc(15px_-_var(--fs-cut))]"
                  }`}
                >
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <GalleryDots
          labels={steps.map(step => step.title)}
          active={gallery.active}
          onSelect={gallery.goTo}
          progressMs={gallery.progressMs}
          onAdvance={gallery.advance}
        />
      </div>
    </Sheet>
  );
}

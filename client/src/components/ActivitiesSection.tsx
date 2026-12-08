import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import { Sheet } from "@/components/page";
import { useTranslations } from "@/lib/translations";
import { useLanguage } from "@/hooks/use-language";
import { GalleryDots, PHONE_ITEM, PHONE_SCROLLER, usePhoneGallery } from "@/components/ui/phone-gallery";
import { JETSKI_PRODUCTS } from "@shared/jetskiProducts";
import type { PageKey } from "@shared/i18n-routes";

// Same lookup as pages/jet-ski-blanes.tsx: the copy key is looked up per page,
// never inferred, so an unknown product falls back to its own catalogue name.
// Catalogue photos are 1600px wide; serve them through the same resize endpoint
// the fleet cards use (server/routes/imageResize.ts), so a 174px card doesn't
// download a 1600px file.
const BOATS_DIR = "/images/boats/";
const srcSetFor = (image: string) =>
  image.startsWith(BOATS_DIR)
    ? [400, 800, 1200]
        .map(
          w => `/img/resize?file=${encodeURIComponent(image.slice(BOATS_DIR.length))}&w=${w} ${w}w`
        )
        .join(", ")
    : undefined;

const COPY_KEY_BY_PAGE: Record<string, "circuito" | "excursion" | "efoil"> = {
  jetskiCircuito: "circuito",
  jetskiExcursion: "excursion",
  efoilBlanes: "efoil",
};

/**
 * Home: water activities (jet ski + eFoil) apart from the boat fleet. Data comes
 * from the canonical catalogue in shared/jetskiProducts.ts; each card links to
 * its own landing, where the request modal lives.
 *
 * Phones: Apple "feature card" gallery. Light tile, copy on top (title, line, price), the photo
 * as an inset rounded frame and a round chevron bottom right; the row scrolls and snaps.
 */
export default function ActivitiesSection() {
  const t = useTranslations();
  const { localizedPath } = useLanguage();
  const s = t.activitiesSection;
  const from = t.jetskiLanding?.fromLabel ?? t.jetski.fromLabel;

  const cards = JETSKI_PRODUCTS.map(p => {
    const copyKey = COPY_KEY_BY_PAGE[p.pageKey];
    const copy = copyKey ? t.jetskiLanding?.[copyKey] : undefined;
    return {
      id: p.id,
      isEfoil: copyKey === "efoil",
      href: localizedPath(p.pageKey as PageKey),
      image: p.image,
      alt: p.altText,
      title: copy?.navLabel || p.name,
      subtitle: copy?.hero?.subtitle || p.subtitle,
      minPrice: Math.min(...p.slots.map(slot => slot.price)),
    };
  });
  // Jet ski leads; the eFoil closes the row (full width at tablet, third column on desktop).
  const ordered = [...cards.filter(c => !c.isEfoil), ...cards.filter(c => c.isEfoil)];
  const gallery = usePhoneGallery(ordered.length, 3000);

  return (
    <Sheet tone="muted" next="navy" id="activities" aria-labelledby="activities-title" contained>
      <div className="mx-auto mb-10 max-w-4xl text-center sm:mb-14">
        <h2
          id="activities-title"
          className="font-heading text-h2 font-semibold tracking-tight text-foreground text-balance"
        >
          {s.title}
        </h2>
        <p className="mt-3 text-base text-muted-foreground text-pretty max-sm:text-[length:calc(clamp(14px,4vw,16px)_-_var(--fs-cut))] sm:text-lg">
          {/* Phones: three short lines that never wrap (copy per locale in subtitleShort), so it is always 3 lines. */}
          {s.subtitleShort && (
            <span className="sm:hidden">
              {s.subtitleShort.split("\n").map(line => (
                <span key={line} className="block whitespace-nowrap">
                  {line}
                </span>
              ))}
            </span>
          )}
          {/* From sm up: one sentence per line; the long copy flows normally if there is no short one. */}
          <span className={s.subtitleShort ? "max-sm:hidden" : undefined}>
            {s.subtitle.split(/(?<=\.)\s+/).map(sentence => (
              <span key={sentence} className="sm:block">
                {sentence}{" "}
              </span>
            ))}
          </span>
        </p>
      </div>

      <div
        ref={gallery.ref}
        onScroll={gallery.onScroll}
        className={`grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 ${PHONE_SCROLLER}`}
      >
        {ordered.map(c => (
          <Link
            key={c.id}
            href={c.href}
            className={`group relative isolate flex min-h-[22rem] overflow-hidden rounded-2xl max-sm:min-h-[27rem] max-sm:flex-col max-sm:bg-background max-sm:text-foreground ${PHONE_ITEM} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 lg:min-h-[28rem] ${
              c.isEfoil ? "sm:col-span-2 lg:col-span-1" : ""
            }`}
          >
            <img
              src={c.image}
              alt={c.alt}
              srcSet={srcSetFor(c.image)}
              sizes={
                c.isEfoil
                  ? "(min-width: 1024px) 33vw, 100vw"
                  : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              }
              width={1600}
              height={c.isEfoil ? 1100 : 1080}
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 -z-10 h-full w-full object-cover max-sm:static max-sm:z-0 max-sm:order-2 max-sm:mx-4 max-sm:mb-4 max-sm:h-56 max-sm:w-[calc(100%-2rem)] max-sm:shrink-0 max-sm:rounded-2xl transition-transform duration-700 ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover:scale-[1.03] ${
                c.isEfoil ? "object-[52%_10%]" : ""
              }`}
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/30 to-transparent max-sm:hidden" />

            {/* v2: no "new" badge, no arrow disc, no rule: title, one line, the price. */}
            <div className="mt-auto w-full p-6 text-white sm:p-7 max-sm:order-1 max-sm:mt-0 max-sm:flex-1 max-sm:pb-5 max-sm:text-foreground">
              <h3 className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                {c.title}
              </h3>
              <p className="mt-2 max-w-sm text-sm text-white/90 text-pretty sm:text-base max-sm:text-muted-foreground">
                {c.subtitle}
              </p>
              <p className="mt-4 text-base text-white/90 max-sm:text-muted-foreground">
                {from}{" "}
                <span className="font-heading text-xl font-semibold tabular-nums text-white max-sm:text-foreground">
                  {c.minPrice} €
                </span>
              </p>
            </div>

            {/* Phone only: Apple's round chevron on the photo; the whole card is already the link. */}
            <span
              aria-hidden="true"
              className="absolute bottom-7 right-7 flex size-9 items-center justify-center rounded-full bg-foreground/80 text-background backdrop-blur-sm sm:hidden"
            >
              <ChevronRight className="size-5" />
            </span>
          </Link>
        ))}
      </div>
      <GalleryDots
        labels={ordered.map(c => c.title)}
        active={gallery.active}
        onSelect={gallery.goTo}
        progressMs={gallery.progressMs}
        onAdvance={gallery.advance}
      />
    </Sheet>
  );
}

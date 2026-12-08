import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import {
  GalleryDots,
  PHONE_ITEM,
  PHONE_SCROLLER,
  usePhoneGallery,
} from "@/components/ui/phone-gallery";
import { getBoatImage } from "@/utils/boatImages";
import { useTranslations } from "@/lib/translations";
import { useLanguage } from "@/hooks/use-language";
import { BOAT_DATA, isCaptainedBoat, type BoatData } from "@shared/boatData";
import { translateBoatText } from "@shared/boatTextTranslations";
import { BOAT_IMAGE_HEIGHT, BOAT_IMAGE_WIDTH } from "@shared/boatImages";
import type { Boat } from "@shared/schema";

/**
 * Titulín page: the boats the licence covers, as photo tiles (a snap gallery on phones).
 * Same source as the licensed category page: the live fleet from /api/boats (active, licence
 * required, no captained excursion) and the static catalogue until it answers or if it is empty.
 * Nothing about specs is typed here: capacity and engine come from the boat itself.
 */
export default function TitulinBoats() {
  const t = useTranslations();
  const { language, localizedPath } = useLanguage();
  const { data: boats } = useQuery<Boat[]>({ queryKey: ["/api/boats"] });

  const live = (boats ?? []).filter(b => b.isActive && b.requiresLicense && !isCaptainedBoat(b.id));
  const fallback = Object.values(BOAT_DATA).filter(
    b => b.subtitle.startsWith("Con licencia") && !isCaptainedBoat(b.id)
  );
  const source: Array<Boat | BoatData> = live.length > 0 ? live : fallback;

  const cards = source.map(b => {
    const specs = (b.specifications ?? {}) as { engine?: string; capacity?: string };
    const isDb = "isActive" in b;
    const capacity = isDb ? `${(b as Boat).capacity} ${t.boats.people}` : (specs.capacity ?? "");
    const gallery = isDb ? (b as Boat).imageGallery?.[0]?.trim() : undefined;
    const name = translateBoatText(b.name, language);
    return {
      id: b.id,
      name,
      meta: [capacity, specs.engine].filter(Boolean).join(" · "),
      image: getBoatImage(gallery || (isDb ? (b as Boat).imageUrl : null) || b.id),
      alt: `${name}, ${capacity}`,
    };
  });

  const gallery = usePhoneGallery(cards.length);

  return (
    <>
      <div
        ref={gallery.ref}
        onScroll={gallery.onScroll}
        className={`grid gap-4 sm:grid-cols-3 ${PHONE_SCROLLER}`}
      >
        {cards.map(c => (
          <Link
            key={c.id}
            href={localizedPath("boatDetail", c.id)}
            className={`group relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-2xl text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta sm:aspect-[4/5] sm:min-h-0 ${PHONE_ITEM}`}
            data-testid={`card-titulin-boat-${c.id}`}
          >
            <img
              src={c.image}
              alt={c.alt}
              width={BOAT_IMAGE_WIDTH}
              height={BOAT_IMAGE_HEIGHT}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 -z-10 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
            />
            <div
              className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
              aria-hidden="true"
            />
            <div className="flex items-end justify-between gap-3 p-5 sm:p-6">
              <div className="min-w-0">
                <h3 className="font-heading text-2xl font-semibold leading-tight tracking-tight text-balance [text-shadow:0_1px_12px_rgba(0,0,0,0.35)]">
                  {c.name}
                </h3>
                <p className="mt-1.5 text-[length:calc(15px_-_var(--fs-cut))] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]">
                  {c.meta}
                </p>
              </div>
              <ArrowRight
                className="h-5 w-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
          </Link>
        ))}
      </div>
      <GalleryDots
        labels={cards.map(c => c.name)}
        active={gallery.active}
        onSelect={gallery.goTo}
      />
    </>
  );
}

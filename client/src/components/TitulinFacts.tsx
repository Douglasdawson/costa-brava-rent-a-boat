import { Check } from "lucide-react";
import TitulinArt, { type ArtKind } from "@/components/TitulinIllustrations";
import {
  GalleryDots,
  PHONE_ITEM,
  PHONE_SCROLLER,
  usePhoneGallery,
} from "@/components/ui/phone-gallery";
import { cn } from "@/lib/utils";

/**
 * Titulín page, "what it is" section: a row of light cards (the Apple "why buy" gallery pattern).
 * Each card has the topic label and its message on top and a one-colour pictogram scene anchored at
 * the bottom (TitulinIllustrations). On phones it is a snap gallery with dots; from sm up a grid.
 * All copy comes from t.navigationLicensePage (bento figures + allows), nothing typed here.
 */
export interface FactCard {
  label: string;
  /** Figure cards: the number + unit is the headline and `headline` the sentence under it. */
  headline: string;
  /** Text card only: a line under the headline. */
  body?: string;
  /** Text card only: short checked lines under the headline (the Boat Club "what the fee covers"). */
  list?: string[];
  figure?: string;
  unit?: string;
  art: ArtKind;
}

export default function TitulinFacts({
  cards,
  cardClassName,
  columns = "sm:grid-cols-2 lg:grid-cols-3",
  autoplayMs,
  textHeadlineClassName,
  artClassName,
}: {
  cards: FactCard[];
  /** Extra classes for every card (the Boat Club tints them and makes them taller). */
  cardClassName?: string;
  columns?: string;
  /** Phones: the gallery advances by itself every this many ms (usePhoneGallery). */
  autoplayMs?: number;
  /** Overrides the size of the headline on text cards (the Boat Club sets it larger). */
  textHeadlineClassName?: string;
  /** Extra classes for the pictogram scene (the Boat Club makes it smaller on desktop). */
  artClassName?: string;
}) {
  const gallery = usePhoneGallery(cards.length, autoplayMs);
  if (cards.length === 0) return null;

  return (
    <>
      <div
        role="list"
        ref={gallery.ref}
        onScroll={gallery.onScroll}
        className={`grid gap-4 ${columns} ${PHONE_SCROLLER}`}
      >
        {cards.map((c, i) => (
          <div
            role="listitem"
            key={`${c.label}-${c.headline}`}
            className={cn(
              "relative isolate min-h-[27rem] overflow-hidden rounded-2xl bg-white p-6 dark:bg-card sm:min-h-[24rem] sm:p-7",
              PHONE_ITEM,
              cardClassName
            )}
          >
            {c.label && <h3 className="text-sm font-semibold text-muted-foreground">{c.label}</h3>}
            {c.figure ? (
              <>
                <p className="mt-2 flex flex-wrap items-baseline gap-x-2 font-heading font-semibold leading-none tracking-[-0.03em] text-foreground tabular-nums">
                  <span className="text-5xl">{c.figure}</span>
                  <span className="text-xl tracking-normal">{c.unit}</span>
                </p>
                <p className="-mt-1 max-w-[16rem] text-base leading-snug text-muted-foreground text-pretty">
                  {c.headline}
                </p>
              </>
            ) : (
              <p
                className={cn(
                  "mt-2 font-heading text-xl font-semibold leading-tight tracking-normal text-foreground text-balance",
                  // With a line of body under it, let the headline fill the card width instead of balancing narrow
                  c.body && "text-pretty",
                  textHeadlineClassName
                )}
              >
                {c.headline}
              </p>
            )}
            {!c.figure && c.body && (
              <p className="mt-3 max-w-[17rem] text-base leading-snug text-muted-foreground text-pretty">
                {c.body}
              </p>
            )}
            {!c.figure && c.list && (
              <ul className="mt-3 max-w-[17rem] space-y-2 text-[length:calc(15px_-_var(--fs-cut))] leading-snug text-foreground">
                {c.list.map(item => (
                  <li key={item} className="flex gap-2 text-pretty">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            )}
            <TitulinArt
              // Remounted when this tile becomes the playing one, so its drawing starts from the top
              key={`${i === gallery.active}-${gallery.progressMs ? 1 : 0}`}
              kind={c.art}
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[13.5rem] w-full text-primary",
                artClassName
              )}
            />
          </div>
        ))}
      </div>
      <GalleryDots
        labels={cards.map(c => c.headline)}
        active={gallery.active}
        onSelect={gallery.goTo}
        progressMs={gallery.progressMs}
        onAdvance={gallery.advance}
      />
    </>
  );
}

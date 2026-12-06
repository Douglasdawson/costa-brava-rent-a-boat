import TitulinArt, { type ArtKind } from "@/components/TitulinIllustrations";
import {
  GalleryDots,
  PHONE_ITEM,
  PHONE_SCROLLER,
  usePhoneGallery,
} from "@/components/ui/phone-gallery";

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
  figure?: string;
  unit?: string;
  art: ArtKind;
}

export default function TitulinFacts({ cards }: { cards: FactCard[] }) {
  const gallery = usePhoneGallery(cards.length);
  if (cards.length === 0) return null;

  return (
    <>
      <div
        role="list"
        ref={gallery.ref}
        onScroll={gallery.onScroll}
        className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${PHONE_SCROLLER}`}
      >
        {cards.map(c => (
          <div
            role="listitem"
            key={`${c.label}-${c.headline}`}
            className={`relative isolate min-h-[27rem] overflow-hidden rounded-2xl bg-white p-6 dark:bg-card sm:min-h-[24rem] sm:p-7 ${PHONE_ITEM}`}
          >
            <h3 className="text-sm font-semibold text-muted-foreground">{c.label}</h3>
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
              <p className="mt-2 font-heading text-xl font-semibold leading-tight tracking-normal text-foreground text-balance">
                {c.headline}
              </p>
            )}
            {!c.figure && c.body && (
              <p className="mt-3 max-w-[17rem] text-base leading-snug text-muted-foreground text-pretty">
                {c.body}
              </p>
            )}
            <TitulinArt
              kind={c.art}
              className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[13.5rem] w-full text-primary"
            />
          </div>
        ))}
      </div>
      <GalleryDots
        labels={cards.map(c => c.headline)}
        active={gallery.active}
        onSelect={gallery.goTo}
      />
    </>
  );
}

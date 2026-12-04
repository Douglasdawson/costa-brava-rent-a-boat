import { type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, Star } from "lucide-react";
import { HeroImage } from "@/components/HeroImage";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import {
  CtaSheet,
  FaqSheet,
  H2,
  MUTED_BG,
  NAVY,
  PageHero,
  Sheet as BaseSheet,
  SheetWrap as BaseSheetWrap,
  TONE_BG as PAGE_TONE_BG,
  splitSentences,
  type Tone as PageTone,
} from "@/components/page";
import { cn } from "@/lib/utils";
import {
  BUSINESS_RATING_STR,
  BUSINESS_REVIEW_COUNT_STR,
  GBP_PROFILE_URL,
} from "@shared/businessProfile";

/**
 * Adapter over `@/components/page` for the town landing pages (LocationTemplate + location-*.tsx).
 * Same names and signatures as before ("page" is the background tone, "ink" the footer tone); the
 * implementation lives in `components/page/`. Sheets here use `py-16 sm:py-24` inside a container.
 */

export { Rise, FactPanel, RelatedLinks } from "@/components/page";
export type { FactItem } from "@/components/page";

export type Tone = "page" | "muted" | "navy" | "ink";

const TO_PAGE: Record<Tone, PageTone> = {
  page: "background",
  muted: "muted",
  navy: "navy",
  ink: "footer",
};

/** Colour class of a tone, for the sections that are not rendered through <Sheet> (e.g. PopularBoatsSection). */
export const TONE_BG: Record<Tone, string> = {
  page: "bg-background",
  muted: MUTED_BG,
  navy: NAVY,
  ink: PAGE_TONE_BG.footer,
};

/** One sheet: wrapper in the colour of the next band + the rounded-bottom section. */
export function Sheet({
  tone,
  next,
  id,
  labelledBy,
  className,
  children,
}: {
  tone: Tone;
  next: Tone;
  id?: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <BaseSheet
      tone={TO_PAGE[tone]}
      next={TO_PAGE[next]}
      pad="lg"
      contained
      id={id}
      aria-labelledby={labelledBy}
      className={className}
    >
      {children}
    </BaseSheet>
  );
}

/** Rounds the bottom of an external section (PopularBoatsSection...) and wraps it in the next colour. */
export function SheetWrap({ next, children }: { next: Tone; children: ReactNode }) {
  return <BaseSheetWrap next={TO_PAGE[next]}>{children}</BaseSheetWrap>;
}

/** Section intro: one highlighted sentence, the rest smaller and muted. */
export function Lead({ text, className }: { text?: string; className?: string }) {
  if (!text) return null;
  const [lead, restList] = splitSentences(text);
  const rest = restList.join(" ");
  return (
    <div className={cn("max-w-xl", className)}>
      <p className="text-lg font-medium leading-snug text-foreground text-pretty sm:text-xl">
        {lead}
      </p>
      {rest && (
        <p className="mt-3 text-base leading-relaxed text-muted-foreground text-pretty">{rest}</p>
      )}
    </div>
  );
}

export function SectionTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className={H2}>
      {children}
    </h2>
  );
}

/** Photo with a gentle hover zoom, rounded like the cards. */
export function Photo({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <div className={cn("group/photo overflow-hidden rounded-2xl", className)}>
      <img
        src={src}
        alt={alt}
        width={800}
        height={600}
        loading="lazy"
        decoding="async"
        className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover/photo:scale-[1.03] lg:aspect-[4/5]"
      />
    </div>
  );
}

/** Photo-led hero sheet (or navy when the page has no photo): title, one line, a primary CTA, a ruled strip of facts. */
export function LocationHero({
  basePath,
  imageAlt,
  title,
  subtitle,
  facts,
  bookLabel,
  onBook,
  next = "page",
}: {
  basePath?: string;
  imageAlt?: string;
  title?: string;
  subtitle?: string;
  facts: Array<string | undefined>;
  bookLabel: string;
  onBook: () => void;
  next?: Tone;
}) {
  return (
    <PageHero
      variant="photo"
      layout="center"
      mediaMode="bare"
      minHeight="sm:min-h-[72svh]"
      factsVariant="rule"
      media={basePath ? <HeroImage basePath={basePath} alt={imageAlt ?? title ?? ""} /> : undefined}
      title={title}
      subtitle={subtitle}
      facts={facts}
      next={TO_PAGE[next]}
      actions={
        <>
          <InteractiveHoverButton
            tone="dark"
            onClick={onBook}
            className="min-h-12 w-full px-8 text-base dark:text-background sm:w-auto"
            data-testid="button-location-hero-book"
          >
            {bookLabel}
          </InteractiveHoverButton>
          <a
            href={GBP_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-white/70 bg-white/10 px-6 text-base font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/50 motion-reduce:transition-none sm:w-auto [@media(hover:hover)]:hover:bg-white/20"
            data-testid="link-location-hero-rating"
          >
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
            {BUSINESS_RATING_STR}/5 · {BUSINESS_REVIEW_COUNT_STR}+ · Google
          </a>
        </>
      }
    />
  );
}

/** Closing navy band: title, one line, one button. */
export function LocationCta({
  title,
  desc,
  buttonLabel,
  onClick,
  testId,
  secondary,
  next,
}: {
  title?: string;
  desc?: string;
  buttonLabel?: string;
  onClick: () => void;
  testId?: string;
  /** Optional second action as an outlined pill link. */
  secondary?: { label?: string; href: string };
  next: Tone;
}) {
  return (
    <CtaSheet
      title={title}
      text={desc}
      next={TO_PAGE[next]}
      pad="lg"
      actions={
        <>
          <InteractiveHoverButton
            tone="light"
            onClick={onClick}
            className="min-h-12 px-8 text-base"
            data-testid={testId}
          >
            {buttonLabel}
          </InteractiveHoverButton>
          {secondary && (
            <Link
              href={secondary.href}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-primary-foreground/40 px-6 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background motion-reduce:transition-none [@media(hover:hover)]:hover:bg-primary-foreground/10"
            >
              {secondary.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </>
      }
    />
  );
}

/** FAQ sheet: cta aside with the title + folded cards (none open by default), as the home. */
export function LocationFaq({
  id,
  title,
  items,
  next,
  tone = "page",
}: {
  id: string;
  /** Falls back to the shared "Preguntas frecuentes" string. */
  title?: string;
  items: Array<{ question: string; answer: string }>;
  next: Tone;
  tone?: Tone;
}) {
  return (
    <FaqSheet
      idPrefix={id}
      title={title}
      items={items}
      tone={TO_PAGE[tone]}
      next={TO_PAGE[next]}
      pad="lg"
    />
  );
}

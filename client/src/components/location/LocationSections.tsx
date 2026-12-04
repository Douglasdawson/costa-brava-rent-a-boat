import { Link } from "wouter";
import { ArrowRight, Star } from "lucide-react";
import { HeroImage } from "@/components/HeroImage";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import {
  CtaSheet,
  HERO_SECONDARY,
  NavyButton,
  PILL_ON_NAVY,
  PageHero,
  type Tone,
} from "@/components/page";
import {
  BUSINESS_RATING_STR,
  BUSINESS_REVIEW_COUNT_STR,
  GBP_PROFILE_URL,
} from "@shared/businessProfile";

/** Photo-led hero of a town landing (navy when there is no photo): title, one line, Book + Google rating, a ruled strip of facts. */
export function LocationHero({
  basePath,
  imageAlt,
  title,
  subtitle,
  facts,
  bookLabel,
  onBook,
  next = "background",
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
      factsVariant="rule"
      media={basePath ? <HeroImage basePath={basePath} alt={imageAlt ?? title ?? ""} /> : undefined}
      title={title}
      subtitle={subtitle}
      facts={facts}
      next={next}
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
            className={HERO_SECONDARY}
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

/** Closing navy band of a town landing: title, one line, one button and an optional outlined link. */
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
  secondary?: { label?: string; href: string };
  next: Tone;
}) {
  return (
    <CtaSheet
      title={title}
      text={desc}
      next={next}
      actions={
        <>
          <NavyButton onClick={onClick} data-testid={testId}>
            {buttonLabel}
          </NavyButton>
          {secondary && (
            <Link href={secondary.href} className={PILL_ON_NAVY}>
              {secondary.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </>
      }
    />
  );
}

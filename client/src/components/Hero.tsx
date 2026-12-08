import { ChevronRight } from "lucide-react";
import { InteractiveHoverButton } from "./ui/interactive-hover-button";
import { useTranslations } from "@/lib/translations";
import { useLanguage } from "@/hooks/use-language";
import { useBookingModal } from "@/hooks/bookingModalContext";
import { eraCopy } from "@shared/constants";

/**
 * Home hero (v2): one photograph, one headline, one action. The licence note, spec line,
 * trust strip and second button of v1 are gone: the rating moved to the figures band and
 * the titulin is a quiet text link. The h1 text is t.hero.title untouched (server/homeSsr.test.ts
 * pins it for the SSR body); only its scale changed.
 */
export default function Hero() {
  const t = useTranslations();
  const { localizedPath } = useLanguage();
  const { openBookingModal } = useBookingModal();

  return (
    <div className="bg-background">
      <div
        className="relative h-dvh overflow-hidden rounded-b-2xl squircle-b"
        id="home"
      >
        {/* Background Image - Responsive <picture>. Same files as v1: index.html preloads the AVIFs. */}
        <picture>
          <source
            media="(min-width: 768px)"
            type="image/avif"
            srcSet="/images/hero/hero-dive-desktop.avif"
          />
          <source
            media="(max-width: 767px)"
            type="image/avif"
            srcSet="/images/hero/hero-dive-mobile.avif"
          />
          <source
            media="(min-width: 768px)"
            type="image/webp"
            srcSet="/images/hero/hero-dive-desktop.webp"
          />
          <source
            media="(max-width: 767px)"
            type="image/webp"
            srcSet="/images/hero/hero-dive-mobile.webp"
          />
          <img
            src="/images/hero/hero-dive-mobile.webp"
            alt={t.hero.imageAlt}
            className="absolute inset-0 w-full h-full object-cover saturate-[1.05]"
            width={1920}
            height={1080}
            sizes="100vw"
            loading="eager"
            {...({ fetchpriority: "high" } as React.ImgHTMLAttributes<HTMLImageElement>)}
          />
        </picture>

        {/* One scrim: darker where the white copy sits (top) and under the action (bottom), clear in between. */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/5 to-black/55"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-screen-2xl flex-col justify-between px-5 pb-10 pt-28 text-center sm:px-8 sm:pb-14 lg:px-16 lg:pt-[clamp(9rem,20vh,14rem)]">
          <div className="mx-auto flex max-w-5xl flex-col items-center">
            <h1
              className="mb-5 font-heading font-semibold leading-[1.05] tracking-[-0.025em] text-primary-foreground text-balance animate-in slide-in-from-bottom-3 duration-700 motion-reduce:animate-none [html[data-hero-shell]_&]:animate-none [text-shadow:0_2px_28px_rgba(0,0,0,0.38)] hyphens-manual break-words text-[length:calc(clamp(2.25rem,5.2vw_+_0.5rem,4.25rem)_-_var(--fs-cut))] md:whitespace-pre-line md:text-[length:calc(clamp(1.75rem,3.9vw,3rem)_-_var(--fs-cut))]"
            >
              {t.hero.titleShort ? (
                <>
                  {/* Phone: the short two-line version is what you see; the full title stays as text for assistive tech and crawlers. */}
                  <span aria-hidden="true" className="whitespace-pre-line sm:hidden">
                    {t.hero.titleShort}
                  </span>
                  <span className="max-sm:sr-only">{t.hero.title}</span>
                </>
              ) : (
                t.hero.title
              )}
            </h1>

            {t.hero.summaryShort && (
              <p className="sr-only" data-testid="hero-summary-geo">
                {t.hero.summaryShort}
              </p>
            )}

            <p
              data-speakable
              className="max-w-3xl text-lg font-normal leading-snug text-primary-foreground/95 text-balance max-sm:text-[length:calc(clamp(14px,4.2vw,18px)_-_var(--fs-cut))] sm:text-xl [text-shadow:0_1px_16px_rgba(0,0,0,0.4)]"
            >
              {/* Phones: two short lines that never wrap, so it is always two lines (subtitleShort, per locale). */}
              {t.hero.subtitleShort ? (
                <>
                  <span className="sm:hidden">
                    {t.hero.subtitleShort.split("\n").map(line => (
                      <span key={line} className="block whitespace-nowrap">
                        {line}
                      </span>
                    ))}
                  </span>
                  <span className="max-sm:hidden">{t.hero.subtitleLine1}</span>
                </>
              ) : (
                t.hero.subtitleLine1
              )}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-8 sm:gap-3">
              <InteractiveHoverButton
                tone="dark"
                onClick={() => openBookingModal()}
                className="min-h-11 px-4 py-2 text-sm font-medium sm:min-h-12 sm:px-10 sm:py-3 sm:text-lg lg:min-h-9 lg:px-7 lg:py-1.5 lg:text-sm"
                data-testid="button-hero-cta"
              >
                {t.hero.findYourBoatShort ? (
                <>
                  <span className="sm:hidden">{t.hero.findYourBoatShort}</span>
                  <span className="max-sm:hidden">{t.hero.findYourBoat}</span>
                </>
              ) : (
                t.hero.findYourBoat
              )}
              </InteractiveHoverButton>
              <a
                href={localizedPath("navigationLicense")}
                className="inline-flex min-h-11 items-center justify-center gap-1 whitespace-nowrap rounded-[calc(14.67px*var(--rs,1))] border border-white/70 bg-white/10 px-4 py-2 text-sm font-medium text-primary-foreground backdrop-blur-sm transition-colors hover:bg-white/20 sm:min-h-12 sm:px-8 sm:py-3 sm:text-lg lg:min-h-9 lg:px-5 lg:py-1.5 lg:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40"
                data-testid="button-hero-titulin"
              >
                {t.hero.ctaTitulinShort ? (
                  <>
                    <span className="sm:hidden">{t.hero.ctaTitulinShort}</span>
                    <span className="max-sm:hidden">{t.hero.ctaTitulin}</span>
                  </>
                ) : (
                  t.hero.ctaTitulin
                )}
                <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

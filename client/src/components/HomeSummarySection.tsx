import { Sheet } from "@/components/page";
import { useTranslations } from "@/lib/translations";
import { eraCopy } from "@shared/constants";

/**
 * Visible "at a glance" band on the home. It is the same sentence the crawler-facing SSR fallback
 * serves (hero.summaryGeo, via seoInjector), so people, AI engines and non-JS bots read one text.
 * It replaced a ~130-word screen-reader-only paragraph in the hero.
 */
export default function HomeSummarySection() {
  const t = useTranslations();
  const text = eraCopy(t.hero.summaryGeo, t.hero.summaryGeoPostEra ?? t.hero.summaryGeo);
  if (!text || !t.hero.summaryTitle) return null;

  return (
    <Sheet tone="background" next="background" pad="md" aria-labelledby="home-summary-title" contained>
      <div className="mx-auto max-w-3xl max-sm:text-center">
        <h2
          id="home-summary-title"
          className="font-heading text-h2 font-semibold tracking-tight text-foreground text-balance"
        >
          {t.hero.summaryTitle}
        </h2>
        <p
          className="mt-4 text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg"
          data-testid="home-summary"
        >
          {text}
        </p>
      </div>
    </Sheet>
  );
}

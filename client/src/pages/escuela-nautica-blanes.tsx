import { useEffect } from "react";
import { Link } from "wouter";
import { SEO } from "@/components/SEO";
import { SchoolWaitlistForm } from "@/components/SchoolWaitlistForm";
import NotFound from "@/pages/not-found";
import {
  Callout,
  DefList,
  FaqSheet,
  H2,
  NavyButton,
  ON_NAVY_SOFT,
  PANEL_ON_NAVY,
  PILL_LINK,
  PageHero,
  PageShell,
  Rise,
  Sheet,
  StepList,
} from "@/components/page";
import { useLanguage } from "@/hooks/use-language";
import { cn } from "@/lib/utils";
import { BASE_DOMAIN } from "@/utils/seo-config";
import {
  escolaNauticaHubCopy,
  schoolHubJsonLd,
  ESCOLA_NAUTICA_HUB_LANGS,
} from "@shared/escolaNauticaHub";
import { SCHOOL_HUB_WAITLIST_ANCHOR } from "@shared/escolaNauticaLinks";
import { getLocalizedPath, getSchoolHubPath, isSchoolHubLang } from "@shared/i18n-routes";
import { HREFLANG_CODES } from "@shared/seoConstants";

/**
 * Hub of Escola Nàutica Blanes: the course page of the school inside this site (es/ca/en only; in the
 * other five languages the route is a 404, see PageResolver in App.tsx and shared/i18n-routes.ts).
 *
 * All copy, the SSR meta, the crawler body and the JSON-LD come from shared/escolaNauticaHub.ts, so the
 * server and this page cannot drift. The school is NOT authorised yet: the copy is future tense with its
 * status first, there is no date, price or seat, and the only action is the waiting list (the form at the
 * foot, #lista-de-espera). Layout follows the page kit: navy hero (no photo exists of the school yet),
 * status, the course as a real sequence, requirements and what the licence allows, folded FAQ, form band.
 */
export default function EscuelaNauticaBlanesPage() {
  const { language, localizedPath } = useLanguage();

  // Arriving from the pillar with #lista-de-espera: the lazy chunk mounts after the browser looked for
  // the anchor, so scroll to it here (CSS scroll-behavior already honours prefers-reduced-motion).
  useEffect(() => {
    if (window.location.hash === `#${SCHOOL_HUB_WAITLIST_ANCHOR}`) {
      requestAnimationFrame(() =>
        document.getElementById(SCHOOL_HUB_WAITLIST_ANCHOR)?.scrollIntoView()
      );
    }
  }, []);

  const c = escolaNauticaHubCopy(language);
  const hubPath = getSchoolHubPath(language);
  if (!c || !hubPath || !isSchoolHubLang(language)) return <NotFound />;

  // Explicit hreflang: the auto-generated one would advertise all 8 languages.
  const hreflang = [
    ...ESCOLA_NAUTICA_HUB_LANGS.map(l => ({
      lang: HREFLANG_CODES[l],
      url: `${BASE_DOMAIN}${getSchoolHubPath(l)}`,
    })),
    { lang: "x-default", url: `${BASE_DOMAIN}${getSchoolHubPath("es")}` },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": schoolHubJsonLd(language, BASE_DOMAIN),
  };

  return (
    <PageShell
      seo={
        <SEO
          title={c.seoTitle}
          description={c.seoDescription}
          canonical={`${BASE_DOMAIN}${hubPath}`}
          hreflang={hreflang}
          jsonLd={jsonLd}
        />
      }
    >
      {/* HERO: the status first (it is the first thing the subtitle says), one action, the licence's limits */}
      <PageHero
        variant="navy"
        size="h1"
        title={c.hero.title}
        subtitle={c.hero.subtitle}
        facts={c.facts}
        next="background"
      >
        <div className="mt-8 flex justify-center">
          <NavyButton href={`#${SCHOOL_HUB_WAITLIST_ANCHOR}`} data-testid="cta-hero-school">
            {c.hero.cta}
          </NavyButton>
        </div>
      </PageHero>

      {/* WHERE THE SCHOOL STANDS: who is behind it, in plain words */}
      <Sheet tone="background" next="muted" contained aria-labelledby="school-status-title">
        <Rise className="max-w-3xl">
          <h2 id="school-status-title" className={H2}>
            {c.status.title}
          </h2>
          <Callout className="mt-6">{c.status.callout}</Callout>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
            {c.status.body}
          </p>
        </Rise>
      </Sheet>

      {/* THE COURSE: a real sequence (theory, practice, licence), so the numbers carry information */}
      <Sheet tone="muted" next="background" contained aria-labelledby="school-course-title">
        <div className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <Rise>
            <h2 id="school-course-title" className={H2}>
              {c.course.title}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
              {c.course.intro}
            </p>
          </Rise>
          <Rise>
            <StepList steps={c.course.steps} />
          </Rise>
        </div>
      </Sheet>

      {/* WHAT YOU NEED + WHAT THE LICENCE ALLOWS (links to the pillar for the full explanation) */}
      <Sheet tone="background" next="muted" contained aria-labelledby="school-req-title">
        <div className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <Rise>
            <h2 id="school-req-title" className={H2}>
              {c.requirements.title}
            </h2>
          </Rise>
          <Rise>
            <DefList items={c.requirements.items} />
          </Rise>
        </div>
        <div className="mt-14 grid gap-8 sm:mt-20 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <Rise>
            <h2 id="school-allows-title" className={H2}>
              {c.allows.title}
            </h2>
          </Rise>
          <Rise>
            <p className="text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
              {c.allows.body}
            </p>
            <Link
              href={getLocalizedPath("navigationLicense", language)}
              className={cn(PILL_LINK, "mt-6")}
              data-testid="link-school-pillar"
            >
              {c.allows.pillarLink}
            </Link>
          </Rise>
        </div>
      </Sheet>

      {/* FAQ: born folded, the answers stay in the DOM (and in the FAQPage JSON-LD) */}
      <FaqSheet
        items={c.faq.map(f => ({ question: f.q, answer: f.a }))}
        idPrefix="school"
        title={c.faqTitle}
        tone="muted"
        next="navy"
      />

      {/* THE ONLY ACTION: the waiting list. Nothing is sold, so there is no price, no seat and no payment. */}
      <Sheet
        id={SCHOOL_HUB_WAITLIST_ANCHOR}
        tone="navy"
        next="footer"
        contained
        aria-labelledby="school-form-title"
      >
        <div className="grid items-start gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
          <Rise x={-24} y={0}>
            <h2 id="school-form-title" className={H2}>
              {c.form.title}
            </h2>
            <p
              className={cn(
                "mt-5 max-w-md text-base leading-relaxed text-pretty sm:text-lg",
                ON_NAVY_SOFT
              )}
            >
              {c.form.intro}
            </p>
          </Rise>
          <Rise>
            <div className={cn(PANEL_ON_NAVY, "p-6 sm:p-8")}>
              <SchoolWaitlistForm
                copy={c.form}
                language={language}
                privacyHref={localizedPath("privacyPolicy")}
              />
            </div>
          </Rise>
        </div>
      </Sheet>
    </PageShell>
  );
}

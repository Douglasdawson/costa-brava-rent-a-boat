import { Link } from "wouter";
import { SEO } from "@/components/SEO";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import TitulinPathsBento from "@/components/TitulinPathsBento";
import TitulinFacts, { type FactCard } from "@/components/TitulinFacts";
import TitulinBoats from "@/components/TitulinBoats";
import {
  FaqSheet,
  H2,
  Lead,
  ON_NAVY_SOFT,
  PANEL_ON_NAVY,
  PageHero,
  PageShell,
  Rise,
  Sheet,
  splitSentences,
} from "@/components/page";
import { useLanguage } from "@/hooks/use-language";
import { useTranslations } from "@/lib/translations";
import { generateHreflangLinks, generateCanonicalUrl, BASE_DOMAIN } from "@/utils/seo-config";
import { generateBreadcrumbSchema, generateFAQSchema } from "@/utils/seo-schemas";
import { getLocalizedPath } from "@shared/i18n-routes";
import { escolaNauticaHandoff, escolaNauticaHubLinks } from "@shared/escolaNauticaLinks";
import { SCHOOL_GUIDES_HEADING, isSchoolGuideLang, schoolGuideLinks } from "@shared/schoolGuides";

const WHATSAPP_NUMBER = "34611500372";

// Same primary button as the home hero (components/Hero.tsx).
const HERO_PRIMARY =
  "min-h-11 px-4 py-2 text-sm font-medium sm:min-h-12 sm:px-10 sm:py-3 sm:text-lg lg:min-h-9 lg:px-7 lg:py-1.5 lg:text-sm";

// The licence name must never split across lines (hero h1); es/en/fr/de/nl/it/ru share it, ca spells it differently.
const LICENCE_NAME = /(Licencia de Navegación|Llicència de Navegació)/;

function HeroTitle({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <>
      {text.split(LICENCE_NAME).map((part, i) =>
        i % 2 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </>
  );
}

/**
 * Pillar page for the Licencia de Navegación (titulín): what it is, what it
 * allows, how to get it, and why it matters from 2026-10-01 (RD 1188/2025
 * requires every rental customer to hold a nautical title).
 *
 * Since the 2026-08 pivot this page sells the titulín + rental pack: we arrange
 * the course and combine it with the first rental. No price is published yet
 * (the nautical school side is still pre-launch), so every CTA routes to
 * WhatsApp for a quote. Add the price here when it is closed.
 *
 * Layout follows the home, top to bottom: photo hero, the three-tile bento, the definition
 * with the facts, the navy band (new rule + course rail), the boats the licence covers, the
 * captained alternative, the FAQ and the closing contact. Each band is a stacked sheet wrapped
 * in the colour of the next one so its rounded corners reveal it; tones alternate so no two
 * neighbours share one.
 */
/** Phones: only the first sentence (the point); sm and up: the full lead with its detail. */
function PhoneLead({ text, className }: { text?: string; className?: string }) {
  const [first] = splitSentences(text);
  return (
    <>
      <p
        className={`text-lg font-medium leading-snug text-foreground text-pretty sm:hidden ${className ?? ""}`}
      >
        {first}
      </p>
      <Lead text={text} className={`max-sm:hidden ${className ?? ""}`} />
    </>
  );
}

export default function NavigationLicensePage() {
  const { language } = useLanguage();
  const t = useTranslations();
  const p = t.navigationLicensePage;
  const b = p?.bento;

  const hreflangLinks = generateHreflangLinks("navigationLicense");
  const canonical = generateCanonicalUrl("navigationLicense", language);
  const licensedFleetPath = getLocalizedPath("categoryLicensed", language);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(p?.whatsappMessage || "")}`;
  // null fuera de es/ca/en: la escuela hermana existe solo en castellano. Es un enlace
  // SECUNDARIO (no vende: aun no esta autorizada); el CTA principal es reservar o ver las
  // lanchas con licencia. Fuera de esos 3 idiomas el secundario es el WhatsApp.
  const school = escolaNauticaHandoff(language, "titulin-course");
  // The course intent lives in the hub inside this site (same es/ca/en gate), so both links stay internal.
  const schoolHub = escolaNauticaHubLinks(language);

  const heroImage = "/images/escuela-nautica-blanes-timon.webp";
  // The hero covers a 3x phone screen (about 1170x2530 px): same photo upscaled to 1620 px wide so it does not blur.
  const heroImageHd = "/images/escuela-nautica-blanes-timon-hd.webp";

  const figures = b
    ? [
        {
          label: b.durationLabel,
          figure: b.durationFigure,
          unit: b.durationUnit,
          note: b.durationNote,
        },
        { label: b.examLabel, figure: b.examFigure, unit: b.examUnit, note: b.examNote },
        { label: b.rangeLabel, figure: b.rangeFigure, unit: b.rangeUnit, note: b.rangeNote },
        { label: b.lengthLabel, figure: b.lengthFigure, unit: b.lengthUnit, note: b.lengthNote },
      ]
    : [];

  // What the licence lets you do and where it stops. The course and the exam are already told in the
  // three-step bento above, so only the range and length figures stay (items 0 and 1 of allows).
  const factCards: FactCard[] = [
    ...figures.slice(2).map((f, i) => ({
      label: f.label,
      headline: f.note,
      figure: f.figure,
      unit: f.unit,
      art: (["range", "length"] as const)[i],
    })),
    ...(p?.allows?.items || []).slice(2, 4).map((text, i) => ({
      // the daylight card says when you can sail; the jet-ski one is the generic "what else"
      label: (i === 0 && p?.allows?.daylightLabel) || p?.allows?.title || "",
      headline: text,
      art: (["daylight", "jetski"] as const)[i],
    })),
    ...(p?.allows?.limits
      ? [
          {
            label: p.allows.limits.label,
            headline: p.allows.limits.title,
            body: p.allows.limits.body,
            art: "night" as const,
          },
        ]
      : []),
  ];

  const faq = p?.faq || [];
  const jsonLd = [
    generateBreadcrumbSchema([
      { name: t.nav.home, url: generateCanonicalUrl("home", language) },
      { name: p?.navLabel || "Titulín", url: canonical },
    ]),
    generateFAQSchema(faq.map(f => ({ question: f.q, answer: f.a }))),
  ];

  return (
    <PageShell
      seo={
        <SEO
          title={p?.seoTitle || p?.hero?.title || "Licencia de Navegación (Titulín)"}
          description={p?.seoDescription || p?.hero?.subtitle || ""}
          keywords={p?.navLabel}
          canonical={canonical}
          ogImage={`${BASE_DOMAIN}${heroImage}`}
          hreflang={hreflangLinks}
          jsonLd={jsonLd}
        />
      }
    >
      {/* HERO: same structure as the home hero (copy centred at the top, primary + glass secondary) */}
      <PageHero
        variant="photo"
        layout="top"
        next="background"
        media={
          <>
            <img
              src={heroImageHd}
              alt={p?.hero?.title || "Licencia de Navegación en Blanes"}
              width={1620}
              height={2604}
              decoding="async"
              draggable={false}
              style={{ objectPosition: "50% 75%" }}
            />
            {/* Phones: the photo fades into white at the top (plain vertical gradient, no blur), so the navy copy
                reads clean and the sheet flows out of the white navbar. */}
            <div
              className="absolute inset-x-0 top-0 h-[62%] bg-gradient-to-b from-white via-white/85 to-transparent sm:hidden"
              aria-hidden="true"
            />
          </>
        }
        title={<HeroTitle text={p?.hero?.title} />}
        // Phones: the licence name (about 11.5em wide) stays on one line, so the h1 scales with the viewport.
        titleClassName="max-sm:text-[calc((100vw-2.5rem)/12)] max-sm:text-primary max-sm:[text-shadow:none] leading-[1.05]"
        scrimClassName="max-sm:hidden"
        subtitle={
          <span className="max-sm:text-primary max-sm:[text-shadow:none]">{p?.hero?.subtitle}</span>
        }
        actions={
          /* One action. es/ca/en: the waiting-list form of the school's hub (#lista-de-espera).
             Other languages have no school: the boats the licence covers. */
          school && schoolHub ? (
            <InteractiveHoverButton
              tone="dark"
              as={Link}
              href={schoolHub.waitlistUrl}
              className={HERO_PRIMARY}
              data-testid="cta-hero-titulin"
            >
              {school.waitlistCta}
            </InteractiveHoverButton>
          ) : (
            <InteractiveHoverButton
              tone="dark"
              as={Link}
              href={licensedFleetPath}
              className={HERO_PRIMARY}
              data-testid="cta-hero-titulin"
            >
              {p?.fleet?.cta}
            </InteractiveHoverButton>
          )
        }
      />

      {/* THREE WAYS IN: the home's bento (fleet and course scroll down this page, captained leaves) */}
      <TitulinPathsBento />

      {/* WHAT IT IS: header + a gallery of cards (the course, the exam, the range, the length, what else it allows) */}
      <Sheet tone="muted" next="navy" contained aria-labelledby="titulin-what-title">
        <Rise className="max-w-3xl">
          <h2 id="titulin-what-title" className={H2}>
            {p?.whatIs?.title}
          </h2>
          <PhoneLead text={p?.whatIs?.body} className="mt-5" />
        </Rise>

        <Rise className="mt-10 sm:mt-14">
          <TitulinFacts cards={factCards} />
          {b && (
            <p className="mt-8 text-center text-base font-medium text-foreground">
              {b.validStatement} · {b.expiryStatement}
            </p>
          )}
        </Rise>
      </Sheet>

      {/* NEW RULE (RD 1188/2025): navy band, the note as its own light panel. The course steps live in the
          bento under the hero. */}
      <Sheet
        tone="navy"
        next="background"
        contained
        className="overflow-x-clip"
        aria-labelledby="titulin-rule-title"
      >
        <div className="grid items-center gap-10 lg:grid-cols-[6fr_5fr] lg:gap-16">
          <Rise x={-24} y={0}>
            <h2 id="titulin-rule-title" className={H2}>
              {p?.newRule?.title}
            </h2>
            <p
              className={`mt-5 max-w-xl text-base leading-relaxed text-pretty max-sm:hidden sm:text-lg ${ON_NAVY_SOFT}`}
            >
              {p?.newRule?.body}
            </p>
          </Rise>
          <Rise x={24} y={0} delay={0.1}>
            <p
              className={`${PANEL_ON_NAVY} p-6 text-base font-medium leading-relaxed text-pretty sm:p-8 sm:text-lg`}
            >
              {p?.newRule?.note}
            </p>
          </Rise>
        </div>
      </Sheet>

      {/* THE BOATS THE LICENCE COVERS: live fleet, photo tiles (a snap gallery on phones) */}
      <Sheet
        tone="background"
        next="background"
        contained
        id="titulin-flota"
        className="scroll-mt-24 max-sm:pb-[2.4rem]"
        aria-labelledby="titulin-fleet-title"
      >
        <div className="grid gap-6 lg:grid-cols-[5fr_6fr] lg:items-end lg:gap-16">
          <Rise>
            <h2 id="titulin-fleet-title" className={H2}>
              {p?.fleet?.title}
            </h2>
          </Rise>
          <Rise delay={0.1}>
            <PhoneLead text={p?.fleet?.body} />
          </Rise>
        </div>
        <Rise className="mt-10 sm:mt-14">
          <TitulinBoats />
        </Rise>
      </Sheet>

      {/* FAQ: navy aside + folded cards, as the home (born folded, answers stay in the DOM) */}
      <FaqSheet
        items={faq.map(f => ({ question: f.q, answer: f.a }))}
        idPrefix="titulin"
        ctaClassName="max-sm:min-h-11 max-sm:gap-1 max-sm:rounded-[22px] max-sm:px-4 max-sm:py-2"
        subtitleClassName="max-sm:max-w-none max-sm:[text-wrap:wrap]"
        questionClassName="max-sm:[text-wrap:wrap]"
        sheetClassName="max-sm:relative max-sm:z-10 max-sm:rounded-b-[40px] max-sm:[--sq:2.5rem] max-sm:shadow-[0_18px_24px_-18px_rgb(15_23_42/0.28)]"
        title={p?.faqTitle}
        tone="background"
        next="muted"
      />

      {/* FINAL CTA: closes over the footer colour; the school is a text link, not a second button */}
      <Sheet tone="muted" next="footer" contained aria-labelledby="titulin-final-title">
        <Rise className="text-center">
          <h2 id="titulin-final-title" className={`${H2} xl:whitespace-nowrap`}>
            {p?.ctaTitle}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty max-sm:hidden sm:text-lg">
            {p?.ctaText}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <InteractiveHoverButton
              tone="dark"
              href={whatsappUrl}
              target="_blank"
              rel="noopener"
              className="min-h-11 px-4 py-2 text-sm sm:min-h-12 sm:px-8 sm:py-2.5 sm:text-base"
              data-testid="cta-final-titulin"
            >
              {p?.ctaButton}
            </InteractiveHoverButton>
            {school && schoolHub && (
              <Link
                href={schoolHub.url}
                className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 motion-reduce:transition-none"
                data-testid="link-final-titulin-school"
              >
                {school.cta}
              </Link>
            )}
          </div>
          {isSchoolGuideLang(language) && (
            <nav aria-labelledby="titulin-guides-title" className="mx-auto mt-12 max-w-2xl text-left">
              <h3 id="titulin-guides-title" className="font-heading text-lg font-semibold text-foreground">
                {SCHOOL_GUIDES_HEADING[language]}
              </h3>
              <ul className="mt-3 divide-y divide-border border-y border-border">
                {schoolGuideLinks(language).map(g => (
                  <li key={g.slug}>
                    <Link
                      href={g.href}
                      className="block min-h-11 py-3 text-base text-foreground underline-offset-4 hover:underline"
                      data-testid={`link-titulin-guide-${g.slug}`}
                    >
                      {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </Rise>
      </Sheet>
    </PageShell>
  );
}

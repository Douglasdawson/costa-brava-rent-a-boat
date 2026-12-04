import { Link } from "wouter";
import { ExternalLink, GraduationCap } from "lucide-react";
import { SiWhatsapp } from "@/components/icons/BrandIcons";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { CourseRail } from "@/components/TitulinSection";
import TitulinFactsBento from "@/components/TitulinFactsBento";
import {
  FaqSheet,
  H2,
  ON_NAVY_SOFT,
  PANEL_ON_NAVY,
  PageHero,
  Rise,
  Sheet,
  TONE_BG,
} from "@/components/page";
import { useLanguage } from "@/hooks/use-language";
import { useTranslations } from "@/lib/translations";
import { generateHreflangLinks, generateCanonicalUrl, BASE_DOMAIN } from "@/utils/seo-config";
import { generateBreadcrumbSchema, generateFAQSchema } from "@/utils/seo-schemas";
import { getLocalizedPath } from "@shared/i18n-routes";
import { escolaNauticaHandoff } from "@shared/escolaNauticaLinks";
import { useBookingModal } from "@/hooks/bookingModalContext";
import { MobileStickyBar } from "@/components/MobileStickyBar";

const WHATSAPP_NUMBER = "34611500372";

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
 * Layout follows the home: stacked sheets with rounded bottom corners, each wrapped
 * in the colour of the next band so the corner reveals it; navy band for the course.
 */
export default function NavigationLicensePage() {
  const { language } = useLanguage();
  const t = useTranslations();
  const { openBookingModal } = useBookingModal();
  const p = t.navigationLicensePage;

  const hreflangLinks = generateHreflangLinks("navigationLicense");
  const canonical = generateCanonicalUrl("navigationLicense", language);
  const licensedFleetPath = getLocalizedPath("categoryLicensed", language);
  const captainedPath = getLocalizedPath("categoryCaptained", language);
  const boatClubPath = getLocalizedPath("boatClub", language);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(p?.whatsappMessage || "")}`;
  // null fuera de es/ca/en: la escuela hermana existe solo en castellano. Es un enlace
  // SECUNDARIO (no vende: aun no esta autorizada); el CTA principal es reservar o ver las
  // lanchas con licencia. Fuera de esos 3 idiomas el secundario es el WhatsApp.
  const school = escolaNauticaHandoff(language, "titulin-course");
  const secondaryHref = school ? school.url : whatsappUrl;
  const secondaryLabel = school ? school.cta : p?.ctaButton;
  const SecondaryIcon = school ? ExternalLink : SiWhatsapp;

  const heroImage =
    "/images/boats/trimarchi/alquiler-barco-trimarchi-57s-rent-a-boat-costa-brava-blanes-pareja-navegando.webp";
  const fleetImage =
    "/images/alquiler-barco-trimarchi-57s-rent-a-boat-costa-brava-blanes-amigos-snorkel.webp";

  const [whatIsLead = "", ...whatIsFacts] = (p?.whatIs?.body || "")
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  const faq = p?.faq || [];
  const jsonLd = [
    generateBreadcrumbSchema([
      { name: t.nav.home, url: generateCanonicalUrl("home", language) },
      { name: p?.navLabel || "Titulín", url: canonical },
    ]),
    generateFAQSchema(faq.map(f => ({ question: f.q, answer: f.a }))),
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={p?.seoTitle || p?.hero?.title || "Licencia de Navegación (Titulín)"}
        description={p?.seoDescription || p?.hero?.subtitle || ""}
        keywords={p?.navLabel}
        canonical={canonical}
        ogImage={`${BASE_DOMAIN}${heroImage}`}
        hreflang={hreflangLinks}
        jsonLd={jsonLd}
      />
      <Navigation />
      <main id="main-content">
        {/* HERO: photo sheet over the navy rule band */}
        <PageHero
          variant="photo"
          next="navy"
          media={
            <img
              src={heroImage}
              alt={p?.hero?.title || "Licencia de Navegación en Blanes"}
              width={1180}
              height={750}
              decoding="async"
              draggable={false}
            />
          }
          title={p?.hero?.title}
          subtitle={p?.hero?.subtitle}
          actions={
            <>
              <InteractiveHoverButton
                tone="dark"
                as={Link}
                href={licensedFleetPath}
                className="min-h-12 w-full px-8 text-base sm:w-auto"
                data-testid="cta-hero-titulin"
              >
                {p?.fleet?.cta}
              </InteractiveHoverButton>
              <a
                href={secondaryHref}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-white/70 bg-white/10 px-6 text-base font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/50 motion-reduce:transition-none sm:w-auto"
                data-testid="link-hero-titulin-secondary"
              >
                {secondaryLabel}
                <SecondaryIcon className="h-4 w-4" aria-hidden="true" />
              </a>
            </>
          }
          facts={p?.chips}
        />

        {/* NEW RULE (RD 1188/2025): navy band, the note as its own light panel */}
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
                className={`mt-5 max-w-xl text-base leading-relaxed text-pretty sm:text-lg ${ON_NAVY_SOFT}`}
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

        {/* WHAT IT IS + WHAT IT ALLOWS: one bento group (facts at a glance), definition in the heading band */}
        <Sheet tone="muted" next="navy" className="bg-muted" aria-labelledby="titulin-what-title">
          <div className="container mx-auto max-w-6xl px-4">
            <Rise>
              <h2 id="titulin-what-title" className={H2}>
                {p?.whatIs?.title}
              </h2>
              <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-muted-foreground text-pretty">
                {whatIsLead}
              </p>
            </Rise>
          </div>
          <TitulinFactsBento fleetHref={licensedFleetPath} />
          <div className="container mx-auto mt-8 max-w-6xl px-4">
            <h3 className="font-heading text-xl font-semibold tracking-tight">
              {p?.allows?.title}
            </h3>
            <ul className="mt-3 grid max-w-4xl gap-x-10 gap-y-2 text-base text-foreground sm:grid-cols-2">
              {(p?.allows?.items || []).map(item => (
                <li key={item} className="border-b border-border py-2 text-pretty">
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
              {whatIsFacts.join(" ")} {p?.allows?.note}
            </p>
          </div>
        </Sheet>

        {/* COURSE: the same scroll-driven rail as the home (a real sequence: theory, practice, licence) */}
        <Sheet tone="navy" next="muted" contained aria-labelledby="titulin-course-title">
          <div className="grid gap-12 lg:grid-cols-[6fr_5fr] lg:items-center lg:gap-20">
            <Rise>
              <h2 id="titulin-course-title" className={H2}>
                {p?.course?.title}
              </h2>
              <p
                className={`mt-5 max-w-xl text-base leading-relaxed text-pretty sm:text-lg ${ON_NAVY_SOFT}`}
              >
                {p?.course?.note}
              </p>
            </Rise>
            {p?.course?.steps && <CourseRail steps={p.course.steps} />}
          </div>

          {school && (
            <Rise
              className={`${PANEL_ON_NAVY} mt-14 grid gap-6 p-6 sm:mt-16 sm:p-8 md:grid-cols-[1fr_auto] md:items-center md:gap-10`}
            >
              {/* Aqui el WhatsApp, no la escuela: los CTA grandes ya llevan alli, y este
                bloque es justo el que explica que hacer si necesitas el titulo antes de
                que la escuela abra. Sin el, la pagina se queda sin via de contacto. */}
              <div className="max-w-2xl">
                <h3 className="font-heading text-xl font-semibold tracking-tight text-balance sm:text-2xl">
                  {school.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground text-pretty">
                  {school.body}
                </p>
              </div>
              <InteractiveHoverButton
                tone="dark"
                href={whatsappUrl}
                target="_blank"
                rel="noopener"
                className="min-h-12 px-7 text-base"
                data-testid="link-titulin-whatsapp"
              >
                {p?.ctaButton}
              </InteractiveHoverButton>
            </Rise>
          )}
        </Sheet>

        {/* FLEET BRIDGE */}
        <Sheet
          tone="muted"
          next="background"
          contained
          className="overflow-x-clip"
          aria-labelledby="titulin-fleet-title"
        >
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Rise x={-24} y={0}>
              <div className="group/photo overflow-hidden rounded-2xl">
                <img
                  src={fleetImage}
                  alt={p?.fleet?.title || "Trimarchi 57S en la Costa Brava"}
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover/photo:scale-[1.03]"
                />
              </div>
            </Rise>
            <Rise x={24} y={0} delay={0.1}>
              <h2 id="titulin-fleet-title" className={H2}>
                {p?.fleet?.title}
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
                {p?.fleet?.body}
              </p>
              <InteractiveHoverButton
                tone="dark"
                as={Link}
                href={licensedFleetPath}
                className="mt-8 min-h-12 px-7 text-base"
              >
                {p?.fleet?.cta}
              </InteractiveHoverButton>
              {p?.boatClub && (
                <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground text-pretty">
                  {p.boatClub.text}{" "}
                  <Link
                    href={boatClubPath}
                    className="font-medium text-foreground underline underline-offset-4"
                    data-testid="link-titulin-boat-club"
                  >
                    {p.boatClub.cta}
                  </Link>
                </p>
              )}
            </Rise>
          </div>
        </Sheet>

        {/* FAQ: navy aside + folded cards, as the home (born folded, answers stay in the DOM) */}
        <FaqSheet
          items={faq.map(f => ({ question: f.q, answer: f.a }))}
          idPrefix="titulin"
          title={p?.faqTitle}
          tone="background"
          next="muted"
        />

        {/* NO-LICENCE ALTERNATIVE (captained excursion) */}
        <Sheet tone="muted" next="background" contained aria-labelledby="titulin-alt-title">
          <Rise className="grid gap-6 rounded-2xl border border-border bg-card p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
            <div className="max-w-2xl">
              <h2
                id="titulin-alt-title"
                className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
              >
                {p?.alternative?.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
                {p?.alternative?.body}
              </p>
            </div>
            <InteractiveHoverButton
              tone="dark"
              as={Link}
              href={captainedPath}
              className="min-h-12 px-7 text-base"
            >
              {p?.alternative?.cta}
            </InteractiveHoverButton>
          </Rise>
        </Sheet>

        {/* FINAL CTA: closes over the footer colour */}
        <Sheet tone="background" next="footer" contained aria-labelledby="titulin-final-title">
          <Rise className="text-center">
            <h2 id="titulin-final-title" className={`${H2} xl:whitespace-nowrap`}>
              {p?.ctaTitle}
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
              {p?.ctaText}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <InteractiveHoverButton
                tone="dark"
                href={whatsappUrl}
                target="_blank"
                rel="noopener"
                className="min-h-12 px-8 text-base"
                data-testid="cta-final-titulin"
              >
                {p?.ctaButton}
              </InteractiveHoverButton>
              {school && (
                <a
                  href={school.url}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border px-6 text-base font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 motion-reduce:transition-none"
                  data-testid="link-final-titulin-school"
                >
                  {school.cta}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </Rise>
        </Sheet>

        {/* Sticky mobile CTA (its spacer sits inside a footer-coloured wrapper, so the sheet's corners stay clean) */}
        <div className={TONE_BG.footer}>
          <MobileStickyBar>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 leading-tight">
                <GraduationCap className="h-4 w-4 flex-shrink-0 text-success" />
                <p className="text-sm font-bold text-foreground">{p?.chips?.[0]}</p>
              </div>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="inline-flex min-h-11 flex-shrink-0 items-center justify-center gap-2 rounded-full bg-cta px-6 text-sm font-semibold text-cta-foreground transition-colors hover:bg-cta/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2"
                data-testid="cta-sticky-titulin"
              >
                {t.nav.bookNow}
              </button>
            </div>
          </MobileStickyBar>
        </div>
      </main>
      <Footer />
    </div>
  );
}

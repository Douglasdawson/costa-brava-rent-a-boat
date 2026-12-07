import { useCallback, useState, type ImgHTMLAttributes } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { SiWhatsapp } from "@/components/icons/BrandIcons";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { SEO } from "@/components/SEO";
import RelatedContent from "@/components/RelatedContent";
import { PlansComparison } from "@/components/boat-club/PlansComparison";
import { CostPerOuting } from "@/components/boat-club/CostPerOuting";
import { BOAT_CLUB_MONTHLY_EUR, boatClubOffersJsonLd } from "@shared/boatClubPricing";
import { BUSINESS_RATING_STR, BUSINESS_REVIEW_COUNT_STR, GBP_PROFILE_URL } from "@shared/businessProfile";
import BoatClubWaitlistModal from "@/components/BoatClubWaitlistModal";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import TitulinFacts from "@/components/TitulinFacts";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { useLanguage } from "@/hooks/use-language";
import { useThrottledScroll } from "@/hooks/useThrottledScroll";
import { useTranslations } from "@/lib/translations";
import { openWhatsApp } from "@/utils/whatsapp";
import { trackEvent, trackWhatsAppClick } from "@/utils/analytics";
import { generateHreflangLinks, generateCanonicalUrl, BASE_DOMAIN } from "@/utils/seo-config";
import { generateBreadcrumbSchema, generateFAQSchema } from "@/utils/seo-schemas";

/** Navy ground shared with the home and the titulin page (a shade lighter than the page in dark mode). */
const NAVY = "bg-primary text-primary-foreground dark:bg-[hsl(215_45%_16%)] dark:text-foreground";
const ON_NAVY_SOFT = "text-primary-foreground/80 dark:text-foreground/80";

const PRIMARY_CTA =
  "inline-flex items-center justify-center gap-2 rounded-full bg-cta text-cta-foreground hover:bg-cta/90 font-semibold btn-elevated transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2";
const TEXT_LINK =
  "inline-flex min-h-11 items-center gap-2 rounded-full px-1 font-semibold underline decoration-current/40 underline-offset-4 transition-colors hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

/** One pictogram per step, in order (TitulinIllustrations). */
const HOW_ART = ["clipboard", "calendar", "sail"] as const;

const SECTION = "px-4 py-10 sm:px-6 sm:py-12 lg:py-16";
// Past the hero, whose own CTA would otherwise be duplicated by the mobile bar.
const STICKY_AFTER_PX = 600;
const H2 =
  "text-center font-heading text-h2 font-semibold tracking-tight text-foreground text-balance";

// The WhatsApp message goes to the owner: Spanish for Spanish visitors, English for the rest.
const WA_MESSAGE = {
  es: "¡Hola! Me gustaría información sobre el Boat Club de Costa Brava Rent a Boat.",
  en: "Hi! I'd like some information about the Costa Brava Rent a Boat Boat Club.",
} as const;

// Hero background, full-bleed on every screen. Phones and portrait tablets get a vertical photo (sky on top for
// the headline, boat below); landscape screens get a 16:9 one with the subject in the right 55% and clean
// sky/sea top-left for the headline.
const FONDO = "/images/boat-club/boat-club-blanes-fondo-desktop.webp";
const FONDO_MOBILE = "/images/boat-club/boat-club-blanes-fondo-mobile.webp";
// Landscape photo for og:image and the Service schema (mirrored in server/seoInjector.ts).
const OG_IMAGE = "/images/boat-club/boat-club-blanes-hero.webp";

// react-dom 18.3 drops camelCase `fetchPriority`: the lowercase attribute is the one that reaches the DOM.
const HIGH_PRIORITY = { fetchpriority: "high" } as unknown as ImgHTMLAttributes<HTMLImageElement>;

/** In every locale compare[1] is the club column (same order as es.ts, length guarded by the copy test). */
/** A requirement or FAQ answer may carry one "[[link text]]" marker that points to the licence page (stripped from the JSON-LD). */
function withLink(text: string, href: string) {
  const m = /\[\[(.+?)\]\]/.exec(text);
  if (!m) return text;
  return (
    <>
      {text.slice(0, m.index)}
      <a
        href={href}
        className="font-medium underline underline-offset-4 hover:decoration-2 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {m[1]}
      </a>
      {text.slice(m.index + m[0].length)}
    </>
  );
}

const CLUB_COLUMN = 1;

/**
 * Landing of the Costa Brava Boat Club (subscription boat club, pre-launch). Nothing is sold
 * here: the page captures a waitlist through BoatClubWaitlistModal and a WhatsApp tap-out.
 * Copy lives in i18n `boatClubPage`; its forbidden wording (all-risk insurance, ownership,
 * unlimited, member counts) is guarded by shared/boatClubCopy.test.ts.
 *
 * Reading order: hero (what it is) > how it works + what the fee covers > plans (the decision)
 * > is it for me (club vs rental vs owning, requirements) > questions > close. One waitlist
 * action, repeated only at the decision points (hero, plans, close).
 */
export default function BoatClubPage() {
  const { language, localizedPath } = useLanguage();
  const t = useTranslations();
  const s = t.boatClubPage;
  const heroTitle = s.hero.title.match(/^(.+?)\.\s+(.+)$/);

  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  useThrottledScroll(useCallback((y: number) => setPastHero(y > STICKY_AFTER_PX), []));

  const hreflangLinks = generateHreflangLinks("boatClub");
  const canonical = generateCanonicalUrl("boatClub", language);

  const openWaitlist = () => {
    trackEvent("boat_club_waitlist_open");
    setWaitlistOpen(true);
  };
  const askWhatsApp = (source: string) => {
    trackWhatsAppClick(source);
    openWhatsApp(language === "es" ? WA_MESSAGE.es : WA_MESSAGE.en);
  };

  const jsonLd = [
    generateBreadcrumbSchema([
      { name: t.nav.home, url: generateCanonicalUrl("home", language) },
      { name: s.navLabel, url: canonical },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${BASE_DOMAIN}/#service-boat-club`,
      name: s.hero.title,
      serviceType: s.navLabel,
      description: s.seoDescription,
      url: canonical,
      image: `${BASE_DOMAIN}${OG_IMAGE}`,
      provider: { "@type": "LocalBusiness", "@id": `${BASE_DOMAIN}/#organization` },
      areaServed: { "@type": "Place", name: "Blanes, Costa Brava" },
      offers: boatClubOffersJsonLd(
        s.plans.map(p => p.name),
        canonical
      ),
    },
    generateFAQSchema(
      s.faq.map(f => ({ question: f.q, answer: f.a.replace(/\[\[(.+?)\]\]/g, "$1") }))
    ),
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={s.seoTitle}
        description={s.seoDescription}
        keywords={s.navLabel}
        canonical={canonical}
        ogImage={`${BASE_DOMAIN}${OG_IMAGE}`}
        hreflang={hreflangLinks}
        jsonLd={jsonLd}
      />
      <Navigation />
      <main id="main-content">
        {/* HERO: the photo is the background and the section fills the viewport on every screen. Phones:
          headline over the sky, boat below. Desktop: headline top-left over sky and sea, boat on the right. */}
        <section className={`${NAVY} relative isolate overflow-hidden rounded-b-[2.5rem]`}>
          <picture className="absolute inset-0 -z-10">
            <source media="(max-width: 639px), (orientation: portrait)" srcSet={FONDO_MOBILE} />
            <img
              src={FONDO}
              alt=""
              width={2400}
              height={1340}
              decoding="async"
              draggable={false}
              {...HIGH_PRIORITY}
              className="h-full w-full object-cover object-[50%_100%] sm:object-[100%_70%]"
            />
          </picture>
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-b from-black/65 via-black/45 via-55% to-transparent to-80% lg:hidden"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-black/40 via-black/15 via-45% to-transparent to-65% lg:block"
          />

          <div className="mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col min-[1700px]:mx-0 min-[1700px]:max-w-none min-[1700px]:pl-[10vw] px-4 pb-10 pt-24 max-sm:pt-[calc(6rem+7.5svh)] sm:px-6 lg:min-h-[100svh] lg:justify-center lg:pb-44 lg:pt-32">
            <div className="lg:max-w-[min(30rem,38vw)]">
              <h1 className="font-heading text-display font-semibold text-balance max-sm:text-[clamp(1.35rem,6.6vw,2rem)] lg:w-max lg:max-w-[60vw]">
                {/* Two lines at every width: the place, then the promise ("Boat Club en Blanes." / "¡Navega sin comprar barco!"). */}
                {heroTitle ? (
                  <>
                    <span className="block">{heroTitle[1]}</span>
                    <span className="block">{heroTitle[2]}</span>
                  </>
                ) : (
                  s.hero.title
                )}
              </h1>
              <p
                className={`mt-4 max-w-[46ch] text-base text-pretty sm:mt-5 sm:text-lg text-primary-foreground/90 dark:text-foreground/90 lg:text-primary-foreground/80 lg:dark:text-foreground/80`}
              >
                {s.hero.subtitle}
              </p>
              <div className="mt-6 flex flex-col items-start gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
                <InteractiveHoverButton
                  tone="light"
                  onClick={openWaitlist}
                  className="h-12 px-7 text-base leading-none"
                >
                  {s.cta}
                </InteractiveHoverButton>
                {/* Phones already have the floating WhatsApp button */}
                <button
                  type="button"
                  onClick={() => askWhatsApp("boat_club_hero")}
                  className={`${TEXT_LINK} hidden whitespace-nowrap sm:inline-flex`}
                >
                  <SiWhatsapp className="h-5 w-5" aria-hidden="true" />
                  {s.ctaWhatsapp}
                </button>
              </div>
              <p className="mt-4 max-w-[46ch] text-sm text-primary-foreground/90 text-pretty dark:text-foreground/90 sm:text-base lg:text-primary-foreground/80 lg:dark:text-foreground/80">
                <span className="font-semibold">
                  {s.hero.priceFrom} {BOAT_CLUB_MONTHLY_EUR[0]} € {s.plans[0]?.per}
                </span>
                {s.ctaNote ? `. ${s.ctaNote}` : null}
              </p>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS + WHAT THE FEE COVERS: a gallery of cards with animated pictograms (same family as the titulin page) */}
        <section
          className={`${SECTION} relative z-10 rounded-b-[2.5rem] bg-background`}
          aria-labelledby="bc-how-title"
        >
          <div className="mx-auto max-w-6xl">
            <h2
              id="bc-how-title"
              className="font-heading text-h2 font-semibold tracking-tight text-foreground text-balance"
            >
              {s.howTitle}
            </h2>
            <div className="mt-8 sm:mt-10">
              <TitulinFacts
                cards={[
                  ...s.steps.map((step, i) => ({
                    label: `${i + 1} / ${s.steps.length}`,
                    headline: step.title,
                    body: step.text,
                    art: HOW_ART[i] ?? "sail",
                  })),
                  {
                    label: "",
                    headline: s.includesTitle,
                    list: s.includes,
                    art: "anchor" as const,
                  },
                ]}
                cardClassName="min-h-[32rem] bg-muted dark:bg-card sm:min-h-[27rem]"
                columns="sm:grid-cols-2 lg:grid-cols-4"
                autoplayMs={3000}
                textHeadlineClassName="text-[1.75rem] leading-[1.125]"
              />
            </div>
          </div>
        </section>

        {/* PLANS: the decision. The only tinted band on the page, one panel split in three. */}
        <section
          className={`${SECTION} -mt-10 rounded-b-[2.5rem] bg-muted/50 pt-20 sm:pt-[5.5rem] lg:pt-[6.5rem]`}
          aria-labelledby="bc-plans-title"
        >
          <div className="mx-auto max-w-5xl">
            <h2 id="bc-plans-title" className={H2}>
              {s.plansTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground text-pretty">
              {s.plansIntro}
            </p>
            <PlansComparison plans={s.plans} copy={s.pricing} lang={language} />
            <p className="mx-auto mt-5 max-w-2xl text-center text-sm text-muted-foreground text-pretty">
              {s.plansFootnote}
            </p>
            {/* The two rules that decide the purchase, in plain sight: weekends and the sign-up fee. */}
            <div className="mt-8 grid gap-6 border-t border-border pt-6 md:grid-cols-2 md:gap-10">
              <div>
                <h3 className="font-heading text-lg font-semibold text-foreground">{s.weekendTitle}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground text-pretty">{s.weekendNote}</p>
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-foreground">{s.signupTitle}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground text-pretty">{s.signupNote}</p>
              </div>
            </div>
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={openWaitlist}
                className={`${PRIMARY_CTA} min-h-12 px-8 text-base`}
              >
                {s.cta}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* IS IT FOR ME: club vs renting vs owning (the club column is the one that matters), then the requirements */}
        <section className={SECTION} aria-labelledby="bc-compare-title">
          <div className="mx-auto max-w-5xl">
            <h2 id="bc-compare-title" className={H2}>
              {s.compareTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground text-pretty">
              {s.compareIntro}
            </p>
            <div className="mt-6 grid gap-1 sm:mt-8 md:grid-cols-3 md:gap-4">
              {s.compare.map((c, i) => (
                <div
                  key={c.title}
                  className={`rounded-2xl p-5 md:p-6 ${i === CLUB_COLUMN ? "bg-primary/[0.06] dark:bg-primary/20" : ""}`}
                >
                  <h3 className="font-heading text-lg font-semibold text-foreground">{c.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground text-pretty">{c.text}</p>
                </div>
              ))}
            </div>

            <CostPerOuting planNames={s.plans.map(p => p.name)} copy={s.outing} lang={language} />

            <div className="mt-6 grid gap-3 rounded-2xl border border-border p-5 sm:mt-8 sm:p-6 lg:grid-cols-[16rem_1fr] lg:gap-10 lg:p-8">
              <h3 className="font-heading text-xl font-semibold text-foreground text-balance">
                {s.requirementsTitle}
              </h3>
              <ul className="divide-y divide-border">
                {s.requirements.map(r => (
                  <li
                    key={r}
                    className="py-2.5 leading-relaxed text-foreground first:pt-0 last:pb-0 text-pretty sm:py-3"
                  >
                    {withLink(r, localizedPath("navigationLicense"))}
                  </li>
                ))}
              </ul>
            </div>

            {/* The only social proof that exists: the rental business's Google rating (shared/businessProfile.ts). */}
            <div className="mt-6 sm:mt-8">
              <h3 className="font-heading text-xl font-semibold text-foreground text-balance">{s.proof.title}</h3>
              <p className="mt-2 max-w-2xl text-muted-foreground text-pretty">
                {s.proof.text
                  .replace("{rating}", BUSINESS_RATING_STR)
                  .replace("{count}", BUSINESS_REVIEW_COUNT_STR)}{" "}
                <a
                  href={GBP_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline underline-offset-4 hover:decoration-2 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {s.proof.link}
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* FAQ: native <details>, born folded; answers stay in the DOM for SEO/JSON-LD */}
        <section
          className={`${SECTION} relative z-10 rounded-b-[2.5rem] border-t border-border bg-background`}
          aria-labelledby="bc-faq-title"
        >
          <div className="mx-auto max-w-5xl">
            <h2 id="bc-faq-title" className={H2}>
              {s.faqTitle}
            </h2>
            <div className="mt-6 grid items-start gap-x-12 border-t border-border sm:mt-8 lg:grid-cols-2">
              {s.faq.map(f => (
                <details key={f.q} className="group border-b border-border">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-heading font-semibold text-foreground [&::-webkit-details-marker]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 rounded">
                    {f.q}
                    <ChevronDown
                      className="h-5 w-5 flex-shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="pb-4 leading-relaxed text-muted-foreground text-pretty">
                    {withLink(f.a, localizedPath("navigationLicense"))}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CLOSE */}
        <section
          className={`${NAVY} -mt-10 rounded-b-[2.5rem] px-4 pb-12 pt-[5.5rem] sm:px-6 lg:pb-14 lg:pt-24`}
          aria-labelledby="bc-close-title"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h2
              id="bc-close-title"
              className="font-heading text-h2 font-semibold tracking-tight text-balance"
            >
              {s.closeTitle}
            </h2>
            <p className={`mt-3 text-pretty ${ON_NAVY_SOFT}`}>{s.waitlist.intro}</p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
              <InteractiveHoverButton
                tone="light"
                onClick={openWaitlist}
                className="h-12 px-7 text-base leading-none"
              >
                {s.cta}
              </InteractiveHoverButton>
              <button
                type="button"
                onClick={() => askWhatsApp("boat_club_footer")}
                className={TEXT_LINK}
              >
                <SiWhatsapp className="h-5 w-5" aria-hidden="true" />
                {s.ctaWhatsapp}
              </button>
            </div>
          </div>
        </section>

        <RelatedContent currentPage="boatClub" variant="links" />

        {pastHero && (
          <MobileStickyBar>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-bold leading-tight text-foreground">{s.navLabel}</p>
              <button
                type="button"
                onClick={openWaitlist}
                className={`${PRIMARY_CTA} min-h-11 flex-shrink-0 px-6 text-sm`}
              >
                {s.waitlist.submit}
              </button>
            </div>
          </MobileStickyBar>
        )}
      </main>
      <Footer />

      <BoatClubWaitlistModal open={waitlistOpen} onClose={() => setWaitlistOpen(false)} />
    </div>
  );
}

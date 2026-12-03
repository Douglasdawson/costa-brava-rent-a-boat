import { useState, useEffect } from "react";
import { ArrowRight, Check, ChevronDown, MessageCircle } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { SEO } from "@/components/SEO";
import RelatedContent from "@/components/RelatedContent";
import BoatClubWaitlistModal from "@/components/BoatClubWaitlistModal";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { useLanguage } from "@/hooks/use-language";
import { useTranslations } from "@/lib/translations";
import { openWhatsApp } from "@/utils/whatsapp";
import { trackWhatsAppClick } from "@/utils/analytics";
import {
  generateHreflangLinks,
  generateCanonicalUrl,
  BASE_DOMAIN,
} from "@/utils/seo-config";
import { generateBreadcrumbSchema, generateFAQSchema } from "@/utils/seo-schemas";

const NAVY_CTA =
  "inline-flex items-center justify-center gap-2 rounded-full bg-cta text-cta-foreground hover:bg-cta/90 font-semibold btn-elevated transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2";
const LIGHT_CTA =
  "inline-flex items-center justify-center gap-2 rounded-full bg-white text-cta hover:bg-white/90 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-cta";
const GHOST_CTA =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/60 text-white hover:bg-white/10 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2";

// The WhatsApp message goes to the owner: Spanish for Spanish visitors, English for the rest.
const WA_MESSAGE = {
  es: "¡Hola! Me gustaría información sobre el Boat Club de Costa Brava Rent a Boat.",
  en: "Hi! I'd like some information about the Costa Brava Rent a Boat Boat Club.",
} as const;

const HERO = "/images/boat-club/boat-club-blanes-hero.webp";
const HERO_MOBILE = "/images/boat-club/boat-club-blanes-hero-mobile.webp";
const MEMBERS = "/images/boat-club/boat-club-blanes-socios.webp";

/**
 * Landing of the Costa Brava Boat Club (subscription boat club, pre-launch). Nothing is sold
 * here: the page captures a waitlist through BoatClubWaitlistModal and a WhatsApp tap-out.
 * Copy lives in i18n `boatClubPage`; its forbidden wording (all-risk insurance, ownership,
 * unlimited, member counts) is guarded by shared/boatClubCopy.test.ts.
 */
export default function BoatClubPage() {
  const { language } = useLanguage();
  const t = useTranslations();
  const s = t.boatClubPage;

  const [mounted, setMounted] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  useEffect(() => setMounted(true), []);

  const hreflangLinks = generateHreflangLinks("boatClub");
  const canonical = generateCanonicalUrl("boatClub", language);

  const openWaitlist = () => setWaitlistOpen(true);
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
      image: `${BASE_DOMAIN}${HERO}`,
      provider: { "@type": "LocalBusiness", "@id": `${BASE_DOMAIN}/#organization` },
      areaServed: { "@type": "Place", name: "Blanes, Costa Brava" },
    },
    generateFAQSchema(s.faq.map(f => ({ question: f.q, answer: f.a }))),
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={s.seoTitle}
        description={s.seoDescription}
        keywords={s.navLabel}
        canonical={canonical}
        ogImage={`${BASE_DOMAIN}${HERO}`}
        hreflang={hreflangLinks}
        jsonLd={jsonLd}
      />
      <Navigation />

      {/* HERO */}
      <section className="relative isolate flex min-h-[78svh] items-center overflow-hidden pb-16 pt-28">
        <picture>
          <source media="(max-width: 640px)" srcSet={HERO_MOBILE} />
          <img
            src={HERO}
            alt={s.hero.title}
            width={1920}
            height={1071}
            decoding="async"
            draggable={false}
            className={`absolute inset-0 -z-10 h-full w-full object-cover will-change-transform transition-transform duration-[1200ms] ease-out motion-reduce:transition-none ${mounted ? "scale-100" : "scale-[1.06]"}`}
          />
        </picture>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/65 via-black/40 to-black/70" />

        <div className="mx-auto w-full max-w-3xl px-4 text-center text-white sm:px-6">
          <h1 className="font-heading text-display font-bold leading-[1.05] tracking-tight text-balance [text-shadow:0_2px_18px_hsl(215_45%_12%/0.5)]">
            {s.hero.title}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/90 text-pretty [text-shadow:0_1px_10px_hsl(215_45%_12%/0.45)]">
            {s.hero.subtitle}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button type="button" onClick={openWaitlist} className={`${LIGHT_CTA} min-h-12 px-8 text-base`}>
              {s.cta}
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => askWhatsApp("boat_club_hero")}
              className={`${GHOST_CTA} min-h-12 px-8 text-base`}
            >
              <MessageCircle className="h-5 w-5" />
              {s.ctaWhatsapp}
            </button>
          </div>
          <p className="mt-4 text-sm text-white/80">{s.ctaNote}</p>
        </div>
      </section>

      {/* INTRO */}
      <section className="px-4 py-14 sm:px-6 lg:py-20">
        <p className="mx-auto max-w-2xl text-center font-heading text-xl font-medium leading-snug text-foreground text-pretty sm:text-2xl">
          {s.intro}
        </p>
      </section>

      {/* HOW IT WORKS: a real 3-step sequence */}
      <section className="border-y border-border bg-muted/40 px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center font-heading text-h2 font-bold text-foreground text-balance">
            {s.howTitle}
          </h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
            {s.steps.map((step, i) => (
              <li key={step.title} className="md:px-8 md:first:pl-0 md:last:pr-0">
                <span
                  aria-hidden="true"
                  className="font-heading text-6xl font-bold leading-none text-cta/15"
                >
                  {i + 1}
                </span>
                <h3 className="mt-3 font-heading text-lg font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* WHAT THE FEE INCLUDES */}
      <section className="px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2 md:gap-14">
          <img
            src={MEMBERS}
            alt={s.includesTitle}
            width={1200}
            height={896}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
          <div>
            <h2 className="font-heading text-h2 font-bold text-foreground text-balance">
              {s.includesTitle}
            </h2>
            <ul className="mt-6 space-y-4">
              {s.includes.map(item => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-1 h-5 w-5 flex-shrink-0 text-success" aria-hidden="true" />
                  <span className="leading-relaxed text-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PLANS */}
      <section className="bg-muted/40 px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center font-heading text-h2 font-bold text-foreground text-balance">
            {s.plansTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground text-pretty">
            {s.plansIntro}
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {s.plans.map(plan => (
              <div
                key={plan.name}
                className="flex flex-col rounded-2xl border border-border bg-card p-6"
              >
                <h3 className="font-heading text-lg font-semibold text-foreground">{plan.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground md:min-h-10">{plan.summary}</p>
                <p className="mt-5 flex items-baseline gap-1.5">
                  <span className="font-heading text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.per}</span>
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-border pt-5">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-success" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-muted-foreground text-pretty">
            {s.plansFootnote}
          </p>
          <div className="mt-8 text-center">
            <button type="button" onClick={openWaitlist} className={`${NAVY_CTA} min-h-12 px-8 text-base`}>
              {s.cta}
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* CLUB vs RENTAL vs OWNING: honest, no invented numbers */}
      <section className="px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center font-heading text-h2 font-bold text-foreground text-balance">
            {s.compareTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground text-pretty">
            {s.compareIntro}
          </p>
          <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
            {s.compare.map(c => (
              <div key={c.title} className="md:px-8 md:first:pl-0 md:last:pr-0">
                <h3 className="font-heading text-lg font-semibold text-foreground">{c.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REQUIREMENTS */}
      <section className="border-y border-border bg-muted/40 px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-center font-heading text-h2 font-bold text-foreground text-balance">
            {s.requirementsTitle}
          </h2>
          <ul className="mt-8 space-y-4">
            {s.requirements.map(r => (
              <li key={r} className="flex items-start gap-3">
                <Check className="mt-1 h-5 w-5 flex-shrink-0 text-success" aria-hidden="true" />
                <span className="leading-relaxed text-foreground">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ: native <details>, born folded; answers stay in the DOM for SEO/JSON-LD */}
      <section className="px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-center font-heading text-h2 font-bold text-foreground text-balance">
            {s.faqTitle}
          </h2>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {s.faq.map(f => (
              <details key={f.q} className="group py-1">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-heading font-semibold text-foreground [&::-webkit-details-marker]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 rounded">
                  {f.q}
                  <ChevronDown
                    className="h-5 w-5 flex-shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-4 leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="bg-cta px-4 py-16 text-cta-foreground sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-h2 font-bold text-balance">{s.waitlist.title}</h2>
          <p className="mt-4 text-white/80 text-pretty">{s.waitlist.intro}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button type="button" onClick={openWaitlist} className={`${LIGHT_CTA} min-h-12 px-8 text-base`}>
              {s.cta}
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => askWhatsApp("boat_club_footer")}
              className={`${GHOST_CTA} min-h-12 px-8 text-base`}
            >
              <MessageCircle className="h-5 w-5" />
              {s.ctaWhatsapp}
            </button>
          </div>
        </div>
      </section>

      <MobileStickyBar>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold leading-tight text-foreground">{s.navLabel}</p>
          <button type="button" onClick={openWaitlist} className={`${NAVY_CTA} min-h-11 flex-shrink-0 px-6 text-sm`}>
            {s.waitlist.submit}
          </button>
        </div>
      </MobileStickyBar>

      <RelatedContent currentPage="boatClub" />
      <Footer />

      <BoatClubWaitlistModal open={waitlistOpen} onClose={() => setWaitlistOpen(false)} />
    </div>
  );
}

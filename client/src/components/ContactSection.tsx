import { useTranslations } from "@/lib/translations";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Button } from "@/components/ui/button";
import { SiWhatsapp } from "@/components/icons/BrandIcons";
import { Sheet } from "@/components/page";
import { trackPhoneClick, trackWhatsAppClick } from "@/utils/analytics";

const MAPS_PLACE_URL = "https://maps.app.goo.gl/VrSkZNG7289VVdJD9";
const LINK =
  "inline-flex min-h-11 items-center font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 [overflow-wrap:anywhere]";

/**
 * Home closing (v2): ONE band instead of two. WhatsApp first (it is how bookings close), the four
 * facts as a plain ruled list (no icon discs), and the harbour map beside them. The 400 KB Maps
 * iframe still waits until the band is near the viewport. Keeps #contact, the full NAP and the
 * "view on map" link; the old separate "Nos encontramos en el Puerto de Blanes" band is gone.
 */
export default function ContactSection() {
  const t = useTranslations();
  const { ref: mapRef, isVisible: mapInView } = useScrollReveal();

  const facts = [
    {
      label: `${t.contact.phone} & ${t.contact.whatsapp}`,
      value: (
        <a
          href="tel:+34611500372"
          className={LINK}
          data-testid="phone-link"
          aria-label={`${t.a11y.callPhone} +34 611 500 372`}
          onClick={() => trackPhoneClick()}
        >
          +34 611 500 372
        </a>
      ),
    },
    {
      label: t.contact.emailLabel,
      value: (
        <a
          href="mailto:info@costabravarentaboat.com"
          className={LINK}
          data-testid="email-link"
          aria-label={`${t.a11y.sendEmail} info@costabravarentaboat.com`}
        >
          info@costabravarentaboat.com
        </a>
      ),
    },
    {
      label: t.contact.locationLabel,
      value: (
        <a
          href={MAPS_PLACE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK}
          data-testid="button-view-map"
          aria-label={t.a11y.viewOnMap}
        >
          Puerto de Blanes, Girona
        </a>
      ),
    },
    { label: t.contact.seasonLabel, value: t.contact.seasonMonths },
  ];

  return (
    <Sheet
      tone="background"
      next="footer"
      id="contact"
      aria-labelledby="contact-title"
      containerClassName="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16"
      contained
    >
      <div>
        <h2
          id="contact-title"
          className="font-heading text-h2 font-semibold tracking-tight text-foreground text-balance"
        >
          {t.contact.title}
        </h2>
        <p className="mt-3 max-w-lg text-base text-muted-foreground text-pretty sm:text-lg">
          {t.contact.subtitle}
        </p>
        <Button
          onClick={() => {
            trackWhatsAppClick("contact_section");
            window.open("https://wa.me/34611500372", "_blank", "noopener,noreferrer");
          }}
          className="mt-6 h-12 rounded-[calc(14.67px*var(--rs,1))] bg-whatsapp-active px-6 text-base text-white hover:bg-whatsapp-active/90"
          data-testid="button-whatsapp-quick"
          aria-label={t.a11y.checkWhatsApp}
        >
          <SiWhatsapp className="mr-2 h-5 w-5" />
          {t.contact.consultWhatsApp}
        </Button>

        <dl className="mt-8 divide-y divide-border border-y border-border">
          {facts.map(f => (
            <div
              key={f.label}
              className="flex min-h-14 flex-wrap items-center justify-between gap-x-6"
            >
              <dt className="text-sm text-muted-foreground">{f.label}</dt>
              <dd className="text-right text-foreground">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div
        id="location"
        ref={mapRef}
        className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted"
      >
        {mapInView && (
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d2980.1411982500704!2d2.7957177!3d41.6742939!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x12bb172c94a8856f%3A0x9a2dfa936ef2e0a7!2sCosta%20Brava%20Rent%20a%20Boat%20-%20Blanes%20%7C%20Alquiler%20de%20Barcos%20Con%20y%20Sin%20Licencia!5e0!3m2!1ses!2ses!4v1759782051685!5m2!1ses!2ses"
            className="absolute inset-0 h-full w-full"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title={t.contact.mapTitle}
          />
        )}
      </div>
    </Sheet>
  );
}

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { CalendarCheck, Check, Clock, Copy, Percent } from "lucide-react";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { H2, Sheet, Rise, FoldedFaq, PILL_SECONDARY } from "@/components/activity-kit";
import { SiInstagram, SiWhatsapp } from "@/components/icons/BrandIcons";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/hooks/use-language";
import { useTranslations } from "@/lib/translations";
import { normalizeInstagramHandle } from "@shared/instagramHandle";
import { normalizeSpanishMobile } from "@shared/spanishMobile";
import { getAttribution } from "@/utils/attribution";
import { generateCanonicalUrl, BASE_DOMAIN } from "@/utils/seo-config";

const CAMPAIGN = "adiospedro";
const PROMO_CODE = "ADIOSPEDRO";
const WHATSAPP_NUMBER = "34611500372";
const INSTAGRAM_URL = "https://www.instagram.com/costabravarentaboat/";
const HERO_IMAGE = "/images/adios-pedro-hero.webp";
// Link previews keep a plain boat photo: the parody picture stays on the page, not in shares.
const OG_IMAGE = "/images/mejores-calas-costa-brava-mingolla-brava-rent-a-boat.webp";

const FACT_ICONS = [Percent, CalendarCheck, Clock];

const CTA_CLASS =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-cta px-8 text-base font-semibold text-cta-foreground btn-elevated transition-colors hover:bg-cta/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60";
const INPUT_CLASS =
  "w-full rounded-lg border border-border bg-background px-3 py-3 text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring";

type Status = "idle" | "submitting" | "success" | "error";

/**
 * Promo campaign landing (ADIOSPEDRO). Reached from Instagram; noindex, out of the nav and the
 * sitemaps. Every load is counted (anonymous) and every registration stored, so the CRM monitor
 * can show the visits -> registrations -> requests funnel.
 */
const AMBER = "hsl(38 95% 62%)"; // amber on navy (hero, number nodes)
const ACCENT = "hsl(38 92% 36%)"; // amber text on the light page, AA contrast
const RAIL = "hsl(38 95% 50%)";
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * "Gracias Pedro, quiero mi código": the three steps on a navy band, joined by a rail that
 * fills with the scroll. Each node pops in when it is reached; the reveals only translate or
 * scale (text is always painted) and reduced motion gets the finished rail with no movement.
 */
function HowItWorks({ title, steps, follow }: { title: string; steps: { t: string; d: string }[]; follow: string }) {
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 75%", "end 55%"] });
  const [lead, ...rest] = title.split(/,\s*/);
  return (
    <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
      <h2 className="font-heading text-[clamp(1.9rem,7vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-cta dark:text-foreground lg:text-[clamp(2rem,3.6vw,3rem)] lg:sticky lg:top-28 lg:self-start">
        {rest.length ? (
          <>
            <span className="block whitespace-nowrap">{lead},</span>
            <span className="block whitespace-nowrap" style={{ color: ACCENT }}>
              {rest.join(", ")}
            </span>
          </>
        ) : (
          title
        )}
      </h2>
      <ol ref={listRef} className="relative">
        <span aria-hidden="true" className="absolute bottom-6 left-6 top-6 w-0.5 -translate-x-1/2 rounded-full bg-border" />
        <motion.span
          aria-hidden="true"
          className="absolute bottom-6 left-6 top-6 w-0.5 -translate-x-1/2 origin-top rounded-full"
          style={{ background: RAIL, scaleY: reduce ? 1 : scrollYProgress }}
        />
        {steps.map((step, i) => (
          <li key={step.t} className="relative grid grid-cols-[3rem_1fr] gap-x-5 pb-12 last:pb-0 sm:gap-x-8">
            <motion.span
              aria-hidden="true"
              className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-cta bg-cta font-heading text-xl font-semibold tabular-nums"
              style={{ color: AMBER }}
              initial={reduce ? false : { scale: 0.6 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -20% 0px" }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
            >
              {i + 1}
            </motion.span>
            <motion.div
              className="min-w-0 pt-1"
              initial={reduce ? false : { y: 28 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "0px 0px -15% 0px" }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE_OUT }}
            >
              <h3 className="font-heading text-2xl font-semibold leading-snug text-balance text-foreground sm:text-3xl">{step.t}</h3>
              <p className="mt-3 max-w-md text-base text-muted-foreground text-pretty sm:text-lg">{step.d}</p>
              {i === 1 && (
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener"
                  className="group mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border px-6 text-base font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 motion-reduce:transition-none"
                >
                  <SiInstagram className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none" aria-hidden="true" />
                  {follow}
                </a>
              )}
              {i === 2 && (
                <p
                  aria-hidden="true"
                  className="mt-6 inline-block max-w-full whitespace-nowrap rounded-xl border border-border bg-muted px-3 py-3 font-heading text-[clamp(0.9rem,4.3vw,1.25rem)] font-bold tracking-[0.03em] text-foreground sm:px-4"
                >
                  ADIOSPEDRO-<span style={{ color: ACCENT }}>611500372</span>
                </p>
              )}
            </motion.div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function AdiosPedroPage() {
  const { language, localizedPath } = useLanguage();
  const t = useTranslations();
  const s = t.adiosPedroPage;

  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [instagram, setInstagram] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<Status>("idle");
  const [fieldErrors, setFieldErrors] = useState<{ name?: boolean; email?: boolean; phone?: boolean; instagram?: boolean }>({});
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState(PROMO_CODE);

  // Anonymous visit counter for the monitor. attribution is first-touch (sessionStorage),
  // so a reload does not lose the Instagram source.
  useEffect(() => {
    const a = getAttribution();
    fetch(`/api/campaigns/${CAMPAIGN}/visit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ utmSource: a.utmSource, utmMedium: a.utmMedium, utmCampaign: a.utmCampaign }),
      keepalive: true,
    }).catch(() => undefined);
  }, []);

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    s.success.waMessage.replace("{name}", firstName.trim()).replace("{code}", code),
  )}`;
  const bookingHref = `${localizedPath("booking")}?code=${code}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors = {
      name: !firstName.trim(),
      email: !/^\S+@\S+\.\S+$/.test(email.trim()),
      phone: normalizeSpanishMobile(phone) === null,
      instagram: normalizeInstagramHandle(instagram) === null,
    };
    setFieldErrors(errors);
    if (errors.name || errors.email || errors.phone || errors.instagram) return;

    setStatus("submitting");
    try {
      const a = getAttribution();
      const res = await fetch(`/api/campaigns/${CAMPAIGN}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          email: email.trim(),
          phone: normalizeSpanishMobile(phone),
          instagramHandle: normalizeInstagramHandle(instagram),
          language,
          marketingConsent: marketing,
          website,
          utmSource: a.utmSource,
          utmMedium: a.utmMedium,
          utmCampaign: a.utmCampaign,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { code?: string; phone?: string };
      const personal = data.code || PROMO_CODE;
      setCode(personal);
      try {
        window.localStorage.setItem("cb_promo", personal);
        if (data.phone) window.localStorage.setItem("cb_promo_phone", data.phone.replace(/\D/g, "").slice(-9));
      } catch {
        /* storage blocked: the code is still shown and emailed */
      }
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the code is on screen */
    }
  }

  function scrollToForm() {
    const el = document.getElementById("codigo");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={s.seoTitle}
        description={s.seoDescription}
        canonical={generateCanonicalUrl("adiosPedro", language)}
        ogImage={`${BASE_DOMAIN}${OG_IMAGE}`}
        robots="noindex, follow"
      />
      <Navigation />

      <div className="bg-background">
        <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden rounded-b-2xl squircle-b bg-cta text-white">
          {/* The sharp photo lives in its own frame so no text ever sits on the faces; a blurred copy
              of it gives the navy background its warmth. */}
          <img
            src={HERO_IMAGE}
            alt=""
            width={768}
            height={1376}
            decoding="async"
            draggable={false}
            className="absolute inset-0 -z-20 h-full w-full scale-125 object-cover blur-2xl"
          />
          <div className="absolute inset-0 -z-10 bg-cta/75" />

          <div className="mx-auto grid w-full max-w-6xl flex-1 content-center gap-x-16 gap-y-8 px-4 pb-10 pt-28 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pb-12 lg:pt-32">
            <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
              <h1 className="font-heading text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.025em] text-balance">
                {s.hero.title.split(/(\d+\s?%)/).map((part, i) =>
                  i % 2 === 1 ? (
                    <span key={i} className="inline-block whitespace-nowrap text-[hsl(38_95%_62%)]">{part}</span>
                  ) : (
                    part
                  )
                )}
              </h1>
              <p className="mt-5 max-w-md text-lg text-white/80 text-pretty">{s.hero.subtitle}</p>
            </div>

            <div className="relative lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:ml-auto lg:w-full lg:max-w-sm lg:self-center">
              <img
                src={HERO_IMAGE}
                alt=""
                width={768}
                height={1376}
                decoding="async"
                draggable={false}
                className="h-[50svh] min-h-[18rem] w-full rounded-2xl object-cover object-[center_30%] lg:h-[min(72svh,40rem)]"
              />
              <div className="absolute -left-14 top-[56%] hidden -rotate-2 rounded-xl bg-white px-5 py-3 text-cta shadow-md lg:block" aria-hidden="true">
                <p className="font-heading text-xl font-semibold tracking-[0.14em]">{PROMO_CODE}</p>
                <p className="mt-2 border-t border-dashed border-cta/30 pt-2 text-sm font-medium">10 % · 2027</p>
              </div>
              <div className="absolute inset-x-4 bottom-4">
                <InteractiveHoverButton tone="light" onClick={scrollToForm} className="min-h-14 w-full px-8 text-base">
                  {s.hero.cta}
                </InteractiveHoverButton>
              </div>
            </div>

            <ul className="grid border-t border-white/20 sm:grid-cols-3 lg:col-start-1 lg:row-start-2 lg:self-start">
              {s.facts.map((f, i) => {
                const Icon = FACT_ICONS[i] ?? Percent;
                return (
                  <li
                    key={f}
                    className="flex items-center gap-4 border-b border-white/15 py-4 sm:flex-col sm:items-start sm:gap-3 sm:border-b-0 sm:border-l sm:px-5 sm:py-5 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0"
                  >
                    <Icon className="h-6 w-6 shrink-0 text-[hsl(38_95%_62%)]" strokeWidth={1.6} aria-hidden="true" />
                    <span className="text-[0.95rem] font-medium leading-snug text-white text-balance">{f}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>

      <Sheet tone="page" next="muted" containerClassName="max-w-5xl">
        <HowItWorks title={s.stepsTitle} steps={s.steps} follow={s.follow} />
      </Sheet>

      <Sheet id="codigo" tone="muted" next="page" className="scroll-mt-20" containerClassName="max-w-xl">
        <Rise>
          {status === "success" ? (
            <div role="status" className="rounded-2xl border border-border bg-card p-6 text-center sm:p-8">
              <h2 className={`${H2} mb-2`}>{s.success.title}</h2>
              <p className="text-muted-foreground text-pretty">{s.success.text}</p>
              <p className="mt-6 text-sm text-muted-foreground">{s.success.codeLabel}</p>
              <div className="mt-2 flex items-center justify-center gap-2">
                <span className="whitespace-nowrap font-heading text-[clamp(1.05rem,5vw,1.9rem)] font-bold tracking-[0.03em] text-foreground">
                  {code}
                </span>
                <button
                  type="button"
                  onClick={copyCode}
                  aria-label={copied ? s.success.copied : s.success.copy}
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta sm:px-4"
                >
                  {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  <span className="hidden sm:inline">{copied ? s.success.copied : s.success.copy}</span>
                </button>
              </div>
              <div className="mt-8 flex flex-col items-center gap-3">
                <a href={whatsappHref} target="_blank" rel="noopener" className={`${CTA_CLASS} w-full whitespace-nowrap px-4 text-[0.95rem] sm:px-8 sm:text-base`}>
                  <SiWhatsapp className="h-5 w-5" aria-hidden="true" />
                  {s.success.whatsapp}
                </a>
                <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
                  <a href={bookingHref} className={`${PILL_SECONDARY} w-full whitespace-nowrap sm:w-auto`}>
                    {s.success.book}
                  </a>
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className={`${PILL_SECONDARY} w-full whitespace-nowrap sm:w-auto`}>
                    <SiInstagram className="h-4 w-4" aria-hidden="true" />
                    {s.follow}
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-7 text-center">
                <h2 className={H2}>{s.form.title}</h2>
                <p className="mt-2 text-muted-foreground text-pretty">{s.form.subtitle}</p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-2xl border border-border bg-card p-6 sm:p-8">
                {/* Honeypot: hidden from people, bots fill it */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="ap-website">Website</label>
                  <input id="ap-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)} />
                </div>

                <div>
                  <label htmlFor="ap-name" className="sr-only">{s.form.name}</label>
                  <input
                    id="ap-name"
                    className={`${INPUT_CLASS} ${fieldErrors.name ? "border-destructive focus:border-destructive focus:ring-destructive" : ""}`}
                    value={firstName}
                    onChange={e => {
                      setFirstName(e.target.value);
                      if (fieldErrors.name) setFieldErrors(f => ({ ...f, name: false }));
                    }}
                    placeholder={s.form.name}
                    autoComplete="given-name"
                    aria-invalid={!!fieldErrors.name}
                    aria-describedby={fieldErrors.name ? "ap-name-error" : undefined}
                  />
                  {fieldErrors.name && <p id="ap-name-error" className="mt-1 text-sm text-destructive">{s.form.errName}</p>}
                </div>

                <div>
                  <label htmlFor="ap-email" className="sr-only">{s.form.email}</label>
                  <input
                    id="ap-email"
                    className={`${INPUT_CLASS} ${fieldErrors.email ? "border-destructive focus:border-destructive focus:ring-destructive" : ""}`}
                    type="email"
                    inputMode="email"
                    value={email}
                    onChange={e => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors(f => ({ ...f, email: false }));
                    }}
                    placeholder={s.form.email}
                    autoComplete="email"
                    aria-invalid={!!fieldErrors.email}
                    aria-describedby={fieldErrors.email ? "ap-email-error" : undefined}
                  />
                  {fieldErrors.email && <p id="ap-email-error" className="mt-1 text-sm text-destructive">{s.form.errEmail}</p>}
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="ap-phone" className="sr-only">{s.form.phone}</label>
                    <input
                      id="ap-phone"
                      className={`${INPUT_CLASS} ${fieldErrors.phone ? "border-destructive focus:border-destructive focus:ring-destructive" : ""}`}
                      type="tel"
                      inputMode="tel"
                      required
                      value={phone}
                      onChange={e => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors(f => ({ ...f, phone: false }));
                      }}
                      placeholder={s.form.phone}
                      autoComplete="tel-national"
                      aria-invalid={!!fieldErrors.phone}
                      aria-describedby={fieldErrors.phone ? "ap-phone-error" : undefined}
                    />
                    {fieldErrors.phone && <p id="ap-phone-error" className="mt-1 text-sm text-destructive">{s.form.errPhone}</p>}
                  </div>
                  <div>
                    <label htmlFor="ap-ig" className="sr-only">{s.form.instagram}</label>
                    <input
                      id="ap-ig"
                      className={`${INPUT_CLASS} ${fieldErrors.instagram ? "border-destructive focus:border-destructive focus:ring-destructive" : ""}`}
                      required
                      value={instagram}
                      onChange={e => {
                        setInstagram(e.target.value);
                        if (fieldErrors.instagram) setFieldErrors(f => ({ ...f, instagram: false }));
                      }}
                      placeholder={s.form.instagram}
                      autoComplete="off"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      aria-invalid={!!fieldErrors.instagram}
                      aria-describedby={fieldErrors.instagram ? "ap-ig-error" : undefined}
                    />
                    {fieldErrors.instagram && <p id="ap-ig-error" className="mt-1 text-sm text-destructive">{s.form.errInstagram}</p>}
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-3 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={marketing}
                    onChange={e => setMarketing(e.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 rounded border-border accent-[hsl(var(--cta))] [color-scheme:light]"
                  />
                  <span className="text-pretty">{s.form.marketing}</span>
                </label>

                {status === "error" && (
                  <p role="alert" className="text-sm text-destructive">{s.form.errGeneric}</p>
                )}

                <button type="submit" disabled={status === "submitting"} className={`${CTA_CLASS} w-full`}>
                  {status === "submitting" ? s.form.submitting : s.form.submit}
                </button>

                <p className="text-xs leading-relaxed text-muted-foreground text-pretty">
                  {s.form.privacy}{" "}
                  <a href={localizedPath("privacyPolicy")} className="underline underline-offset-2 hover:text-foreground">
                    {s.form.privacyLink}
                  </a>
                  .
                </p>
              </form>
            </>
          )}
        </Rise>
      </Sheet>

      <Sheet tone="page" next="footer" containerClassName="max-w-3xl" aria-labelledby="ap-terms-title">
        <Rise>
          <h2 id="ap-terms-title" className={`${H2} mb-8 text-center`}>{s.termsTitle}</h2>
          <FoldedFaq idPrefix="ap-terms" items={s.terms} />
        </Rise>
      </Sheet>

      <Footer />
    </div>
  );
}

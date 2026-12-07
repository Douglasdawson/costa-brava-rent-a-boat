import type { LangCode } from "./seoConstants";
import { SUPPORTED_LANGUAGES } from "./seoConstants";

// All 8 languages now have their own translated slugs
type TranslatedLang = LangCode;

const TRANSLATED_LANGS: readonly TranslatedLang[] = [...SUPPORTED_LANGUAGES];

type SlugMap = Record<TranslatedLang, string>;

export const ROUTE_SLUGS = {
  home: { es: "", en: "", fr: "", de: "", nl: "", it: "", ca: "", ru: "" },

  // Location pages
  locationBlanes: { es: "alquiler-barcos-blanes", en: "boat-rental-blanes", fr: "location-bateau-blanes", de: "boot-mieten-blanes", nl: "boot-huren-blanes", it: "noleggio-barca-blanes", ca: "lloguer-vaixell-blanes", ru: "arenda-lodki-blanes" },
  locationLloret: { es: "alquiler-barcos-lloret-de-mar", en: "boat-rental-lloret-de-mar", fr: "location-bateau-lloret-de-mar", de: "boot-mieten-lloret-de-mar", nl: "boot-huren-lloret-de-mar", it: "noleggio-barca-lloret-de-mar", ca: "lloguer-vaixell-lloret-de-mar", ru: "arenda-lodki-lloret-de-mar" },
  locationTossa: { es: "alquiler-barcos-tossa-de-mar", en: "boat-rental-tossa-de-mar", fr: "location-bateau-tossa-de-mar", de: "boot-mieten-tossa-de-mar", nl: "boot-huren-tossa-de-mar", it: "noleggio-barca-tossa-de-mar", ca: "lloguer-vaixell-tossa-de-mar", ru: "arenda-lodki-tossa-de-mar" },
  locationMalgrat: { es: "alquiler-barcos-malgrat-de-mar", en: "boat-rental-malgrat-de-mar", fr: "location-bateau-malgrat-de-mar", de: "boot-mieten-malgrat-de-mar", nl: "boot-huren-malgrat-de-mar", it: "noleggio-barca-malgrat-de-mar", ca: "lloguer-vaixell-malgrat-de-mar", ru: "arenda-lodki-malgrat-de-mar" },
  locationSantaSusanna: { es: "alquiler-barcos-santa-susanna", en: "boat-rental-santa-susanna", fr: "location-bateau-santa-susanna", de: "boot-mieten-santa-susanna", nl: "boot-huren-santa-susanna", it: "noleggio-barca-santa-susanna", ca: "lloguer-vaixell-santa-susanna", ru: "arenda-lodki-santa-susanna" },
  locationCalella: { es: "alquiler-barcos-calella", en: "boat-rental-calella", fr: "location-bateau-calella", de: "boot-mieten-calella", nl: "boot-huren-calella", it: "noleggio-barca-calella", ca: "lloguer-vaixell-calella", ru: "arenda-lodki-calella" },
  locationPinedaDeMar: { es: "alquiler-barcos-pineda-de-mar", en: "boat-rental-pineda-de-mar", fr: "location-bateau-pineda-de-mar", de: "boot-mieten-pineda-de-mar", nl: "boot-huren-pineda-de-mar", it: "noleggio-barca-pineda-de-mar", ca: "lloguer-vaixell-pineda-de-mar", ru: "arenda-lodki-pineda-de-mar" },
  locationPalafolls: { es: "alquiler-barcos-palafolls", en: "boat-rental-palafolls", fr: "location-bateau-palafolls", de: "boot-mieten-palafolls", nl: "boot-huren-palafolls", it: "noleggio-barca-palafolls", ca: "lloguer-vaixell-palafolls", ru: "arenda-lodki-palafolls" },
  locationTordera: { es: "alquiler-barcos-tordera", en: "boat-rental-tordera", fr: "location-bateau-tordera", de: "boot-mieten-tordera", nl: "boot-huren-tordera", it: "noleggio-barca-tordera", ca: "lloguer-vaixell-tordera", ru: "arenda-lodki-tordera" },
  locationBarcelona: { es: "alquiler-barcos-cerca-barcelona", en: "boat-rental-near-barcelona", fr: "location-bateau-pres-barcelone", de: "boot-mieten-nahe-barcelona", nl: "boot-huren-bij-barcelona", it: "noleggio-barca-vicino-barcellona", ca: "lloguer-vaixell-prop-barcelona", ru: "arenda-lodki-ryadom-s-barcelonoi" },
  locationCostaBrava: { es: "alquiler-barcos-costa-brava", en: "boat-rental-costa-brava", fr: "location-bateau-costa-brava", de: "boot-mieten-costa-brava", nl: "boot-huren-costa-brava", it: "noleggio-barca-costa-brava", ca: "lloguer-vaixell-costa-brava", ru: "arenda-lodki-costa-brava" },

  // Category pages
  categoryLicenseFree: { es: "barcos-sin-licencia", en: "boats-without-license", fr: "bateau-sans-permis", de: "boote-ohne-fuehrerschein", nl: "boot-zonder-vaarbewijs", it: "barca-senza-patente", ca: "vaixell-sense-llicencia", ru: "lodka-bez-litsenzii" },
  categoryLicensed: { es: "barcos-con-licencia", en: "boats-with-license", fr: "bateau-avec-permis", de: "boote-mit-fuehrerschein", nl: "boot-met-vaarbewijs", it: "barca-con-patente", ca: "vaixell-amb-llicencia", ru: "lodka-s-litsenziei" },
  // Captained private excursion landing (skipper included, Pacific Craft 625)
  categoryCaptained: { es: "alquiler-barco-con-patron", en: "boat-rental-with-skipper", fr: "location-bateau-avec-skipper", de: "bootsverleih-mit-skipper", nl: "bootverhuur-met-schipper", it: "noleggio-barca-con-skipper", ca: "lloguer-barca-amb-patro", ru: "arenda-lodki-s-kapitanom" },
  // Navigation licence (titulín) pillar page — RD 1188/2025 pivot (2026-08)
  navigationLicense: { es: "licencia-navegacion-titulin", en: "boat-license-course", fr: "permis-bateau-cours", de: "bootsfuehrerschein-kurs", nl: "vaarbewijs-cursus", it: "corso-patente-nautica", ca: "llicencia-navegacio-titulin", ru: "kurs-litsenzii-navigatsii" },

  // Content pages
  blog: { es: "blog", en: "blog", fr: "blog", de: "blog", nl: "blog", it: "blog", ca: "blog", ru: "blog" },
  faq: { es: "faq", en: "faq", fr: "faq", de: "faq", nl: "faq", it: "faq", ca: "faq", ru: "faq" },
  glossary: { es: "glosario", en: "glossary", fr: "glossaire", de: "glossar", nl: "woordenlijst", it: "glossario", ca: "glossari", ru: "glossariy" },
  gallery: { es: "galeria", en: "gallery", fr: "galerie", de: "galerie", nl: "galerij", it: "galleria", ca: "galeria", ru: "galereya" },
  routes: { es: "rutas", en: "routes", fr: "itineraires", de: "routen", nl: "routes", it: "itinerari", ca: "rutes", ru: "marshruty" },
  pricing: { es: "precios", en: "prices", fr: "tarifs", de: "preise", nl: "prijzen", it: "prezzi", ca: "preus", ru: "tseny" },
  testimonials: { es: "testimonios", en: "testimonials", fr: "temoignages", de: "bewertungen", nl: "beoordelingen", it: "recensioni", ca: "testimonis", ru: "otzyvy" },
  giftCards: { es: "tarjetas-regalo", en: "gift-cards", fr: "cartes-cadeaux", de: "geschenkkarten", nl: "cadeaukaarten", it: "buoni-regalo", ca: "targetes-regal", ru: "podarochnye-karty" },
  about: { es: "sobre-nosotros", en: "about", fr: "a-propos", de: "ueber-uns", nl: "over-ons", it: "chi-siamo", ca: "sobre-nosaltres", ru: "o-nas" },
  garantias: { es: "garantias", en: "guarantees", fr: "garanties-meteo", de: "garantien", nl: "garanties", it: "garanzie", ca: "garanties-meteo", ru: "garantii" },
  destinations: { es: "destinos", en: "destinations", fr: "destinations", de: "reiseziele", nl: "bestemmingen", it: "destinazioni", ca: "destinacions", ru: "napravleniya" },
  sharedSailing: { es: "salidas-compartidas", en: "shared-boat-trips", fr: "sorties-bateau-partagees", de: "geteilte-bootsfahrten", nl: "gedeelde-boottochten", it: "gite-barca-condivise", ca: "sortides-compartides", ru: "sovmestnye-progulki" },

  // Jet ski landing pages (partner resale — Jet Ski Blanes)
  jetskiCircuito: { es: "circuito-jet-ski-blanes", en: "jet-ski-circuit-blanes", fr: "circuit-jet-ski-blanes", de: "jet-ski-rundkurs-blanes", nl: "jet-ski-circuit-blanes", it: "circuito-jet-ski-blanes", ca: "circuit-jet-ski-blanes", ru: "jet-ski-krug-blanes" },
  jetskiExcursion: { es: "excursion-jet-ski-blanes-tossa", en: "jet-ski-tour-blanes-tossa", fr: "excursion-jet-ski-blanes-tossa", de: "jet-ski-tour-blanes-tossa", nl: "jet-ski-tour-blanes-tossa", it: "escursione-jet-ski-blanes-tossa", ca: "excursio-jet-ski-blanes-tossa", ru: "ekskursiya-jet-ski-blanes-tossa" },
  efoilBlanes: { es: "efoil-blanes", en: "efoil-blanes", fr: "efoil-blanes", de: "efoil-blanes", nl: "efoil-blanes", it: "efoil-blanes", ca: "efoil-blanes", ru: "efoil-blanes" },
  jetskiHub: { es: "alquiler-moto-de-agua-blanes", en: "jet-ski-rental-blanes", fr: "location-jet-ski-blanes", de: "jetski-mieten-blanes", nl: "jetski-huren-blanes", it: "noleggio-moto-acqua-blanes", ca: "lloguer-moto-aquatica-blanes", ru: "arenda-gidrocikla-blanes" },

  // Scooter rental bridge page (links out to Coast Rent, Lloret de Mar)
  scooters: { es: "alquiler-motos-lloret", en: "scooter-rental-lloret", fr: "location-scooter-lloret", de: "roller-mieten-lloret", nl: "scooter-huren-lloret", it: "noleggio-scooter-lloret", ca: "lloguer-motos-lloret", ru: "arenda-skuterov-lloret" },

  // Boat Club landing (subscription boat club, pre-launch waitlist). "Boat Club" is the
  // brand term people search in every language, so the slug is the same in all 8.
  boatClub: { es: "boat-club-blanes", en: "boat-club-blanes", fr: "boat-club-blanes", de: "boat-club-blanes", nl: "boat-club-blanes", it: "boat-club-blanes", ca: "boat-club-blanes", ru: "boat-club-blanes" },

  // Activities bridge page (Activitatum, sister agency) — everything on the
  // coast that is NOT a boat or a jet ski, which we sell ourselves.
  activities: { es: "actividades-costa-brava", en: "costa-brava-activities", fr: "activites-costa-brava", de: "aktivitaeten-costa-brava", nl: "activiteiten-costa-brava", it: "attivita-costa-brava", ca: "activitats-costa-brava", ru: "aktivnosti-kosta-brava" },

  // Merch shop (collaboration with Laura Cabanas)
  tienda: { es: "tienda", en: "shop", fr: "boutique", de: "shop", nl: "shop", it: "negozio", ca: "botiga", ru: "magazin" },

  // Temporary landing: Blanes fireworks boat trip (July 25-26)
  fuegosBlanes: { es: "fuegos-blanes", en: "blanes-fireworks-boat", fr: "feux-artifice-blanes-bateau", de: "feuerwerk-blanes-boot", nl: "vuurwerk-blanes-boot", it: "fuochi-artificio-blanes-barca", ca: "focs-blanes", ru: "feyerverk-blanes" },

  // Promo campaign landing (ADIOSPEDRO). noindex, not in the sitemaps.
  adiosPedro: { es: "adios-pedro", en: "goodbye-pedro", fr: "adieu-pedro", de: "tschuess-pedro", nl: "doei-pedro", it: "ciao-pedro", ca: "adeu-pedro", ru: "proshchay-pedro" },

  // Dynamic route prefixes
  boatDetail: { es: "barco", en: "boat", fr: "bateau", de: "boot", nl: "boot", it: "barca", ca: "vaixell", ru: "lodka" },
  blogDetail: { es: "blog", en: "blog", fr: "blog", de: "blog", nl: "blog", it: "blog", ca: "blog", ru: "blog" },
  destinationDetail: { es: "destinos", en: "destinations", fr: "destinations", de: "reiseziele", nl: "bestemmingen", it: "destinazioni", ca: "destinacions", ru: "napravleniya" },

  // Activity pages
  activitySnorkel: { es: "excursion-snorkel-barco-blanes", en: "snorkel-boat-trip-blanes", fr: "excursion-snorkel-bateau-blanes", de: "schnorchel-bootsausflug-blanes", nl: "snorkel-boottocht-blanes", it: "escursione-snorkel-barca-blanes", ca: "excursio-snorkel-vaixell-blanes", ru: "snorkel-progulka-na-lodke-blanes" },
  activityFamilies: { es: "barco-familias-costa-brava", en: "family-boat-costa-brava", fr: "bateau-familles-costa-brava", de: "familien-boot-costa-brava", nl: "familieboot-costa-brava", it: "barca-famiglie-costa-brava", ca: "vaixell-families-costa-brava", ru: "lodka-dlya-semei-costa-brava" },
  activitySunset: { es: "paseo-atardecer-barco-blanes", en: "sunset-boat-trip-blanes", fr: "balade-coucher-soleil-bateau-blanes", de: "sonnenuntergang-bootsfahrt-blanes", nl: "zonsondergang-boottocht-blanes", it: "gita-tramonto-barca-blanes", ca: "passeig-posta-sol-vaixell-blanes", ru: "progulka-na-zakate-lodka-blanes" },
  activityFishing: { es: "pesca-barco-blanes", en: "fishing-boat-blanes", fr: "peche-bateau-blanes", de: "angelboot-blanes", nl: "visboot-blanes", it: "pesca-barca-blanes", ca: "pesca-vaixell-blanes", ru: "rybalka-lodka-blanes" },

  // Legal pages
  privacyPolicy: { es: "politica-privacidad", en: "privacy-policy", fr: "politique-confidentialite", de: "datenschutz", nl: "privacybeleid", it: "informativa-privacy", ca: "politica-privacitat", ru: "politika-konfidentsialnosti" },
  termsConditions: { es: "terminos-condiciones", en: "terms-conditions", fr: "conditions-generales", de: "agb", nl: "algemene-voorwaarden", it: "termini-condizioni", ca: "termes-condicions", ru: "usloviya-ispolzovaniya" },
  cookiesPolicy: { es: "politica-cookies", en: "cookies-policy", fr: "politique-cookies", de: "cookie-richtlinie", nl: "cookiebeleid", it: "informativa-cookie", ca: "politica-cookies", ru: "politika-cookie" },
  legalNotice: { es: "aviso-legal", en: "legal-notice", fr: "mentions-legales", de: "impressum", nl: "juridische-mededeling", it: "note-legali", ca: "avis-legal", ru: "pravovaya-informatsiya" },
  // OJO nl/it: hasta 2026-07-29 estas dos entradas repetían el slug de
  // `termsConditions` ("algemene-voorwaarden" / "termini-condizioni").
  // resolveSlug() devuelve entries[0] y el mapa inverso se construye en orden de
  // declaración, así que ganaba termsConditions: el enlace de consentimiento del
  // checkout mostraba OTRO contrato en neerlandés e italiano. Los slugs viejos
  // redirigen desde server/seo/redirects.ts. Lo vigila i18n-routes.test.ts.
  condicionesGenerales: { es: "condiciones-generales", en: "general-conditions", fr: "conditions-de-reservation", de: "allgemeine-bedingungen", nl: "huurvoorwaarden", it: "condizioni-noleggio", ca: "condicions-generals", ru: "obshchie-usloviya" },
  accessibility: { es: "accesibilidad", en: "accessibility", fr: "accessibilite", de: "barrierefreiheit", nl: "toegankelijkheid", it: "accessibilita", ca: "accessibilitat", ru: "dostupnost" },

  // App pages
  login: { es: "login", en: "login", fr: "login", de: "login", nl: "login", it: "login", ca: "login", ru: "login" },
  crm: { es: "crm", en: "crm", fr: "crm", de: "crm", nl: "crm", it: "crm", ca: "crm", ru: "crm" },
  myAccount: { es: "mi-cuenta", en: "my-account", fr: "mon-compte", de: "mein-konto", nl: "mijn-account", it: "mio-account", ca: "el-meu-compte", ru: "moy-akkaunt" },
  booking: { es: "booking", en: "booking", fr: "booking", de: "booking", nl: "booking", it: "booking", ca: "booking", ru: "booking" },
  onboarding: { es: "onboarding", en: "onboarding", fr: "onboarding", de: "onboarding", nl: "onboarding", it: "onboarding", ca: "onboarding", ru: "onboarding" },
  cancel: { es: "cancel", en: "cancel", fr: "cancel", de: "cancel", nl: "cancel", it: "cancel", ca: "cancel", ru: "cancel" },
  clientDashboard: { es: "mi-cuenta", en: "my-account", fr: "mon-compte", de: "mein-konto", nl: "mijn-account", it: "mio-account", ca: "el-meu-compte", ru: "moy-akkaunt" },
} as const satisfies Record<string, SlugMap>;

export type PageKey = keyof typeof ROUTE_SLUGS;

// Page keys whose URL takes a third segment (/:lang/:slug/:param). The SPA router
// (App.tsx DYNAMIC_KEY_MAP + the /:lang/crm/:tab? route) accepts a 3rd segment ONLY for these;
// the server uses it to 404 junk like /es/barcos-con-licencia/x. "blog", "destinations" and
// "crm" are listed because resolveSlug() returns them (first in ROUTE_SLUGS) before
// blogDetail/destinationDetail; their slug strings are identical in every language.
export const DYNAMIC_PAGE_KEYS: readonly PageKey[] = [
  "boatDetail",
  "blogDetail",
  "blog",
  "destinationDetail",
  "destinations",
  "cancel",
  "crm",
];

// Dynamic keys that have NO page of their own without the third segment
// (/es/barco, /es/cancel are empty shells: the SPA renders its 404).
export const DETAIL_ONLY_PAGE_KEYS: readonly PageKey[] = ["boatDetail", "cancel", "blogDetail", "destinationDetail"];

/**
 * Escola Nàutica Blanes hub (the school's course page). It exists ONLY in es/ca/en, the languages
 * the school speaks (shared/escolaNauticaHub.ts), while ROUTE_SLUGS requires all 8: a slot per
 * unsupported language would be a fake slug that every `Object.values(ROUTE_SLUGS)` loop (hreflang,
 * sitemaps, redirects) would have to know to skip. So, like the programmatic matrix pages, the hub
 * lives OUTSIDE ROUTE_SLUGS and its three language/slug pairs are checked here. In de/fr/it/nl/ru
 * every hub URL is a real 404 (isValidSPARoute, pathToStaticMetaKey, App.tsx PageResolver).
 * STATIC_META and TRANSLATED_STATIC_PATHS are keyed by the ES slug, like every static page.
 */
export const SCHOOL_HUB_SLUGS = {
  es: "escuela-nautica-blanes",
  ca: "escola-nautica-blanes",
  en: "nautical-school-blanes",
} as const;

export type SchoolHubLang = keyof typeof SCHOOL_HUB_SLUGS;

export const SCHOOL_HUB_META_KEY = `/${SCHOOL_HUB_SLUGS.es}`;

export function isSchoolHubLang(lang: string): lang is SchoolHubLang {
  return (Object.keys(SCHOOL_HUB_SLUGS) as string[]).includes(lang);
}

export function isSchoolHubSlug(slug: string): boolean {
  return (Object.values(SCHOOL_HUB_SLUGS) as string[]).includes(slug);
}

/** `/es/escuela-nautica-blanes`, or null in a language that has no hub (never build the URL by hand). */
export function getSchoolHubPath(lang: string): string | null {
  return isSchoolHubLang(lang) ? `/${lang}/${SCHOOL_HUB_SLUGS[lang]}` : null;
}

export function getSlugForPage(pageKey: PageKey, lang: LangCode): string {
  return ROUTE_SLUGS[pageKey][lang];
}

export function getLocalizedPath(
  pageKey: PageKey,
  lang: LangCode,
  params?: { slug?: string }
): string {
  const slug = getSlugForPage(pageKey, lang);

  if (pageKey === "home") {
    return `/${lang}/`;
  }

  const base = `/${lang}/${slug}`;

  if (params?.slug) {
    return `${base}/${params.slug}`;
  }

  return base;
}

// Lazy-initialized reverse lookup cache: slug -> Array<{ pageKey, lang }>
let reverseMap: Map<string, Array<{ pageKey: PageKey; lang: TranslatedLang }>> | null = null;

function getReverseMap(): Map<string, Array<{ pageKey: PageKey; lang: TranslatedLang }>> {
  if (reverseMap) return reverseMap;

  reverseMap = new Map();
  const pageKeys = Object.keys(ROUTE_SLUGS) as PageKey[];

  for (const pageKey of pageKeys) {
    const slugMap = ROUTE_SLUGS[pageKey];
    for (const tl of TRANSLATED_LANGS) {
      const slug = slugMap[tl];
      if (slug === "") continue; // skip home empty slugs
      const entries = reverseMap.get(slug) ?? [];
      entries.push({ pageKey, lang: tl });
      reverseMap.set(slug, entries);
    }
  }

  return reverseMap;
}

export function resolveSlug(slug: string): { pageKey: PageKey } | null {
  const map = getReverseMap();
  const entries = map.get(slug);
  if (!entries || entries.length === 0) return null;
  return { pageKey: entries[0].pageKey };
}

export function switchLanguagePath(currentPath: string, targetLang: LangCode): string {
  const segments = currentPath.split("/").filter(Boolean);

  if (segments.length === 0) {
    return `/${targetLang}/`;
  }

  const sourceLang = segments[0];
  if (!isValidLang(sourceLang)) {
    return `/${targetLang}/`;
  }

  // Path is just /:lang/ (home)
  if (segments.length === 1) {
    return `/${targetLang}/`;
  }

  const sourceSlug = segments[1];

  // The hub has no equivalent in de/fr/it/nl/ru: switching language from it lands on that language's home.
  if (isSchoolHubSlug(sourceSlug) && segments.length === 2) {
    return getSchoolHubPath(targetLang) ?? `/${targetLang}/`;
  }

  const map = getReverseMap();
  const entries = map.get(sourceSlug);

  if (!entries || entries.length === 0) {
    return `/${targetLang}/${segments.slice(1).join("/")}`;
  }

  // For dynamic routes, find the entry matching a dynamic page key
  const remainingSegments = segments.slice(2);
  const hasDynamicParam = remainingSegments.length > 0;

  let resolvedEntry: { pageKey: PageKey; lang: TranslatedLang } | undefined;

  if (hasDynamicParam) {
    resolvedEntry = entries.find((e) => DYNAMIC_PAGE_KEYS.includes(e.pageKey));
  }

  if (!resolvedEntry) {
    const sourceTl = sourceLang as TranslatedLang;
    resolvedEntry = entries.find((e) => e.lang === sourceTl) ?? entries[0];
  }

  const targetSlug = getSlugForPage(resolvedEntry.pageKey, targetLang);
  const basePath = `/${targetLang}/${targetSlug}`;

  if (hasDynamicParam) {
    return `${basePath}/${remainingSegments.join("/")}`;
  }

  return basePath;
}

export function isValidLang(lang: string): lang is LangCode {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(lang);
}

// Keys whose slugs are data (blog posts, destinations) or app screens: never "foreign".
const FOREIGN_SLUG_EXEMPT_KEYS: readonly PageKey[] = ["crm", "blog", "blogDetail", "destinations", "destinationDetail"];

// Keys whose /:lang/:slug/:param URL is CONTENT read from the DB (a boat, a post, a destination).
// "blog" and "destinations" are listed because resolveSlug() returns them before the detail keys.
const CONTENT_DETAIL_KEYS: readonly PageKey[] = ["boatDetail", "blogDetail", "blog", "destinationDetail", "destinations"];

/**
 * True for /:lang/:contentSlug/:param in ANY language (/en/boat/x, /fr/bateau/x, /de/boot/x...) and for the
 * legacy unprefixed /(blog|barco|destinos)/:param. When the server cannot resolve one of these it is a real
 * 404: answering 200 with the SPA shell is a soft 404 carrying the home's title and canonical.
 */
export function isDynamicContentPath(pathname: string): boolean {
  const segments = pathname.split("/").filter(Boolean);
  const rest = segments.length > 0 && isValidLang(segments[0]) ? segments.slice(1) : segments;
  if (rest.length !== 2) return false;
  return !!getReverseMap().get(rest[0])?.some((e) => CONTENT_DETAIL_KEYS.includes(e.pageKey));
}

// Screens of the app (account, CRM, booking, cancel link): never search results.
const APP_PAGE_KEYS: readonly PageKey[] = ["login", "crm", "myAccount", "clientDashboard", "booking", "onboarding", "cancel"];
const LEGACY_APP_SEGMENTS: readonly string[] = ["login", "crm", "mi-cuenta", "client", "booking", "onboarding", "cancel"];

/** True for /:lang/login|mi-cuenta|crm|booking|onboarding|cancel[/...] in any language and their unprefixed legacy forms. */
export function isAppPagePath(pathname: string): boolean {
  const segments = pathname.split("/").filter(Boolean);
  const prefixed = segments.length > 0 && isValidLang(segments[0]);
  const first = (prefixed ? segments[1] : segments[0]) ?? "";
  if (!first) return false;
  if (!prefixed) return LEGACY_APP_SEGMENTS.includes(first);
  return !!getReverseMap().get(first)?.some((e) => APP_PAGE_KEYS.includes(e.pageKey));
}

/**
 * True when /:lang/:slug[/param] uses a slug that exists ONLY in other languages
 * (/fr/alquiler-barcos-tossa-de-mar, /de/barco/excursion-privada): the same content
 * would be served under two URLs. Slugs shared with the prefix language (blog, faq, shop,
 * efoil-blanes...), unknown slugs (matrix pages, old Wix paths) and exempt keys give false.
 * Callers redirect to switchLanguagePath(pathname, lang).
 */
export function isForeignLanguageSlug(pathname: string): boolean {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length < 2 || segments.length > 3 || !isValidLang(segments[0])) return false;
  // Hub: another language's slug inside es/ca/en is a duplicate (301 to its own slug); inside any other
  // language it is not "foreign", it is a 404 (there is no page to redirect to).
  if (isSchoolHubSlug(segments[1])) {
    return segments.length === 2 && isSchoolHubLang(segments[0]) && SCHOOL_HUB_SLUGS[segments[0]] !== segments[1];
  }
  const entries = getReverseMap().get(segments[1]);
  if (!entries || entries.length === 0) return false;
  if (entries.some((e) => e.lang === segments[0])) return false;
  if (entries.some((e) => FOREIGN_SLUG_EXEMPT_KEYS.includes(e.pageKey))) return false;
  const detailOnly = entries.every((e) => DETAIL_ONLY_PAGE_KEYS.includes(e.pageKey));
  // A third segment only makes sense on a detail key; a detail key without one is a 404, not a duplicate.
  return segments.length === 3 ? detailOnly : !detailOnly;
}

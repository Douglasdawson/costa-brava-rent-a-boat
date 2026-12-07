import { getLocalizedPath } from "./i18n-routes";

/**
 * The six school guides published in the blog (server/seeds/blogSchoolSeed.ts): single source of their
 * slugs and titles for the hub of Escola Nàutica Blanes (page + crawler body) and for the guides' own
 * "more guides" links. The slug is the Spanish one in every language (blog posts have one slug).
 */
export type SchoolGuideLang = "es" | "ca" | "en";

export const SCHOOL_GUIDES: ReadonlyArray<{ slug: string; title: Record<SchoolGuideLang, string> }> = [
  {
    "slug": "reconocimiento-psicofisico-nautico",
    "title": {
      "es": "El reconocimiento psicofísico náutico: qué es y dónde hacerlo",
      "ca": "El reconeixement psicofísic nàutic: què és i on fer-lo",
      "en": "Boating medical certificate in Spain: what it is and where to get it"
    }
  },
  {
    "slug": "licencia-de-navegacion-con-16-o-17-anos",
    "title": {
      "es": "Sacarse la Licencia de Navegación con 16 o 17 años",
      "ca": "Treure's la Llicència de Navegació amb 16 o 17 anys",
      "en": "Getting the Licencia de Navegación at 16 or 17"
    }
  },
  {
    "slug": "licencia-pnb-o-per-cual-necesitas",
    "title": {
      "es": "Licencia, PNB o PER: cuál necesitas según lo que quieras hacer",
      "ca": "Llicència, PNB o PER: quina necessites segons el que vulguis fer",
      "en": "Licencia, PNB or PER: which Spanish boating licence you need"
    }
  },
  {
    "slug": "por-que-la-licencia-no-tiene-examen",
    "title": {
      "es": "Por qué la Licencia de Navegación no tiene examen y el PER sí",
      "ca": "Per què la Llicència de Navegació no té examen i el PER sí",
      "en": "Why the Licencia de Navegación has no exam and the PER does"
    }
  },
  {
    "slug": "la-teoria-de-la-licencia-es-presencial",
    "title": {
      "es": "Por qué la teoría de la Licencia de Navegación tiene que ser presencial",
      "ca": "Per què la teoria de la Llicència de Navegació ha de ser presencial",
      "en": "Why the Licencia de Navegación theory has to be in person"
    }
  },
  {
    "slug": "quien-puede-ensenarte-a-navegar",
    "title": {
      "es": "Quién puede enseñarte a navegar: PPER, PER y el artículo 31.1.b",
      "ca": "Qui pot ensenyar-te a navegar: PPER, PER i l'article 31.1.b",
      "en": "Who can teach you to handle a boat: PPER, PER and article 31.1.b"
    }
  }
];

/** Heading of the guides block in the hub. */
export const SCHOOL_GUIDES_HEADING: Record<SchoolGuideLang, string> = {
  es: "Guías para sacarte la licencia",
  ca: "Guies per treure't la llicència",
  en: "Guides to getting your licence",
};

export function isSchoolGuideLang(lang: string): lang is SchoolGuideLang {
  return lang === "es" || lang === "ca" || lang === "en";
}

/** Guides of a language with their blog path (/es/blog/<slug>); empty outside es/ca/en. */
export function schoolGuideLinks(lang: string): Array<{ slug: string; title: string; href: string }> {
  if (!isSchoolGuideLang(lang)) return [];
  return SCHOOL_GUIDES.map((g) => ({ slug: g.slug, title: g.title[lang], href: `${getLocalizedPath("blog", lang)}/${g.slug}` }));
}

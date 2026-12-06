/**
 * Guards for two SEO regressions found in the 2026-12-03 audit:
 *  1. /es/sobre-nosotros and /es/glosario had no STATIC_META entry, so resolveMeta returned null and
 *     serveWithSEO sent the raw index.html: the HOME title, description and canonical, no h1.
 *  2. /sitemap-blog.xml announced the two Tossa duplicates that the redirect middleware 301s.
 */
import { describe, it, expect, vi, afterAll } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";

const DEST = vi.hoisted(() => ({
  slug: "cala-bona",
  name: "Cala Bona",
  description: "Cala de aguas turquesa a 15 minutos del puerto de Blanes.",
  content: "# Cala Bona: Paraíso Turquesa\n\nIntro de la cala.\n\n## Por qué visitar Cala Bona\n\n- **Aguas cristalinas**: más de 10 metros\n- **Protegida del viento**: ideal para fondear\n\n## Actividades\n\n1. **Snorkel**: peces mediterráneos\n2. **Natación**: baño refrescante",
  metaDescription: "Descubre Cala Bona en barco desde Blanes.",
  distanceFromPort: "2.5 km (15-20 min)",
  nearbyAttractions: ["Snorkel", "Fondeo seguro"],
  recommendedBoats: ["1", "2"],
  coordinates: { lat: 41.7, lng: 2.8 },
  featuredImage: null,
  isPublished: true,
}));

const POSTS = vi.hoisted(() => {
  // sitemaps.ts pulls in auth-middleware (needs JWT_SECRET). The DB URL is a dummy so dotenv can
  // never hand this test a real connection string (./db is mocked anyway).
  process.env.JWT_SECRET = "t".repeat(40);
  process.env.ADMIN_PIN = "123456";
  process.env.BASE_URL = "https://www.costabravarentaboat.com"; // vitest leaves it empty
  process.env.DATABASE_URL = "postgres://u:p@127.0.0.1:1/x";
  const base = { isPublished: true, updatedAt: "2026-09-30T10:00:00Z", publishedAt: "2026-03-18T10:00:00Z", featuredImage: null };
  return [
    { ...base, slug: "excursion-barco-tossa-de-mar-desde-blanes", title: "Dup 1", titleByLang: { en: "Dup 1 en" } },
    { ...base, slug: "barco-tossa-de-mar-desde-blanes", title: "Dup 2", titleByLang: { en: "Dup 2 en", fr: "Dup 2 fr" } },
    { ...base, slug: "alquiler-barco-tossa-de-mar-desde-blanes", title: "Target", titleByLang: { en: "Target en" } },
  ];
});

vi.mock("./storage", async () => {
  const handler = (k: string | symbol) => {
    if (k === "getAllBlogPosts") return async () => POSTS;
    if (k === "getDestinationBySlug") return async (slug: string) => (slug === DEST.slug ? DEST : undefined);
    return async () => [];
  };
  return {
    storage: new Proxy({}, { get: (_t, k) => handler(k) }),
    shopRepo: new Proxy({}, { get: () => async () => [] }),
  };
});
vi.mock("./db", () => ({ db: { select: () => { throw new Error("no db in tests"); } }, pool: {} }));
vi.mock("./lib/businessStatsCache", () => ({
  getCurrentStats: () => ({ rating: 4.8, userRatingCount: 300, reviews: [] }),
  getCurrentRating: () => 4.8,
  getCurrentReviewCount: () => 300,
}));
vi.mock("./seo/thinContentGuard", () => ({ shouldNoindexThinContent: async () => false }));

import express from "express";
import request from "supertest";
import { serveWithSEO } from "./seoInjector";
import { registerSitemapRoutes } from "./routes/sitemaps";
import { TOSSA_DUPLICATE_REDIRECTS } from "./seo/redirects";
import { getSEOConfig } from "../client/src/utils/seo-config";
import { es } from "../client/src/i18n/es";
import { postEraMeta, SEO_PAGE_TO_META_KEY } from "../shared/postEraMeta";
import { getSlugForPage, type PageKey } from "../shared/i18n-routes";

const HOME_URL = "https://www.costabravarentaboat.com";
const HOME_TITLE = "HOME-TITLE-DO-NOT-LEAK";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "static-meta-"));
fs.writeFileSync(
  path.join(tmp, "index.html"),
  `<!doctype html><html><head><title>${HOME_TITLE}</title><meta name="description" content="home description"><link rel="canonical" href="${HOME_URL}"><meta property="og:description" content="home og"></head><body><div id="root"></div></body></html>`,
);
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

const app = express();
registerSitemapRoutes(app);
app.get("*", (req, res) => serveWithSEO(req, res, tmp));

const tag = (html: string, re: RegExp) => html.match(re)?.[1] ?? "";

describe("about and glossary serve their own SSR meta", () => {
  it.each([
    ["/es/sobre-nosotros", "Sobre Nosotros | Costa Brava Rent a Boat Blanes", /Empresa familiar de alquiler de barcos/],
    ["/es/glosario", "Glosario Náutico: términos y titulaciones | Blanes", /Diccionario práctico de términos náuticos/],
  ])("%s", async (route, title, desc) => {
    const r = await request(app).get(route).set("User-Agent", "Googlebot");
    expect(r.status).toBe(200);
    expect(tag(r.text, /<title>([^<]*)<\/title>/)).toBe(title);
    expect(r.text).not.toContain(HOME_TITLE);
    expect(tag(r.text, /<link rel="canonical" href="([^"]*)"/)).toBe(`${HOME_URL}${route}`);
    expect(tag(r.text, /<meta name="description" content="([^"]*)"/)).toMatch(desc);
    expect(r.text).toMatch(/<h1>[^<]+<\/h1>/);
    expect(r.text).not.toMatch(/noindex/);
  });
});

const unescape = (v: string) => v.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const jsonLd = (html: string) => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
  const j = JSON.parse(m[1]);
  return j["@graph"] ?? [j];
});

// SSR = client rule: the title/description a crawler gets must be the ones the hydrated page sets.
describe("SSR meta equals seo-config (es)", () => {
  it.each([
    ["/es/alquiler-barcos-tossa-de-mar", "locationTossa"],
    ["/es/rutas", "routes"],
    ["/es/galeria", "gallery"],
    ["/es/testimonios", "testimonios"],
    ["/es/blog", "blog"],
    ["/es/faq", "faq"],
    ["/es/tarjetas-regalo", "giftCards"],
    ["/es/politica-privacidad", "privacyPolicy"],
    ["/es/terminos-condiciones", "termsConditions"],
    ["/es/politica-cookies", "cookiesPolicy"],
    ["/es/condiciones-generales", "condicionesGenerales"],
  ])("%s", async (route, page) => {
    const r = await request(app).get(route).set("User-Agent", "Googlebot");
    const cfg = getSEOConfig(page, "es");
    const title = unescape(tag(r.text, /<title>([^<]*)<\/title>/));
    const desc = unescape(tag(r.text, /<meta name="description" content="([^"]*)"/));
    expect(title).toBe(cfg.title);
    expect(desc).toBe(cfg.description);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(desc.length).toBeLessThanOrEqual(160);
  });
});

describe("money pages carry an SSR body", () => {
  it("/es/precios: h1, seasons, includes, notes and the 4 FAQ as h3 + p", async () => {
    const r = await request(app).get("/es/precios").set("User-Agent", "Googlebot");
    expect(tag(r.text, /<h1>([^<]+)<\/h1>/)).toBe("Precios Alquiler de Barcos en Blanes");
    expect(r.text).toContain("Temporada Baja");
    expect(r.text).toContain("Temporada Alta");
    expect(r.text).toContain("¿Qué incluye el precio?");
    expect(r.text).toContain("Información importante");
    expect(r.text.match(/<h3>[^<]+<\/h3>\n<p>/g)).toHaveLength(4);
    expect(r.text).not.toMatch(/\{\w+\}/);
  });

  it("/es/alquiler-barcos-cerca-barcelona: h1, body and FAQPage + BreadcrumbList", async () => {
    const r = await request(app).get("/es/alquiler-barcos-cerca-barcelona").set("User-Agent", "Googlebot");
    expect(tag(r.text, /<h1>([^<]+)<\/h1>/)).toBe("Alquiler de Barcos cerca de Barcelona");
    for (const h of ["Por qué alquilar en Blanes y no en Barcelona", "En coche", "En tren", "En autobús", "Excursión con patrón", "Barcos con licencia"]) {
      expect(r.text).toContain(h);
    }
    expect(r.text).not.toMatch(/\{\w+\}/);
    // 3 FAQ in the body (h3 + p) after the why/how/boats blocks.
    expect(r.text).toContain("¿Cuánto se tarda de Barcelona a Blanes?");
    const nodes = jsonLd(r.text);
    const faq = nodes.find((n) => n["@type"] === "FAQPage");
    expect(faq.mainEntity).toHaveLength(3);
    expect(nodes.some((n) => n["@type"] === "BreadcrumbList")).toBe(true);
  });
});

describe("home /es/", () => {
  it("meta fits the snippet, mirrors seo-config and the h1 leads with rental + Boat Club", async () => {
    const r = await request(app).get("/es/").set("User-Agent", "Googlebot");
    const cfg = getSEOConfig("home", "es");
    const desc = unescape(tag(r.text, /<meta name="description" content="([^"]*)"/));
    expect(desc).toBe(cfg.description);
    expect(desc.length).toBeLessThanOrEqual(160);
    expect(unescape(tag(r.text, /<meta property="og:description" content="([^"]*)"/))).toBe(cfg.ogDescription);
    expect(cfg.ogDescription!.length).toBeLessThanOrEqual(160);
    expect(tag(r.text, /<h1>([^<]+)<\/h1>/)).toBe("Alquiler de barcos, Boat Club\ny escuela náutica en Blanes, Costa Brava");
    // The school is never promised in present tense in the title/description.
    expect(desc).not.toMatch(/escuela/i);
  });

  it("the three business lines are real links in the SSR body", async () => {
    const r = await request(app).get("/es/").set("User-Agent", "Googlebot");
    for (const [name, path] of [
      ["Alquiler de barcos", "/es/barcos-con-licencia"],
      ["Boat Club", "/es/boat-club-blanes"],
      ["Escuela náutica", "/es/licencia-navegacion-titulin"],
    ]) {
      expect(r.text).toMatch(new RegExp(`<p><a href="[^"]*${path}">${name}</a>: `));
    }
  });

  it("JSON-LD: knowsAbout lists Boat Club and the site navigation reaches the three verticals", async () => {
    const r = await request(app).get("/es/").set("User-Agent", "Googlebot");
    const nodes = jsonLd(r.text);
    expect(nodes.find((n) => n["@type"] === "LocalBusiness").knowsAbout).toContain("Boat Club");
    const urls = nodes.find((n) => n["@type"] === "ItemList").itemListElement.map((i: { url: string }) => i.url.replace(HOME_URL, ""));
    for (const u of ["/es/boat-club-blanes", "/es/licencia-navegacion-titulin", "/es/alquiler-barco-con-patron"]) expect(urls).toContain(u);
  });
});

describe("/es/licencia-navegacion-titulin", () => {
  it("SSR body is structured (h2/h3), carries the 6 FAQ answers and links the Boat Club", async () => {
    const r = await request(app).get("/es/licencia-navegacion-titulin").set("User-Agent", "Googlebot");
    expect(tag(r.text, /<h1>([^<]+)<\/h1>/)).toBe("Licencia de Navegación (Titulín) en Blanes: qué es y qué lanchas puedes llevar");
    expect((r.text.match(/<h2>/g) ?? []).length).toBeGreaterThanOrEqual(4);
    expect((r.text.match(/<h3>/g) ?? []).length).toBeGreaterThanOrEqual(7);
    expect(r.text).toContain("<h3>¿Y si no quiero sacarme ningún título?</h3>");
    expect(r.text).toContain('<a href="/es/boat-club-blanes">');
  });
});

describe("category pages SSR (es)", () => {
  const get = async (path: string) => (await request(app).get(path).set("User-Agent", "Googlebot")).text;

  it("licensed: h2 sections, 9 FAQ as h3 + p, links Boat Club, no empty lists", async () => {
    const t = await get("/es/barcos-con-licencia");
    expect((t.match(/<h2>/g) ?? []).length).toBeGreaterThanOrEqual(5);
    expect((t.match(/<h3>/g) ?? []).length).toBeGreaterThanOrEqual(9);
    expect(t).toContain('<a href="/es/boat-club-blanes">');
    expect(t).not.toMatch(/<ul>\s*<\/ul>/);
  });

  it("captained: h2 sections and every FAQ as h3 + p", async () => {
    const t = await get("/es/alquiler-barco-con-patron");
    expect((t.match(/<h2>/g) ?? []).length).toBeGreaterThanOrEqual(6);
    expect((t.match(/<h3>/g) ?? []).length).toBeGreaterThanOrEqual(8);
  });

  it("licence-free: no empty <ul>, links the other verticals and never itself", async () => {
    const t = await get("/es/barcos-sin-licencia");
    expect(t).not.toMatch(/<ul>\s*<\/ul>/);
    for (const p of ["barcos-con-licencia", "alquiler-barco-con-patron", "precios", "boat-club-blanes", "licencia-navegacion-titulin"]) {
      expect(t).toContain(`href="/es/${p}"`);
    }
    expect(t).not.toContain('href="/es/barcos-sin-licencia"');
  });
});

describe("locations: post-era meta fits the snippet (es)", () => {
  const PAGES = [
    "locationBlanes", "locationLloret", "locationMalgrat", "locationSantaSusanna", "locationCalella",
    "locationPinedaDeMar", "locationPalafolls", "locationTordera", "locationBarcelona", "locationCostaBrava",
  ];
  it.each(PAGES)("%s: title <= 65, description <= 160, names the titulin or a skipper", (key) => {
    const mk = SEO_PAGE_TO_META_KEY[key] ?? `/${getSlugForPage(key as PageKey, "es")}`;
    const m = postEraMeta(mk, "es", { title: "x", description: "y" }, new Date("2026-12-03T12:00:00+01:00"));
    expect(m.title).not.toBe("x");
    expect(m.title.length, m.title).toBeLessThanOrEqual(65);
    expect(m.description.length, m.description).toBeLessThanOrEqual(160);
    expect(`${m.title} ${m.description}`).toMatch(/titul|licencia de navegaci|patr[óo]n/i);
  });
});

describe("/es/destinos/:slug SSR body", () => {
  it("serves one h1, the sheet content, the nearby list and the internal links", async () => {
    const r = await request(app).get("/es/destinos/cala-bona").set("User-Agent", "Googlebot");
    expect(r.status).toBe(200);
    expect((r.text.match(/<h1>/g) ?? []).length).toBe(1);
    expect(r.text).toContain("<h1>Cala Bona</h1>");
    expect(r.text).toContain("Distancia desde el puerto: 2.5 km (15-20 min).");
    // the Markdown "# " title is demoted, never a second h1
    expect(r.text).toContain("<h2>Cala Bona: Paraíso Turquesa</h2>");
    expect(r.text).toContain("<strong>Aguas cristalinas</strong>");
    expect(r.text).toMatch(/<ol>\s*<li><strong>Snorkel<\/strong>/);
    expect(r.text).toContain("<h2>Atracciones cercanas</h2>");
    for (const p of ["destinos", "alquiler-barcos-blanes", "barcos-con-licencia", "alquiler-barco-con-patron", "precios"]) {
      expect(r.text).toContain(`href="/es/${p}"`);
    }
  });
});

describe("satellite towns SSR (es)", () => {
  const SLUGS = [
    "alquiler-barcos-malgrat-de-mar", "alquiler-barcos-santa-susanna", "alquiler-barcos-calella",
    "alquiler-barcos-pineda-de-mar", "alquiler-barcos-palafolls", "alquiler-barcos-tordera", "alquiler-barcos-cerca-barcelona",
  ];
  it.each(SLUGS)("%s: one h1, h2 sections and the four money links", async (slug) => {
    const r = await request(app).get(`/es/${slug}`).set("User-Agent", "Googlebot");
    expect(r.status).toBe(200);
    expect((r.text.match(/<h1>/g) ?? []).length).toBe(1);
    expect((r.text.match(/<h2>/g) ?? []).length).toBeGreaterThanOrEqual(2);
    for (const p of ["barcos-con-licencia", "alquiler-barco-con-patron", "precios", "alquiler-barcos-blanes"]) {
      expect(r.text).toContain(`href="/es/${p}"`);
    }
  });
});

describe("occasion matrix (es)", () => {
  const pages = es.occasionMatrix.pages as Record<string, { seoTitle: string; seoDescription: string }>;

  it("the 16 combos fit the snippet: title <= 65, description <= 160", () => {
    const ids = Object.keys(pages);
    expect(ids).toHaveLength(16);
    for (const id of ids) {
      expect(pages[id].seoTitle.length, `${id} title: ${pages[id].seoTitle}`).toBeLessThanOrEqual(65);
      expect(pages[id].seoDescription.length, `${id} description`).toBeLessThanOrEqual(160);
      expect(`${pages[id].seoTitle}${pages[id].seoDescription}`, id).not.toMatch(/[\u2013\u2014]|sin licencia/i);
    }
  });

  it.each([
    ["snorkel-blanes", "excursion-snorkel-barco-blanes", "alquiler-barcos-blanes"],
    ["atardecer-lloret-de-mar", "paseo-atardecer-barco-blanes", "alquiler-barcos-lloret-de-mar"],
  ])("/es/%s links its parent activity (%s) and parent location (%s)", async (slug, activity, location) => {
    const r = await request(app).get(`/es/${slug}`).set("User-Agent", "Googlebot");
    expect(r.status).toBe(200);
    for (const p of [activity, location, "precios", "barcos-con-licencia", "alquiler-barco-con-patron"]) {
      expect(r.text).toContain(`href="/es/${p}"`);
    }
  });

  it("SSR body links the location, the categories, pricing and the Boat Club (never licence-free)", async () => {
    const r = await request(app).get("/es/snorkel-blanes").set("User-Agent", "Googlebot");
    expect(r.status).toBe(200);
    for (const p of ["alquiler-barcos-blanes", "barcos-con-licencia", "alquiler-barco-con-patron", "precios", "boat-club-blanes"]) {
      expect(r.text).toContain(`href="/es/${p}"`);
    }
    expect(r.text).not.toContain("barcos-sin-licencia");
  });
});

describe("/sitemap-blog.xml", () => {
  it("never announces a slug that the redirect middleware 301s", async () => {
    const r = await request(app).get("/sitemap-blog.xml");
    expect(r.status).toBe(200);
    const locs = [...r.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(HOME_URL, ""));
    const redirected = Object.keys(TOSSA_DUPLICATE_REDIRECTS).filter((p) => /^\/[a-z]{2}\/blog\//.test(p));
    expect(redirected.length).toBeGreaterThan(0);
    for (const p of redirected) expect(locs, p).not.toContain(p);
    // The surviving post is still there (the filter is not a blanket drop).
    expect(locs).toContain("/es/blog/alquiler-barco-tossa-de-mar-desde-blanes");
  });
});

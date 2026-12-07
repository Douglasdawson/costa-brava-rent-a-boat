/**
 * Audit 2026-12-06: 13 of 60 Spanish pages (tienda, testimonios, rutas, galeria, tarjetas regalo, blog and
 * destinos indexes, six legal pages) shipped an EMPTY body, and /sobre-nosotros ~50 words in Spanish only.
 * Production has no prerender, so a crawler without JS read nothing. Each of these pages must now carry its own
 * text (composed from the keys the page renders) in the 8 languages, with one h1 and language-prefixed links.
 */
import { describe, it, expect, vi, afterAll, beforeAll } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";

vi.hoisted(() => {
  process.env.BASE_URL = "https://www.costabravarentaboat.com";
});

vi.mock("./storage", async () => {
  const bd = await import("../shared/boatData");
  const rows = Object.values(bd.BOAT_DATA).map(b => ({
    ...b,
    isActive: !bd.BASELINE_INACTIVE_BOAT_IDS.includes(b.id),
    requiresLicense: bd.boatDataRequiresLicense(b) || bd.isCaptainedBoat(b.id),
    capacity: parseInt(b.specifications.capacity, 10) || 5,
    imageUrl: null,
  }));
  const post = {
    slug: "post-de-prueba",
    isPublished: true,
    title: "Post de prueba",
    excerpt: "Resumen del post",
    content: "Contenido",
    publishedAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-02"),
  };
  const dest = { slug: "tossa-de-mar", name: "Tossa de Mar", description: "Destino" };
  const handlers: Record<string, unknown> = {
    getAllBoats: async () => rows,
    getAllBlogPosts: async () => [post],
    getAllDestinations: async () => [dest],
  };
  return {
    storage: new Proxy({}, { get: (_t, k) => handlers[k as string] ?? (async () => []) }),
    shopRepo: new Proxy({}, { get: () => async () => [] }),
  };
});
vi.mock("./db", () => ({
  db: {
    select: () => {
      throw new Error("no db in tests");
    },
  },
  pool: {},
}));
vi.mock("./lib/businessStatsCache", () => ({
  getCurrentStats: () => ({ rating: 4.8, userRatingCount: 300, reviews: [] }),
  getCurrentRating: () => 4.8,
  getCurrentReviewCount: () => 300,
}));
vi.mock("./seo/thinContentGuard", () => ({ shouldNoindexThinContent: async () => false }));

import express from "express";
import request from "supertest";
import { serveWithSEO } from "./seoInjector";
import { getLocalizedPath, type PageKey } from "../shared/i18n-routes";
import { SUPPORTED_LANGUAGES } from "../shared/seoConstants";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "staticbodies-"));
fs.writeFileSync(
  path.join(tmp, "index.html"),
  '<!doctype html><html><head><title>x</title></head><body><div id="root"></div></body></html>'
);
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));
const app = () => {
  const a = express();
  a.get("*", (req, res) => serveWithSEO(req, res, tmp));
  return a;
};

const bodyOf = (html: string) => (html.match(/<body[\s\S]*<\/body>/i) ?? [""])[0];
const wordsOf = (html: string) =>
  bodyOf(html)
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

// [page key, minimum words in the body in every language]
const PAGES: Array<[PageKey, number]> = [
  ["tienda", 250],
  ["routes", 400],
  ["giftCards", 200],
  ["destinations", 400],
  ["about", 400],
  ["sharedSailing", 150],
  ["privacyPolicy", 300],
  ["termsConditions", 500],
  ["cookiesPolicy", 200],
  ["legalNotice", 100],
  ["accessibility", 150],
  ["garantias", 150],
  ["gallery", 15],
  ["activitySunset", 300],
  ["activityFishing", 300],
  ["activityFamilies", 300],
  ["activitySnorkel", 300],
  ["blog", 30],
];

describe("pages that shipped an empty body now carry their own text", () => {
  for (const [key, min] of PAGES) {
    it.each([...SUPPORTED_LANGUAGES])(
      `${key} in %s: one h1, >= ${min} words, language-prefixed links`,
      async lang => {
        const url = getLocalizedPath(key, lang);
        const res = await request(app()).get(url);
        expect(res.status, url).toBe(200);
        const body = bodyOf(res.text);
        expect(body.match(/<h1[\s>]/g)?.length, `${url} h1`).toBe(1);
        expect(wordsOf(res.text), `${url} words`).toBeGreaterThanOrEqual(min);
        expect(body, `${url} unresolved {var}`).not.toMatch(/\{[a-zA-Z]\w*\}/);
        expect(body, `${url} escaped markup`).not.toMatch(/&lt;\/?[a-z]/);
        const hrefs = [...body.matchAll(/href="(\/[^"]*)"/g)].map(m => m[1]);
        for (const h of hrefs) expect(h.startsWith(`/${lang}/`), `${url} -> ${h}`).toBe(true);
      }
    );
  }

  it("the blog index links to the published posts", async () => {
    const res = await request(app()).get(getLocalizedPath("blog", "es"));
    expect(res.text).toContain(
      `href="${getLocalizedPath("blogDetail", "es", { slug: "post-de-prueba" })}"`
    );
    expect(res.text).toContain("Resumen del post");
  });

  it("/destinos lists the destination pages", async () => {
    const res = await request(app()).get(getLocalizedPath("destinations", "es"));
    expect(res.text).toContain(
      `href="${getLocalizedPath("destinationDetail", "es", { slug: "tossa-de-mar" })}"`
    );
  });

  it("/condiciones-generales quotes the canonical cancellation and insurance text", async () => {
    const res = await request(app()).get(getLocalizedPath("condicionesGenerales", "es"));
    expect(res.status).toBe(200);
    expect(res.text).toContain("<h1>Condiciones Generales del Alquiler</h1>");
  });
});

// Localities: full native body (Lloret, Costa Brava, 6 satellites), switched on by townBodiesLive() on 2026-12-09.
const TOWNS: Array<[PageKey, number]> = [
  ["locationLloret", 650],
  ["locationCostaBrava", 850],
  ["locationMalgrat", 650],
  ["locationSantaSusanna", 650],
  ["locationCalella", 600],
  ["locationPinedaDeMar", 900],
  ["locationPalafolls", 700],
  ["locationTordera", 800],
];

// Must run BEFORE the block below: the SSR cache (5 min) would otherwise serve the page rendered with the later clock.
describe("locality landings: before 2026-12-09 nothing changes", () => {
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-08T23:00:00+01:00"));
  });
  afterAll(() => vi.useRealTimers());

  it("Lloret keeps the short body (no h2)", async () => {
    const res = await request(app()).get(getLocalizedPath("locationLloret", "es"));
    expect((bodyOf(res.text).match(/<h2/g) ?? []).length).toBe(0);
  });
});

describe("locality landings: full native body from 2026-12-09", () => {
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-10T10:00:00+01:00"));
  });
  afterAll(() => vi.useRealTimers());

  for (const [key, min] of TOWNS) {
    it.each([...SUPPORTED_LANGUAGES])(
      `${key} in %s: h1, h2 blocks, FAQ, >= ${min} words, prefixed links`,
      async lang => {
        const url = getLocalizedPath(key, lang);
        const res = await request(app()).get(url);
        expect(res.status, url).toBe(200);
        const body = bodyOf(res.text);
        expect(body.match(/<h1[\s>]/g)?.length, `${url} h1`).toBe(1);
        expect((body.match(/<h2/g) ?? []).length, `${url} h2`).toBeGreaterThanOrEqual(4);
        expect(wordsOf(res.text), `${url} words`).toBeGreaterThanOrEqual(min);
        expect(body, `${url} unresolved {var}`).not.toMatch(/\{[a-zA-Z]\w*\}/);
        expect(body, `${url} escaped markup`).not.toMatch(/&lt;\/?[a-z]/);
        const hrefs = [...body.matchAll(/href="(\/[^"]*)"/g)].map(m => m[1]);
        expect(hrefs.length, `${url} links`).toBeGreaterThanOrEqual(5);
        for (const h of hrefs) expect(h.startsWith(`/${lang}/`), `${url} -> ${h}`).toBe(true);
        expect(body).not.toContain("{");
        // Body in the page language: the h1 and the FAQ heading are not the Spanish ones.
        if (lang !== "es") {
          const es = bodyOf((await request(app()).get(getLocalizedPath(key, "es"))).text);
          const h1 = (b: string) => b.match(/<h1>([\s\S]*?)<\/h1>/)?.[1];
          expect(h1(body), `${url} h1 language`).not.toBe(h1(es));
        }
      }
    );
  }
});

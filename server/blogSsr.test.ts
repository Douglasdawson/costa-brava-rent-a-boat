/**
 * Audit 2026-12-06: the blog SSR body was the first 250 words of the post stripped of markdown (20 % of a
 * 1,467-word article, no h2, no links) while the JSON-LD declared wordCount 1467. Production has no prerender,
 * so that is all GPTBot / ClaudeBot / PerplexityBot read. The body must carry the whole post with its structure
 * and links that land on real, language-prefixed pages.
 */
import { describe, it, expect, vi, afterAll } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";

vi.hoisted(() => {
  process.env.BASE_URL = "https://www.costabravarentaboat.com";
});

const { MARKDOWN } = vi.hoisted(() => {
  const WORDS = Array.from({ length: 40 }, (_, i) => `palabra${i}`).join(" ");
  const MARKDOWN = [
    "# Titulo interno",
    "",
    `Intro con **negrita** y un [enlace a barco](/barco/mingolla-brava-19). ${WORDS}`,
    "",
    "## Seccion uno",
    "",
    `- Punto uno con [la flota](/barcos). ${WORDS}`,
    "- Punto dos con [flota rota](/es/barcos)",
    "- Punto tres con [ancla](#reservar) y [externo](https://wa.me/34611500372)",
    "",
    "### Detalle",
    "",
    `Texto con [barco retirado](/barco/solar-450) y [otro post](/blog/otro-post). ${WORDS}`,
    "",
    "1. Primero",
    "2. Segundo",
    "",
    `Cierre ${WORDS.repeat(1)} ${WORDS}`,
  ].join("\n");
  return { MARKDOWN };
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
    slug: "post-largo",
    isPublished: true,
    title: "Post largo",
    excerpt: "Resumen del post",
    content: MARKDOWN,
    category: "Navegacion",
    tags: [],
    publishedAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-03-04"),
  };
  const handlers: Record<string, unknown> = {
    getAllBoats: async () => rows,
    getAllBlogPosts: async () => [post],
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
import { getLocalizedPath } from "../shared/i18n-routes";
import { SUPPORTED_LANGUAGES } from "../shared/seoConstants";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "blogssr-"));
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
const words = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
const bodyOf = (html: string) => (html.match(/<article>[\s\S]*<\/article>/) ?? [""])[0];

describe("blog SSR body", () => {
  it.each([...SUPPORTED_LANGUAGES])(
    "%s: whole post with structure, language-prefixed links, no dead targets",
    async lang => {
      const res = await request(app()).get(
        getLocalizedPath("blogDetail", lang, { slug: "post-largo" })
      );
      expect(res.status).toBe(200);
      const body = bodyOf(res.text);
      // Whole post, not 250 words.
      const postWords = MARKDOWN.replace(/[#*\-[\]()]/g, " ")
        .split(/\s+/)
        .filter(Boolean).length;
      expect(words(body)).toBeGreaterThanOrEqual(postWords * 0.9);
      expect(body).toContain("palabra39");
      expect(body).not.toContain("…");
      // Structure.
      expect(body.match(/<h1[\s>]/g)?.length).toBe(1);
      expect(body).toMatch(/<h2>Seccion uno<\/h2>/);
      expect(body).toMatch(/<h3>Detalle<\/h3>/);
      expect(body).toContain("<ul>");
      expect(body).toContain("<ol>");
      expect(body).toContain("<strong>negrita</strong>");
      expect(body).toContain('datetime="2026-03-04"');
      // Links: every internal href has the page's language prefix and none points at a dead target.
      const hrefs = [...body.matchAll(/href="([^"]+)"/g)]
        .map(m => m[1])
        .filter(h => h.startsWith("/"));
      expect(hrefs.length).toBeGreaterThan(3);
      for (const h of hrefs) {
        expect(h.startsWith(`/${lang}/`), h).toBe(true);
        expect(h).not.toMatch(/\/barcos(\/|$|#)/);
      }
      expect(body).toContain(
        `href="${getLocalizedPath("boatDetail", lang, { slug: "mingolla-brava-19" })}"`
      );
      expect(body).toContain(
        `href="${getLocalizedPath("blogDetail", lang, { slug: "otro-post" })}"`
      );
      // /barcos, /es/barcos and the retired boat all land on the licensed category (one hop, no 301/404).
      expect(body).toContain(`href="${getLocalizedPath("categoryLicensed", lang)}"`);
      expect(body).not.toContain("solar-450");
      // Bare anchors become plain text, external links stay.
      expect(body).not.toContain('href="#');
      expect(body).toContain("ancla");
      expect(body).toContain('href="https://wa.me/34611500372"');
    }
  );
});

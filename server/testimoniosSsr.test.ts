/**
 * Audit 2026-12-06: /es/testimonios published 7 schema.org Review entries read from the seed `testimonials`
 * table with the wrong field names (every author "Cliente") and an empty body. It must mirror the client page:
 * real Google Business Profile reviews in the body, AggregateRating only in the JSON-LD (Google's review-snippet
 * guidelines exclude reviews a business publishes about itself).
 */
import { describe, it, expect, vi, afterAll } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";

vi.hoisted(() => {
  process.env.BASE_URL = "https://www.costabravarentaboat.com";
});

vi.mock("./storage", async () => {
  const handlers: Record<string, unknown> = {
    // The seed table must NOT be read any more: if it were, these would leak into the page.
    getTestimonials: async () => [
      {
        customerName: "Seed Persona",
        comment: "Texto de semilla inventado",
        rating: 5,
        date: "2025-08-01",
      },
    ],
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
  getCurrentStats: () => ({
    rating: 4.8,
    userRatingCount: 300,
    reviews: [
      {
        rating: 5,
        text: "Salimos desde Blanes hasta Tossa y fue perfecto",
        author: "Ana Real",
        publishTime: "2026-08-10T10:00:00Z",
        relativeTime: "hace 4 meses",
      },
      {
        rating: 4,
        text: "Great day on the boat, easy briefing",
        author: "Tom Real",
        publishTime: null,
        relativeTime: "2 months ago",
      },
    ],
  }),
  getCurrentRating: () => 4.8,
  getCurrentReviewCount: () => 300,
}));
vi.mock("./seo/thinContentGuard", () => ({ shouldNoindexThinContent: async () => false }));

import express from "express";
import request from "supertest";
import { serveWithSEO } from "./seoInjector";
import { getLocalizedPath } from "../shared/i18n-routes";
import { SUPPORTED_LANGUAGES } from "../shared/seoConstants";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "testimoniossr-"));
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

describe("/testimonios SSR", () => {
  it.each([...SUPPORTED_LANGUAGES])(
    "%s: real GBP reviews in the body, no Review entries, no seed rows",
    async lang => {
      const res = await request(app()).get(getLocalizedPath("testimonials", lang));
      expect(res.status).toBe(200);
      expect(res.text).toContain("Ana Real");
      expect(res.text).toContain("Salimos desde Blanes hasta Tossa");
      expect(res.text).toContain("Tom Real");
      expect(res.text).not.toContain("Seed Persona");
      expect(res.text).not.toContain("semilla");
      expect(res.text.match(/<h1[\s>]/g)?.length).toBe(1);
      const ld = [
        ...res.text.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g),
      ]
        .map(m => m[1])
        .join("\n");
      expect(ld).toContain("AggregateRating");
      expect(ld).not.toMatch(/"@type":\s*"Review"/);
    }
  );
});

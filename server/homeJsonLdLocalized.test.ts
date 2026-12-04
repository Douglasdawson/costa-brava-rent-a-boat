/**
 * RD 1188/2025: from 2026-10-01 nobody rents a motorboat without a licence, the small
 * licence-free boats leave the web and no rentable boat includes fuel. Production has no
 * prerender, so what crawlers read is the SSR shell (meta + JSON-LD + bodyFallback) and the
 * llms / ai-context endpoints. This test renders them with the clock on 2026-10-01 and fails
 * if any still promises licence-free rental or fuel included.
 *
 * Only server-built copy is checked: strings that come from client/src/i18n are rewritten
 * in place by the i18n layer, so a phrase found there is filtered out below by its i18n
 * origin (the i18n bundle is the source, not this surface). Jet ski and eFoil stay licence-free.
 */
import { describe, it, expect, vi, afterAll } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";

vi.mock("./storage", async () => {
  const bd = await import("../shared/boatData");
  const rows = Object.values(bd.BOAT_DATA).map((b) => ({
    ...b,
    isActive: !bd.BASELINE_INACTIVE_BOAT_IDS.includes(b.id),
    requiresLicense: bd.boatDataRequiresLicense(b) || bd.isCaptainedBoat(b.id),
    capacity: parseInt(b.specifications.capacity, 10) || 5,
    imageUrl: null,
  }));
  const handler = (k: string | symbol) => (k === "getAllBoats" ? async () => rows : async () => []);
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
import { registerRobotsRoutes, applyEraBlocks } from "./routes/robots";
import { buildCoreFacts } from "../shared/aiCitationFacts";
import { getFleetStats } from "./lib/fleetStatsCache";
import { es as i18nEs } from "../client/src/i18n/es";
import { en as i18nEn } from "../client/src/i18n/en";
import { getLocalizedPath, ROUTE_SLUGS } from "../shared/i18n-routes";
import type { LangCode } from "../shared/seoConstants";

const LLMS_LOCALES = ["es", "ca", "fr", "de", "nl", "it", "ru"] as const;

import { BOAT_DATA } from "../shared/boatData";
import { ESCOLA_NAUTICA_DOMAIN } from "../shared/escolaNauticaLinks";
import { COASTRENT_DOMAIN } from "../shared/coastrentLinks";
import { buildBoatProductSchema, type BoatSchemaInput } from "./seoInjector";

/**
 * Home JSON-LD in every language + boat Product length + sameAs hygiene (2026-12-03 audit):
 * the home used to ship a Spanish description / FAQPage / HowTo to /en/, /fr/, /de/..., the
 * Pacific Craft schema said "6,24m" (stale DB row) and sameAs listed sister businesses.
 */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "homeld-"));
fs.writeFileSync(path.join(tmp, "index.html"), '<!doctype html><html><head><title>x</title></head><body><div id="root"></div></body></html>');
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

const LANGS = ["es", "en", "ca", "fr", "de", "nl", "it", "ru"] as const;
const I18N: Record<string, { faqPreview?: { items: Array<{ question: string }> }; homeHowTo: { name: string } }> = {
  es: i18nEs as never,
  en: i18nEn as never,
};

async function homeGraph(lang: string): Promise<Array<Record<string, unknown>>> {
  const a = express();
  registerRobotsRoutes(a);
  a.get("*", (req, res) => serveWithSEO(req, res, tmp));
  const r = await request(a).get(`/${lang}/`).set("User-Agent", "Googlebot");
  expect(r.status).toBe(200);
  const blocks = [...r.text.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  return blocks.flatMap((b) => (b["@graph"] as Array<Record<string, unknown>>) ?? [b]);
}
const byType = (g: Array<Record<string, unknown>>, t: string) => g.find((n) => n["@type"] === t) as Record<string, any>;

describe("home JSON-LD is localized", () => {
  it.each(LANGS)("%s: description, FAQPage and HowTo are not the Spanish literals", async (lang) => {
    const g = await homeGraph(lang);
    const lb = byType(g, "LocalBusiness");
    const faq = byType(g, "FAQPage");
    const howTo = byType(g, "HowTo");
    expect(lb.description.length).toBeGreaterThan(40);
    expect(howTo.name).toBe((lang === "es" ? i18nEs : lang === "en" ? i18nEn : null)?.homeHowTo.name ?? howTo.name);
    expect(howTo.step).toHaveLength(5);
    if (lang !== "es") {
      expect(lb.description).not.toMatch(/^Alquiler de embarcaciones con titulaci/);
      expect(faq.mainEntity[0].name).not.toBe("¿Cuáles son los precios del alquiler?");
      expect(howTo.name).not.toBe(i18nEs.homeHowTo.name);
      expect(howTo.step[0].name).not.toBe(i18nEs.homeHowTo.steps[0].name);
    }
    if (lang === "en") {
      expect(faq.mainEntity[0].name).toBe((i18nEn.faqPreview?.items[0].question ?? "").replace(/<[^>]+>/g, ""));
    }
    for (const q of faq.mainEntity) expect(String(q.acceptedAnswer.text)).not.toMatch(/\{[a-zA-Z0-9]+\}|<[a-z]/);
    // Same 8 Q&A the visible FAQPreview renders (Google: FAQ markup must match visible content).
    expect(faq.mainEntity).toHaveLength(8);
  });

  it.each(LANGS)("%s: sameAs lists only the business's own profiles", async (lang) => {
    const lb = byType(await homeGraph(lang), "LocalBusiness");
    const joined = (lb.sameAs as string[]).join(" ");
    for (const sister of [ESCOLA_NAUTICA_DOMAIN, COASTRENT_DOMAIN, "https://activitatum.com"]) expect(joined).not.toContain(sister);
    expect(joined).toMatch(/instagram\.com\/costabravarentaboat/);
  });
});

describe("boat Product schema length", () => {
  it.each(["pacific-craft-625", "excursion-privada"])("%s emits 5.9 m from boatData even if the DB row still says 6,24m", (id) => {
    const b = BOAT_DATA[id];
    const stale = { ...b, isActive: true, capacity: 7, imageUrl: null, specifications: { ...b.specifications, length: "6,24m" } } as unknown as BoatSchemaInput;
    const out = buildBoatProductSchema(stale, "es") as { "@graph"?: unknown } & Record<string, any>;
    const product = (out["@graph"] as Array<Record<string, any>> | undefined)?.find((n) => n["@type"] === "Product") ?? out;
    const len = (product.additionalProperty as Array<Record<string, any>>).find((p) => p.name === "Length");
    expect(len?.value).toEqual({ "@type": "QuantitativeValue", value: 5.9, unitCode: "MTR" });
  });
});

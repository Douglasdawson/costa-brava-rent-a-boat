import type { Express } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "../db";
import { normalizeInstagramHandle } from "@shared/instagramHandle";
import { normalizeSpanishMobile, personalCampaignCode } from "@shared/spanishMobile";
import { campaignLeads, campaignVisits, discountCodes, newsletterSubscribers, whatsappInquiries } from "@shared/schema";
import { requireAdminSession, requireTabAccess } from "./auth";
import { logger } from "../lib/logger";
import { sendGA4Event, deriveClientIdFromRequest } from "../lib/analyticsServer";
import { hasTrackingConsent } from "../lib/consent";

/**
 * Promo campaign landings. Today only ADIOSPEDRO. Each registration gets a PERSONAL single-use
 * code bound to the mobile number (ADIOSPEDRO-611500372): the existing phone-bound mechanism of
 * discount_codes then checks, when the code is redeemed, that the customer types the same mobile
 * they registered with, which is what makes the data verifiable.
 */
export const CAMPAIGNS: Record<
  string,
  { prefix: string; percent: number; expiresAt: Date; serviceFrom: string; serviceUntil: string }
> = {
  adiospedro: {
    prefix: "ADIOSPEDRO",
    percent: 10,
    expiresAt: new Date("2027-03-31T23:59:59+02:00"), // last day to REQUEST with the code
    serviceFrom: "2027-01-01", // rentals in 2027
    serviceUntil: "2027-12-31",
  },
};

/** Bump when the consent wording on the landing changes: it is stored with each consent. */
export const CAMPAIGN_CONSENT_VERSION = "2026-11-30";

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Demasiadas solicitudes. Intentalo de nuevo mas tarde." },
});

const visitLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "ok" },
});

const attributionField = z.string().max(120).optional().nullable();

const registerSchema = z.object({
  firstName: z.string().trim().min(1, "Nombre requerido").max(80),
  email: z.string().trim().toLowerCase().email("Email invalido").max(160),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine(v => normalizeSpanishMobile(v) !== null, "Movil espanol invalido")
    .transform(v => normalizeSpanishMobile(v) as string),
  instagramHandle: z
    .string()
    .trim()
    .max(120)
    .refine(v => normalizeInstagramHandle(v) !== null, "Usuario de Instagram invalido")
    .transform(v => normalizeInstagramHandle(v) as string),
  language: z.string().min(2).max(5).default("es"),
  marketingConsent: z.boolean().default(false),
  utmSource: attributionField,
  utmMedium: attributionField,
  utmCampaign: attributionField,
});

const visitSchema = z.object({
  utmSource: attributionField,
  utmMedium: attributionField,
  utmCampaign: attributionField,
});

const blank = (v: string | null | undefined): string | null => (v && v.trim() ? v.trim() : null);

/** CSV cell: quoted, and neutralised against spreadsheet formula injection (=, +, -, @). */
function csvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function registerCampaignRoutes(app: Express) {
  // Public: register on a campaign landing. Idempotent per (campaign, email): registering
  // again re-sends the code and never creates a duplicate row.
  app.post("/api/campaigns/:slug/register", registerLimiter, async (req, res) => {
    try {
      if (req.body?.website) return res.json({ success: true }); // honeypot
      const campaign = CAMPAIGNS[req.params.slug];
      if (!campaign) return res.status(404).json({ message: "Campana no encontrada" });

      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Datos invalidos", errors: parsed.error.flatten().fieldErrors });
      }
      const d = parsed.data;
      const now = new Date();

      // A re-registration may only ADD consent, never silently remove it (withdrawal is the
      // unsubscribe link), and keeps the original consent timestamp/version.
      const [lead] = await db
        .insert(campaignLeads)
        .values({
          campaign: req.params.slug,
          firstName: d.firstName,
          email: d.email,
          phone: blank(d.phone),
          instagramHandle: blank(d.instagramHandle),
          language: d.language,
          marketingConsent: d.marketingConsent,
          consentAt: d.marketingConsent ? now : null,
          consentTextVersion: d.marketingConsent ? CAMPAIGN_CONSENT_VERSION : null,
          utmSource: blank(d.utmSource),
          utmMedium: blank(d.utmMedium),
          utmCampaign: blank(d.utmCampaign),
        })
        .onConflictDoUpdate({
          target: [campaignLeads.campaign, campaignLeads.email],
          set: {
            firstName: d.firstName,
            instagramHandle: sql`COALESCE(${blank(d.instagramHandle)}, ${campaignLeads.instagramHandle})`,
            language: d.language,
            marketingConsent: sql`${campaignLeads.marketingConsent} OR ${d.marketingConsent}`,
            consentAt: sql`COALESCE(${campaignLeads.consentAt}, ${d.marketingConsent ? now : null})`,
            consentTextVersion: sql`COALESCE(${campaignLeads.consentTextVersion}, ${d.marketingConsent ? CAMPAIGN_CONSENT_VERSION : null})`,
          },
        })
        .returning();

      // The personal code. The phone of the FIRST registration wins (re-registering with another
      // number returns the same code), so one email cannot mint codes by varying the phone.
      const code = personalCampaignCode(campaign.prefix, lead.phone ?? d.phone);
      await db
        .insert(discountCodes)
        .values({
          code,
          discountPercent: campaign.percent,
          maxUses: 1,
          currentUses: 0,
          customerEmail: d.email,
          customerPhone: lead.phone ?? d.phone,
          licensedOnly: false,
          isActive: true,
          expiresAt: campaign.expiresAt,
          serviceFrom: campaign.serviceFrom,
          serviceUntil: campaign.serviceUntil,
        })
        .onConflictDoNothing({ target: discountCodes.code });

      // Marketing consent also feeds the newsletter list (so the existing unsubscribe link and
      // the monthly send cover them). Reactivates someone who had unsubscribed: they just
      // consented again, explicitly.
      if (lead.marketingConsent) {
        await db
          .insert(newsletterSubscribers)
          .values({ email: d.email, language: d.language, source: "campaign" })
          .onConflictDoUpdate({ target: newsletterSubscribers.email, set: { isActive: true } })
          .catch(err => logger.warn("[Campaigns] newsletter upsert failed", { error: err instanceof Error ? err.message : String(err) }));
      }

      void sendGA4Event(
        "generate_lead",
        { source: `${req.params.slug}_landing`, language: d.language, marketing_consent: lead.marketingConsent },
        { clientId: deriveClientIdFromRequest(req), userAgent: hasTrackingConsent(req) ? req.headers["user-agent"] : undefined },
      );

      res.status(201).json({ success: true, code, phone: lead.phone ?? d.phone });
    } catch (error: unknown) {
      logger.error("[Campaigns] register failed", { error: error instanceof Error ? error.message : String(error) });
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });

  // Public: one row per landing load, for the monitor. Fire-and-forget from the page; no
  // personal data is stored (no IP, no user agent, no cookie id).
  app.post("/api/campaigns/:slug/visit", visitLimiter, async (req, res) => {
    try {
      if (!CAMPAIGNS[req.params.slug]) return res.status(204).end();
      const parsed = visitSchema.safeParse(req.body ?? {});
      const v = parsed.success ? parsed.data : {};
      await db.insert(campaignVisits).values({
        campaign: req.params.slug,
        utmSource: blank(v.utmSource),
        utmMedium: blank(v.utmMedium),
        utmCampaign: blank(v.utmCampaign),
      });
      res.status(204).end();
    } catch (error: unknown) {
      logger.warn("[Campaigns] visit insert failed", { error: error instanceof Error ? error.message : String(error) });
      res.status(204).end();
    }
  });

  // Admin: the monitor. Funnel = visits -> registrations -> requests that used the code ->
  // requests the team converted into a rental (status set by the CRM).
  app.get("/api/admin/campaigns/:slug/stats", requireAdminSession, requireTabAccess("discounts"), async (req, res) => {
    try {
      const slug = req.params.slug;
      const campaign = CAMPAIGNS[slug];
      if (!campaign) return res.status(404).json({ message: "Campana no encontrada" });
      const since = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);

      const [visitTotals] = await db
        .select({ total: sql<number>`count(*)::int` })
        .from(campaignVisits)
        .where(eq(campaignVisits.campaign, slug));
      const visitsByDay = await db
        .select({ day: sql<string>`to_char(${campaignVisits.createdAt} AT TIME ZONE 'Europe/Madrid', 'YYYY-MM-DD')`, n: sql<number>`count(*)::int` })
        .from(campaignVisits)
        .where(and(eq(campaignVisits.campaign, slug), gte(campaignVisits.createdAt, since)))
        .groupBy(sql`1`)
        .orderBy(sql`1`);
      const visitsBySource = await db
        .select({ source: sql<string>`COALESCE(${campaignVisits.utmSource}, '(directo)')`, n: sql<number>`count(*)::int` })
        .from(campaignVisits)
        .where(eq(campaignVisits.campaign, slug))
        .groupBy(sql`1`)
        .orderBy(desc(sql`count(*)`));

      const [leadTotals] = await db
        .select({
          total: sql<number>`count(*)::int`,
          withMarketing: sql<number>`count(*) FILTER (WHERE ${campaignLeads.marketingConsent})::int`,
          withInstagram: sql<number>`count(*) FILTER (WHERE ${campaignLeads.instagramHandle} IS NOT NULL)::int`,
          withPhone: sql<number>`count(*) FILTER (WHERE ${campaignLeads.phone} IS NOT NULL)::int`,
        })
        .from(campaignLeads)
        .where(eq(campaignLeads.campaign, slug));
      const leadsByDay = await db
        .select({ day: sql<string>`to_char(${campaignLeads.createdAt} AT TIME ZONE 'Europe/Madrid', 'YYYY-MM-DD')`, n: sql<number>`count(*)::int` })
        .from(campaignLeads)
        .where(and(eq(campaignLeads.campaign, slug), gte(campaignLeads.createdAt, since)))
        .groupBy(sql`1`)
        .orderBy(sql`1`);

      const [inquiryTotals] = await db
        .select({
          total: sql<number>`count(*)::int`,
          converted: sql<number>`count(*) FILTER (WHERE ${whatsappInquiries.status} = 'converted')::int`,
          estimatedTotal: sql<number>`COALESCE(sum(${whatsappInquiries.estimatedTotal}), 0)::float`,
          convertedTotal: sql<number>`COALESCE(sum(${whatsappInquiries.estimatedTotal}) FILTER (WHERE ${whatsappInquiries.status} = 'converted'), 0)::float`,
        })
        .from(whatsappInquiries)
        .where(sql`upper(${whatsappInquiries.couponCode}) LIKE ${campaign.prefix + "-%"}`);
      const inquiriesByBoat = await db
        .select({ boat: whatsappInquiries.boatName, n: sql<number>`count(*)::int` })
        .from(whatsappInquiries)
        .where(sql`upper(${whatsappInquiries.couponCode}) LIKE ${campaign.prefix + "-%"}`)
        .groupBy(whatsappInquiries.boatName)
        .orderBy(desc(sql`count(*)`));

      const [codeTotals] = await db
        .select({
          issued: sql<number>`count(*)::int`,
          redeemed: sql<number>`COALESCE(sum(${discountCodes.currentUses}), 0)::int`,
        })
        .from(discountCodes)
        .where(sql`${discountCodes.code} LIKE ${campaign.prefix + "-%"}`);

      res.set("Cache-Control", "no-store");
      res.json({
        campaign: slug,
        code: {
          prefix: campaign.prefix,
          percent: campaign.percent,
          issued: codeTotals?.issued ?? 0,
          redeemed: codeTotals?.redeemed ?? 0,
          expiresAt: campaign.expiresAt,
          serviceFrom: campaign.serviceFrom,
          serviceUntil: campaign.serviceUntil,
        },
        visits: { total: visitTotals?.total ?? 0, byDay: visitsByDay, bySource: visitsBySource },
        leads: { ...(leadTotals ?? { total: 0, withMarketing: 0, withInstagram: 0, withPhone: 0 }), byDay: leadsByDay },
        inquiries: { ...(inquiryTotals ?? { total: 0, converted: 0, estimatedTotal: 0, convertedTotal: 0 }), byBoat: inquiriesByBoat },
      });
    } catch (error: unknown) {
      logger.error("[Campaigns] stats failed", { error: error instanceof Error ? error.message : String(error) });
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });

  // Admin: the captured database, as CSV for Meta custom audiences / mailing.
  app.get("/api/admin/campaigns/:slug/leads.csv", requireAdminSession, requireTabAccess("discounts"), async (req, res) => {
    try {
      const slug = req.params.slug;
      if (!CAMPAIGNS[slug]) return res.status(404).json({ message: "Campana no encontrada" });
      const rows = await db.select().from(campaignLeads).where(eq(campaignLeads.campaign, slug)).orderBy(desc(campaignLeads.createdAt));
      const header = ["fecha", "nombre", "email", "telefono", "codigo", "instagram", "idioma", "acepta_marketing", "utm_source", "utm_medium", "utm_campaign"];
      const lines = rows.map(r =>
        [r.createdAt.toISOString(), r.firstName, r.email, r.phone, r.phone ? personalCampaignCode(CAMPAIGNS[slug].prefix, r.phone) : "", r.instagramHandle, r.language, r.marketingConsent ? "si" : "no", r.utmSource, r.utmMedium, r.utmCampaign]
          .map(csvCell)
          .join(","),
      );
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${slug}-leads-${new Date().toISOString().slice(0, 10)}.csv"`);
      res.send("﻿" + [header.map(csvCell).join(","), ...lines].join("\r\n"));
    } catch (error: unknown) {
      logger.error("[Campaigns] csv failed", { error: error instanceof Error ? error.message : String(error) });
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });
}

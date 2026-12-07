/**
 * POST /api/school-waitlist: waiting list of Escola Nàutica Blanes, taken from the hub page
 * (/es/escuela-nautica-blanes and its ca/en twins) and forwarded SERVER TO SERVER to the school's own
 * `POST ${ESCOLA_API_URL}/api/waitlist`. The school keeps the list (it owns the consent record, the
 * referral code and the welcome e-mail); this site stores nothing.
 *
 * Contract of the school handler (agreed with its owner, 7-dic-2026): POST to the APEX domain (the www
 * host answers 301 and the POST would turn into a GET), JSON with name 2..120, email, phone <= 30
 * (optional), consent === true (never send consent_at: the school stamps it), idioma es|ca|en (it picks
 * the language of the welcome e-mail), ref <= 20, utmSource/utmMedium/utmCampaign/utmContent <= 100 in
 * camelCase (any other key is dropped), and `source: "cbrb-hub"`, which the school stores in its own
 * `canal` column. It answers 201 { ok, codigo, refAplicado } ALWAYS (also for an e-mail already on the
 * list: it reveals nothing), 400 on a bad body and 429 from a limiter of 20 per 15 minutes per IP.
 * Every visitor arrives from this server's IP, so the optional header `x-cbrb-key` (env
 * CBRB_FORWARD_KEY, same value in both apps, Coolify only) skips that limiter; without it the cap below
 * keeps a flood here from burning the quota real leads need.
 *
 * Failure policy: a lead is never lost silently. A network error, a timeout or a 5xx is retried once;
 * if the school still does not answer the visitor gets a clear error (503, they know it was NOT saved
 * and can retry or use WhatsApp) and the failure is logged with a masked e-mail.
 */
import type { Express, RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { logger } from "../lib/logger";
import { sendGA4Event, deriveClientIdFromRequest } from "../lib/analyticsServer";
import { hasTrackingConsent } from "../lib/consent";
import { ESCOLA_NAUTICA_HUB_LANGS } from "../../shared/escolaNauticaHub";
import type { SchoolHubLang } from "../../shared/i18n-routes";

const FORWARD_TIMEOUT_MS = 6000;
const RETRY_DELAY_MS = 400;

/** What the hub form sends. Errors are in Spanish (end-user rule); the page maps `code` to its own language. */
export const schoolWaitlistSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  email: z.string().trim().email("Revisa el correo, parece incompleto.").max(254),
  phone: z.string().trim().max(30, "Revisa el teléfono.").optional().or(z.literal("")),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Necesitamos tu permiso para guardar tus datos." }),
  }),
  language: z.enum(ESCOLA_NAUTICA_HUB_LANGS as [SchoolHubLang, ...SchoolHubLang[]]),
  // Code of whoever invited the visitor (?ref= of the school's invite link, or typed).
  ref: z.string().trim().max(20).optional().or(z.literal("")),
  // The visitor's own campaign: kept for OUR GA4 event only, never forwarded (see buildSchoolPayload).
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(100).optional(),
  utmContent: z.string().max(100).optional(),
});

export type SchoolWaitlistInput = z.infer<typeof schoolWaitlistSchema>;

/** The body the school's handler expects, plus `source` (its zod strips unknown keys today). */
export interface SchoolWaitlistPayload {
  name: string;
  email: string;
  phone?: string;
  consent: true;
  idioma: SchoolHubLang;
  ref?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  source: "cbrb-hub";
}

/**
 * The visitor's own attribution is forwarded as it came (the hub's URL carries the `ref` and `utm_*` of
 * the invite links the school hands out), and only when present: the school's old landing is
 * redirected here, so a default would mislabel organic and referral visits. `source: "cbrb-hub"` is
 * what tells the school where the lead was taken.
 */
export function buildSchoolPayload(data: SchoolWaitlistInput): SchoolWaitlistPayload {
  return {
    name: data.name,
    email: data.email,
    ...(data.phone ? { phone: data.phone } : {}),
    consent: true,
    idioma: data.language,
    ...(data.ref ? { ref: data.ref } : {}),
    ...(data.utmSource ? { utmSource: data.utmSource } : {}),
    ...(data.utmMedium ? { utmMedium: data.utmMedium } : {}),
    ...(data.utmCampaign ? { utmCampaign: data.utmCampaign } : {}),
    ...(data.utmContent ? { utmContent: data.utmContent } : {}),
    source: "cbrb-hub",
  };
}

/** `ESCOLA_API_URL` (+ `/api/waitlist`), or null when it is missing or not an http(s) URL. Never defaults to a real host. */
export function schoolWaitlistUrl(base: string | undefined): string | null {
  if (!base) return null;
  try {
    const url = new URL(base);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}/api/waitlist`;
  } catch {
    return null;
  }
}

export type ForwardResult =
  | { ok: true; refApplied: boolean | null; code: string | null }
  | {
      ok: false;
      reason: "not_configured" | "rate_limited" | "rejected" | "unavailable";
      status?: number;
      attempts: number;
    };

/** Masks the local part so a log line never carries a usable address. */
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  return `${local.slice(0, 1)}***@${domain}`;
}

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

export async function forwardToSchool(
  payload: SchoolWaitlistPayload,
  opts: { retryDelayMs?: number } = {}
): Promise<ForwardResult> {
  const url = schoolWaitlistUrl(process.env.ESCOLA_API_URL);
  if (!url) return { ok: false, reason: "not_configured", attempts: 0 };

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  // Optional shared secret that skips the school's per-IP limiter: only sent when configured.
  if (process.env.CBRB_FORWARD_KEY) headers["x-cbrb-key"] = process.env.CBRB_FORWARD_KEY;

  let last: ForwardResult = { ok: false, reason: "unavailable", attempts: 0 };
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(FORWARD_TIMEOUT_MS),
      });
      if (res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          refAplicado?: boolean | null;
          codigo?: unknown;
        };
        return {
          ok: true,
          refApplied: typeof body.refAplicado === "boolean" ? body.refAplicado : null,
          // The visitor's own invite code, shown on the success screen. Anything odd is dropped.
          code:
            typeof body.codigo === "string" && /^[\w-]{1,40}$/.test(body.codigo)
              ? body.codigo
              : null,
        };
      }
      // 4xx is a verdict, not an outage: retrying the same body gets the same answer.
      if (res.status === 429)
        return { ok: false, reason: "rate_limited", status: 429, attempts: attempt };
      if (res.status >= 400 && res.status < 500)
        return { ok: false, reason: "rejected", status: res.status, attempts: attempt };
      last = { ok: false, reason: "unavailable", status: res.status, attempts: attempt };
    } catch {
      last = { ok: false, reason: "unavailable", attempts: attempt };
    }
    if (attempt === 1) await sleep(opts.retryDelayMs ?? RETRY_DELAY_MS);
  }
  return last;
}

export function registerSchoolWaitlistRoutes(
  app: Express,
  opts: { retryDelayMs?: number; visitorMax?: number; globalMax?: number } = {}
) {
  // Created per registration (not at module level) so every app instance has its own counters.
  const perVisitor = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: opts.visitorMax ?? 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: "Demasiados intentos. Prueba de nuevo dentro de un rato.",
      code: "too_many",
    },
  });
  // The school's own limiter is shared by everyone coming through this server: stay well under it
  // (12 per 15 minutes) unless the shared key skips it, then this is only a flood guard.
  const global = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: opts.globalMax ?? (() => (process.env.CBRB_FORWARD_KEY ? 60 : 12)),
    standardHeaders: false,
    legacyHeaders: false,
    keyGenerator: () => "school-waitlist",
    validate: { keyGeneratorIpFallback: false },
    message: {
      message: "Demasiados intentos. Prueba de nuevo dentro de un rato.",
      code: "too_many",
    },
  });

  // Honeypot and validation run BEFORE the global cap: only requests that will actually be forwarded
  // spend the school's shared quota, so a burst of junk cannot lock real leads out.
  const prefilter: RequestHandler = (req, res, next) => {
    // Honeypot: a bot fills the hidden "website" field; answer as if it worked and forward nothing.
    if (req.body?.website) {
      res.json({ success: true });
      return;
    }
    const parsed = schoolWaitlistSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Datos invalidos",
        code: "invalid",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    res.locals.waitlist = parsed.data;
    next();
  };

  app.post("/api/school-waitlist", perVisitor, prefilter, global, async (req, res) => {
    try {
      const data = res.locals.waitlist as SchoolWaitlistInput;

      const result = await forwardToSchool(buildSchoolPayload(data), opts);
      if (!result.ok) {
        // Not silent: the visitor is told it was not saved, and ops get the reason.
        logger.error("School waitlist: lead NOT saved", {
          reason: result.reason,
          status: result.status,
          attempts: result.attempts,
          email: maskEmail(data.email),
          language: data.language,
        });
        return res.status(503).json({
          message: "No hemos podido guardar tu solicitud. Inténtalo de nuevo en unos minutos.",
          code: result.reason === "rate_limited" ? "too_many" : "unavailable",
        });
      }

      // Server-side GA4 lead. The browser sends no event of its own (it would count twice). No name,
      // e-mail or phone in the params; without cookie consent the client id is a throwaway.
      // Own event name (not generate_lead): the school sells nothing yet and admin-ads.ts counts
      // generate_lead as Meta rental leads, so a waitlist signup must not inflate the rental cost per lead.
      void sendGA4Event(
        "school_waitlist_signup",
        {
          source: "school_waitlist",
          language: data.language,
          utm_source: data.utmSource,
          utm_medium: data.utmMedium,
          utm_campaign: data.utmCampaign,
          has_ref: data.ref ? 1 : 0,
        },
        {
          clientId: deriveClientIdFromRequest(req),
          userAgent: hasTrackingConsent(req) ? req.headers["user-agent"] : undefined,
        }
      );

      return res
        .status(201)
        .json({ success: true, refApplied: result.refApplied, code: result.code });
    } catch (error) {
      logger.error("School waitlist: unexpected error", {
        error: error instanceof Error ? error.message : "unknown",
      });
      return res.status(500).json({
        message: "No hemos podido guardar tu solicitud. Inténtalo de nuevo en unos minutos.",
        code: "unavailable",
      });
    }
  });
}

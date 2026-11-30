import { storage } from "../storage";
import { logger } from "./logger";
import { isCrmReferralCode } from "./crmDamarStats";
import { BOAT_DATA, boatDataRequiresLicense } from "../../shared/boatData";

/**
 * Phone equality for codes bound to a customer: last 9 digits, the Spanish national number,
 * so "+34 611 500 372", "0034611500372" and "611500372" are the same person. Same rule the
 * CRM bridge uses (crmDamarStats.ts). Empty on either side never matches.
 */
export function phoneMatches(a: string | null | undefined, b: string | null | undefined): boolean {
  const da = (a ?? "").replace(/\D/g, "").slice(-9);
  const db = (b ?? "").replace(/\D/g, "").slice(-9);
  return da.length === 9 && da === db;
}

export interface PromoValidationContext {
  /** Phone the customer typed in the wizard; required by phone-bound (alumni) codes. */
  phone?: string | null;
  /** Boat being quoted; licensedOnly codes only apply to boats that require a licence. */
  boatId?: string | null;
  /**
   * Day of the rental (YYYY-MM-DD or a Date). Codes with a service window (serviceFrom /
   * serviceUntil, e.g. ADIOSPEDRO = rentals in 2027) are checked against it. When the caller
   * does not know the date the window is NOT enforced here: the quote and the inquiry do know it.
   */
  bookingDate?: string | Date | null;
}

/** Local calendar day as YYYY-MM-DD; "" when the input is empty or not a date. */
export function toServiceDay(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (typeof value === "string") {
    const m = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim());
    return m ? m[1] : "";
  }
  if (Number.isNaN(value.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

/**
 * Discriminator for the *kind* of validation failure. The frontend uses this
 * to render i18n copy (Spanish strings in `error` are kept only for legacy
 * callers and admin logging). P2.4 (2026-05-21).
 */
export type PromoValidationErrorCode =
  | "missing"           // empty / blank input
  | "not_found"         // code does not exist in the DB
  | "expired"           // existed but past its expiresAt
  | "consumed"          // existed but already redeemed (used / maxUses reached)
  | "cancelled"         // gift card explicitly cancelled
  | "inactive"          // discount inactive / gift card payment not completed
  | "phone_mismatch"    // code bound to another customer's phone (alumni codes)
  | "not_applicable"    // code valid but not for this boat (licensedOnly on a small boat)
  | "date_not_applicable" // code valid but not for the rental date (outside its service window)
  | "server_error";     // DB/infra error — the code may well be valid; retry

/**
 * Result of validating a promo code (discount code or gift card).
 */
export interface PromoValidationResult {
  valid: boolean;
  error?: string;
  /** Machine-readable error discriminator. Always set when `valid === false`. */
  errorCode?: PromoValidationErrorCode;
  /**
   * "discount" = percentage-based code, "gift_card" = balance-based card,
   * "referral" = CRM friend code (no money off: it grants a free Premium Pack,
   * applied by the CRM on the rental, so the quoted total does not change).
   */
  type?: "discount" | "gift_card" | "referral";
  /** The normalized (uppercased, trimmed) code */
  code?: string;
  /** Discount percentage (only for type "discount") */
  discountPercent?: number;
  /** Alumni codes: only valid on boats with requiresLicense (enforced when boatId is known) */
  licensedOnly?: boolean;
  /** Remaining balance in EUR (only for type "gift_card") */
  remainingAmount?: number;
}

/**
 * Calculates the discount amount in EUR for a validated promo code.
 *
 * - Discount codes: percentage applied to the base price (subtotal without extras).
 * - Gift cards: deducted from base + extras (NOT the refundable deposit), capped at
 *   remaining balance. Callers must pass `basePrice + extrasPrice` as the third arg.
 */
export function calculateDiscountAmount(
  promo: PromoValidationResult,
  basePrice: number,
  totalBeforeDiscount: number,
): number {
  if (!promo.valid || !promo.type) return 0;

  if (promo.type === "discount" && promo.discountPercent) {
    return Math.round((basePrice * promo.discountPercent) / 100 * 100) / 100;
  }

  if (promo.type === "gift_card" && promo.remainingAmount) {
    return Math.min(promo.remainingAmount, totalBeforeDiscount);
  }

  return 0;
}

/**
 * Validates a promo code (discount code or gift card) server-side.
 *
 * Tries gift card first, then discount code. Returns a unified result.
 * This is the single source of truth for code validation -- used by
 * the public validate endpoints, the quote endpoint, and payment creation.
 */
export async function validatePromoCode(code: string, ctx: PromoValidationContext = {}): Promise<PromoValidationResult> {
  const normalized = code.toUpperCase().trim();

  if (!normalized) {
    return { valid: false, errorCode: "missing", error: "Codigo requerido" };
  }

  // 0. Friend code from the CRM referral programme (CBRB-…, legacy DAMAR-…).
  // Prefix-guarded so a plain typo never costs a round trip to the CRM. It is not
  // a discount: calculateDiscountAmount returns 0 for this type, so nothing in the
  // quote, the hold or the payment total moves.
  if (/^(CBRB|DAMAR)-/.test(normalized)) {
    const exists = await isCrmReferralCode(normalized);
    if (exists === null) {
      return { valid: false, errorCode: "server_error", error: "No se pudo validar el codigo, intentalo de nuevo" };
    }
    if (!exists) {
      return { valid: false, errorCode: "not_found", error: "Codigo no valido" };
    }
    return { valid: true, type: "referral", code: normalized };
  }

  // Track infra failures so a DB error (e.g. Neon cold start) is NOT reported as
  // "not_found" — which would reject a perfectly valid code with a 400.
  let dbError = false;

  // 1. Try gift card first
  try {
    const giftCard = await storage.getGiftCardByCode(normalized);
    if (giftCard) {
      if (giftCard.status === "expired" || new Date() > giftCard.expiresAt) {
        return { valid: false, errorCode: "expired", error: "Esta tarjeta regalo ha expirado" };
      }
      if (giftCard.status === "used") {
        return { valid: false, errorCode: "consumed", error: "Esta tarjeta regalo ya ha sido utilizada" };
      }
      if (giftCard.status === "cancelled") {
        return { valid: false, errorCode: "cancelled", error: "Esta tarjeta regalo ha sido cancelada" };
      }
      if (giftCard.paymentStatus !== "completed") {
        return { valid: false, errorCode: "inactive", error: "Esta tarjeta regalo no esta activada" };
      }

      return {
        valid: true,
        type: "gift_card",
        code: normalized,
        remainingAmount: parseFloat(giftCard.remainingAmount),
      };
    }
  } catch (err: unknown) {
    dbError = true;
    logger.error("[DiscountValidation] Error checking gift card", {
      code: normalized,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 2. Try discount code
  try {
    const discountCode = await storage.getDiscountCodeByCode(normalized);
    if (!discountCode) {
      return { valid: false, errorCode: "not_found", error: "Codigo no valido" };
    }

    if (discountCode.expiresAt && new Date() > discountCode.expiresAt) {
      return { valid: false, errorCode: "expired", error: "Este codigo de descuento ha expirado" };
    }

    if (discountCode.currentUses >= discountCode.maxUses) {
      return { valid: false, errorCode: "consumed", error: "Este codigo de descuento ya ha sido utilizado" };
    }

    if (!discountCode.isActive) {
      return { valid: false, errorCode: "inactive", error: "Este codigo de descuento no esta activo" };
    }

    // Alumni codes are personal: without the right phone they do not exist for the caller.
    if (discountCode.customerPhone && !phoneMatches(discountCode.customerPhone, ctx.phone)) {
      return { valid: false, errorCode: "phone_mismatch", error: "Este codigo va ligado a otro telefono" };
    }

    const boatMeta = ctx.boatId ? BOAT_DATA[ctx.boatId] : undefined;
    if (discountCode.licensedOnly && boatMeta && !boatDataRequiresLicense(boatMeta)) {
      return { valid: false, errorCode: "not_applicable", error: "Este codigo solo vale para los barcos con licencia" };
    }

    if (discountCode.serviceFrom || discountCode.serviceUntil) {
      const day = toServiceDay(ctx.bookingDate);
      if (day && ((discountCode.serviceFrom && day < discountCode.serviceFrom) || (discountCode.serviceUntil && day > discountCode.serviceUntil))) {
        return { valid: false, errorCode: "date_not_applicable", error: "Este codigo no es valido para la fecha elegida" };
      }
    }

    return {
      valid: true,
      type: "discount",
      code: normalized,
      discountPercent: discountCode.discountPercent,
      licensedOnly: discountCode.licensedOnly,
    };
  } catch (err: unknown) {
    dbError = true;
    logger.error("[DiscountValidation] Error checking discount code", {
      code: normalized,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // If a lookup threw, don't claim the code is invalid — signal a retryable server error.
  if (dbError) {
    return { valid: false, errorCode: "server_error", error: "No se pudo validar el codigo, intentalo de nuevo" };
  }

  return { valid: false, errorCode: "not_found", error: "Codigo no valido" };
}

import { describe, it, expect, vi, beforeEach } from "vitest";

const getDiscountCodeByCode = vi.fn();
vi.mock("../storage", () => ({
  storage: { getGiftCardByCode: vi.fn(async () => undefined), getDiscountCodeByCode: (c: string) => getDiscountCodeByCode(c) },
}));
vi.mock("./crmDamarStats", () => ({ isCrmReferralCode: vi.fn() }));

import { validatePromoCode, toServiceDay } from "./discountValidation";

const adiospedro = {
  code: "ADIOSPEDRO",
  discountPercent: 10,
  maxUses: 1000,
  currentUses: 0,
  isActive: true,
  licensedOnly: false,
  customerPhone: null,
  expiresAt: new Date("2099-01-01"),
  serviceFrom: "2027-01-01",
  serviceUntil: "2027-12-31",
};

describe("validatePromoCode with a service window (ADIOSPEDRO)", () => {
  beforeEach(() => getDiscountCodeByCode.mockResolvedValue(adiospedro));

  it("is universal: no phone needed, applies on any 2027 date", async () => {
    const r = await validatePromoCode("adiospedro", { bookingDate: "2027-07-15" });
    expect(r).toMatchObject({ valid: true, type: "discount", discountPercent: 10, code: "ADIOSPEDRO" });
  });

  it("includes both window edges", async () => {
    expect((await validatePromoCode("ADIOSPEDRO", { bookingDate: "2027-01-01" })).valid).toBe(true);
    expect((await validatePromoCode("ADIOSPEDRO", { bookingDate: "2027-12-31" })).valid).toBe(true);
  });

  it("rejects rentals outside 2027", async () => {
    for (const d of ["2026-12-31", "2028-01-01"]) {
      expect(await validatePromoCode("ADIOSPEDRO", { bookingDate: d })).toMatchObject({ valid: false, errorCode: "date_not_applicable" });
    }
  });

  it("does not block when no date is known yet (wizard before picking a day)", async () => {
    expect((await validatePromoCode("ADIOSPEDRO", {})).valid).toBe(true);
  });

  it("codes without a window ignore the date", async () => {
    getDiscountCodeByCode.mockResolvedValue({ ...adiospedro, serviceFrom: null, serviceUntil: null });
    expect((await validatePromoCode("ADIOSPEDRO", { bookingDate: "2026-06-01" })).valid).toBe(true);
  });
});

describe("toServiceDay", () => {
  it("takes the calendar day of ISO strings and Dates, empty otherwise", () => {
    expect(toServiceDay("2027-03-05T10:00:00Z")).toBe("2027-03-05");
    expect(toServiceDay(new Date(2027, 2, 5, 23, 30))).toBe("2027-03-05");
    expect(toServiceDay("nope")).toBe("");
    expect(toServiceDay(null)).toBe("");
  });
});

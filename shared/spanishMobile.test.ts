import { describe, expect, it } from "vitest";
import { normalizeSpanishMobile, personalCampaignCode } from "./spanishMobile";

describe("normalizeSpanishMobile", () => {
  it("accepts 6xx and 7xx in any common format", () => {
    expect(normalizeSpanishMobile("611500372")).toBe("+34611500372");
    expect(normalizeSpanishMobile("611 500 372")).toBe("+34611500372");
    expect(normalizeSpanishMobile("+34 611-500-372")).toBe("+34611500372");
    expect(normalizeSpanishMobile("0034611500372")).toBe("+34611500372");
    expect(normalizeSpanishMobile("34711500372")).toBe("+34711500372");
  });
  it("rejects landlines, short, long and foreign numbers", () => {
    expect(normalizeSpanishMobile("972 123 456")).toBeNull();
    expect(normalizeSpanishMobile("61150037")).toBeNull();
    expect(normalizeSpanishMobile("6115003721")).toBeNull();
    expect(normalizeSpanishMobile("+44 7911 123456")).toBeNull();
    expect(normalizeSpanishMobile("abc")).toBeNull();
    expect(normalizeSpanishMobile("")).toBeNull();
  });
});

import { normalizeInstagramHandle } from "./instagramHandle";

describe("normalizeInstagramHandle", () => {
  it("accepts handles, @handles and profile URLs", () => {
    expect(normalizeInstagramHandle("costabravarentaboat")).toBe("costabravarentaboat");
    expect(normalizeInstagramHandle(" @costa.brava_1 ")).toBe("costa.brava_1");
    expect(normalizeInstagramHandle("https://www.instagram.com/costabravarentaboat/?hl=es")).toBe("costabravarentaboat");
  });
  it("rejects empty, spaces, symbols and over-long names", () => {
    expect(normalizeInstagramHandle("")).toBeNull();
    expect(normalizeInstagramHandle("@")).toBeNull();
    expect(normalizeInstagramHandle("mi usuario")).toBeNull();
    expect(normalizeInstagramHandle("user!")).toBeNull();
    expect(normalizeInstagramHandle("a".repeat(31))).toBeNull();
  });
});

describe("personalCampaignCode", () => {
  it("builds PREFIX-9digits from any phone format", () => {
    expect(personalCampaignCode("ADIOSPEDRO", "+34611500372")).toBe("ADIOSPEDRO-611500372");
    expect(personalCampaignCode("ADIOSPEDRO", "+34 611 50 03 72")).toBe("ADIOSPEDRO-611500372");
  });
});

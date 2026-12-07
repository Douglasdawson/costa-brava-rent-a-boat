import { describe, it, expect } from "vitest";
import { normalizeBlogHref } from "./blogLinks";
import { getLocalizedPath } from "./i18n-routes";
import { SUPPORTED_LANGUAGES } from "./seoConstants";

describe("normalizeBlogHref", () => {
  it.each([...SUPPORTED_LANGUAGES])(
    "prefixes and translates legacy unprefixed paths for %s",
    lang => {
      expect(normalizeBlogHref("/barco/mingolla-brava-19", lang)).toBe(
        getLocalizedPath("boatDetail", lang, { slug: "mingolla-brava-19" })
      );
      expect(normalizeBlogHref("/blog/un-post", lang)).toBe(
        getLocalizedPath("blogDetail", lang, { slug: "un-post" })
      );
      expect(normalizeBlogHref("/destinos/tossa-de-mar", lang)).toBe(
        getLocalizedPath("destinationDetail", lang, { slug: "tossa-de-mar" })
      );
    }
  );

  it.each([...SUPPORTED_LANGUAGES])(
    "sends /barcos and /es/barcos to the licensed category in %s",
    lang => {
      const target = getLocalizedPath("categoryLicensed", lang);
      expect(normalizeBlogHref("/barcos", lang)).toBe(target);
      expect(normalizeBlogHref("/es/barcos", lang)).toBe(target);
      expect(normalizeBlogHref("/barcos#flota", lang)).toBe(`${target}#flota`);
    }
  );

  it("translates a link written for another language to the page language", () => {
    expect(normalizeBlogHref("/es/barco/astec-480", "fr")).toBe(
      getLocalizedPath("boatDetail", "fr", { slug: "astec-480" })
    );
  });

  it("keeps the query and hash", () => {
    expect(normalizeBlogHref("/es/alquiler-barcos-blanes?utm_source=blog#faq", "es")).toBe(
      "/es/alquiler-barcos-blanes?utm_source=blog#faq"
    );
  });

  it("drops bare anchors and anything that is not http(s) or a root-relative path", () => {
    for (const bad of [
      "#reservar",
      "",
      "mailto:a@b.es",
      "javascript:alert(1)",
      "tel:+34611500372",
      "//evil.example/x",
      "pagina-relativa",
    ]) {
      expect(normalizeBlogHref(bad, "es"), bad).toBeNull();
    }
  });

  it("leaves external links untouched and maps the site's own absolute URLs to paths", () => {
    expect(normalizeBlogHref("https://wa.me/34611500372", "es")).toBe("https://wa.me/34611500372");
    expect(normalizeBlogHref("https://www.costabravarentaboat.com/barco/trimarchi-57s", "de")).toBe(
      getLocalizedPath("boatDetail", "de", { slug: "trimarchi-57s" })
    );
  });

  it("does not turn files into language routes", () => {
    expect(normalizeBlogHref("/images/foo.jpg", "fr")).toBe("/images/foo.jpg");
    expect(normalizeBlogHref("/llms.txt", "fr")).toBe("/llms.txt");
  });
});

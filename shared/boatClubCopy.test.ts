import { describe, it, expect } from "vitest";
import { es } from "@/i18n/es";
import { ca } from "@/i18n/ca";
import { en } from "@/i18n/en";
import { de } from "@/i18n/de";
import { fr } from "@/i18n/fr";
import { it as itLocale } from "@/i18n/it";
import { nl } from "@/i18n/nl";
import { ru } from "@/i18n/ru";

// El Boat Club esta en pre-lanzamiento: lista de espera, sin cobros, sin fecha, sin poliza
// documentada ni cifra de plazas cerrada. Este guardian vigila que la landing no prometa en
// ningun idioma lo que el repo del club decia y esta web no puede cumplir (art. 61.2 TRLGDCU:
// lo publicado es exigible). Ver CLAUDE.md, "Hechos canonicos".

const LOCALES = { es, ca, en, de, fr, it: itLocale, nl, ru };

const FORBIDDEN: Array<[string, RegExp]> = [
  ["seguro todo riesgo", /todo riesgo|all[- ]risks?|tous risques|vollkasko|tot risc|tutto rischio|allrisk|все риски|всех рисков/i],
  ["navegacion ilimitada", /ilimitad|unlimited|illimit|unbegrenzt|onbeperkt|sense l[ií]mit|безлимит|неограничен/i],
  ["LNB incluida valorada en 250", /\b250\s?(€|eur)/i],
  ["cifra de plazas", /\b(8|9|12|15)\s+(plazas|spots|places|pla[cç]es|pl[aä]tze|plekken|posti|мест)\b/i],
  ["em/en dash", /[–—]/],
  ["competidor", /blanes boats|skipperi|click\s?&\s?boat/i],
];

describe("boatClubPage", () => {
  const base = es.boatClubPage;

  for (const [lang, locale] of Object.entries(LOCALES)) {
    describe(lang, () => {
      const page = locale.boatClubPage;

      it("tiene la misma forma que es.ts", () => {
        expect(page, "bloque ausente").toBeDefined();
        expect(page.steps).toHaveLength(base.steps.length);
        expect(page.includes).toHaveLength(base.includes.length);
        expect(page.compare).toHaveLength(base.compare.length);
        expect(page.requirements).toHaveLength(base.requirements.length);
        expect(page.faq).toHaveLength(base.faq.length);
        expect(page.plans.map(p => p.features.length)).toEqual(base.plans.map(p => p.features.length));
        expect(Object.keys(page.waitlist).sort()).toEqual(Object.keys(base.waitlist).sort());
      });

      it("respeta los limites de SEO", () => {
        expect(page.seoTitle.length).toBeLessThanOrEqual(65);
        expect(page.seoDescription.length).toBeLessThanOrEqual(160);
      });

      it("mantiene los precios y las condiciones", () => {
        // Currency position changes per language (200 € / €200): compare the amount only.
        expect(page.plans.map(p => p.price.replace(/\D/g, ""))).toEqual(
          base.plans.map(p => p.price.replace(/\D/g, ""))
        );
        expect(page.plansFootnote).toMatch(/500/);
        expect(page.plansFootnote).toMatch(/12/);
      });

      it("no promete lo que no puede cumplir", () => {
        const text = JSON.stringify(page);
        for (const [what, re] of FORBIDDEN) {
          expect(re.test(text), `${lang}: ${what}`).toBe(false);
        }
      });
    });
  }
});

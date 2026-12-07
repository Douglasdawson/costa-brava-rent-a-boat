import { db } from "../db";
import { seoCompetitors, seoKeywords } from "@shared/schema";
import { logger } from "../lib/logger";

const COMPETITORS = [
  { domain: "clickandboat.com", name: "Click&Boat", type: "platform" },
  { domain: "samboat.es", name: "SamBoat", type: "platform" },
  { domain: "blanesboats.com", name: "Blanes Boats", type: "local" },
  { domain: "ericboatsblanes.com", name: "Eric Boats", type: "local" },
  { domain: "rentaboatblanes.com", name: "Rent a Boat Blanes", type: "local" },
];

export async function seedCompetitors(): Promise<void> {
  for (const comp of COMPETITORS) {
    await db
      .insert(seoCompetitors)
      .values({
        domain: comp.domain,
        name: comp.name,
        type: comp.type,
        active: true,
      })
      .onConflictDoUpdate({
        target: seoCompetitors.domain,
        set: { name: comp.name, type: comp.type, active: true },
      });
  }
  logger.info(`[SEO] Seeded ${COMPETITORS.length} competitors`);
}

// Target keywords for the 6 priority towns (Blanes, Lloret, Malgrat, Santa
// Susanna, Calella, Pineda). GSC only upserts keywords that already generate
// impressions, so low-visibility town queries never enter the radar on their
// own; seeding them tracked=true makes SERP snapshots and the radar cover
// them from day one. cluster/intent mirror the deterministic rules in
// collectors/gsc.ts so a later GSC upsert does not flip the values.
const TRACKED_KEYWORDS: Array<{
  keyword: string;
  language: string;
  cluster: string;
  intent: string;
}> = [
  { keyword: "alquiler barco lloret de mar", language: "es", cluster: "local", intent: "transactional" },
  { keyword: "alquiler barco sin licencia lloret de mar", language: "es", cluster: "sin-licencia", intent: "transactional" },
  { keyword: "alquiler barco malgrat de mar", language: "es", cluster: "local", intent: "transactional" },
  { keyword: "alquiler barco santa susanna", language: "es", cluster: "local", intent: "transactional" },
  { keyword: "alquiler barco calella", language: "es", cluster: "local", intent: "transactional" },
  { keyword: "alquiler barco pineda de mar", language: "es", cluster: "local", intent: "transactional" },
  { keyword: "alquiler barco maresme", language: "es", cluster: "general", intent: "transactional" },
  { keyword: "boot huren lloret de mar", language: "nl", cluster: "local", intent: "transactional" },
  { keyword: "boot huren malgrat de mar", language: "nl", cluster: "local", intent: "transactional" },
  { keyword: "boottocht santa susanna", language: "nl", cluster: "local", intent: "commercial" },
  { keyword: "boottocht blanes", language: "nl", cluster: "local", intent: "commercial" },
  { keyword: "boot mieten lloret de mar", language: "de", cluster: "local", intent: "transactional" },
  { keyword: "boot mieten calella", language: "de", cluster: "local", intent: "transactional" },
  { keyword: "boat rental lloret de mar", language: "en", cluster: "local", intent: "transactional" },
  { keyword: "rent a boat lloret de mar", language: "en", cluster: "local", intent: "transactional" },
  { keyword: "location bateau lloret de mar", language: "fr", cluster: "local", intent: "transactional" },
  // Licensed-segment retarget 2026-08-06: the buyers of the 80-115 CV fleet
  // search "lancha", "sin patrón" and Tossa, almost never "con licencia"
  // (225 imp/90d). These head terms measure the /es/barcos-con-licencia rebuild.
  { keyword: "alquiler lancha costa brava", language: "es", cluster: "con-licencia", intent: "transactional" },
  { keyword: "alquiler lancha blanes", language: "es", cluster: "con-licencia", intent: "transactional" },
  { keyword: "alquiler barco costa brava sin patron", language: "es", cluster: "con-licencia", intent: "transactional" },
  { keyword: "alquiler barco sin patron costa brava", language: "es", cluster: "con-licencia", intent: "transactional" },
  { keyword: "alquiler barco tossa de mar", language: "es", cluster: "local", intent: "transactional" },
  { keyword: "alquiler barcos tossa de mar", language: "es", cluster: "local", intent: "transactional" },
  { keyword: "alquiler de barcos privados tossa de mar", language: "es", cluster: "local", intent: "transactional" },
  { keyword: "alquiler barco con licencia", language: "es", cluster: "con-licencia", intent: "transactional" },
  { keyword: "alquiler barco costa brava con licencia", language: "es", cluster: "con-licencia", intent: "transactional" },
  // Captained cluster 2026-08-06: ~1,000 imp/90d landing on the generic home
  // (pos 9.6-13). These measure the /es/alquiler-barco-con-patron landing.
  { keyword: "alquiler barco con patron costa brava", language: "es", cluster: "con-patron", intent: "transactional" },
  { keyword: "alquiler barco costa brava con patron", language: "es", cluster: "con-patron", intent: "transactional" },
  { keyword: "barco con patron costa brava", language: "es", cluster: "con-patron", intent: "transactional" },
  { keyword: "excursiones en barco blanes", language: "es", cluster: "con-patron", intent: "transactional" },
  { keyword: "paseo en barco blanes", language: "es", cluster: "con-patron", intent: "transactional" },
  { keyword: "excursion privada en barco costa brava", language: "es", cluster: "con-patron", intent: "transactional" },
  // Titulín cluster (RD 1188/2025, 2026-09-13): from October every renter needs the Licencia de
  // Navegación, so the course intent becomes the top of the rental funnel. These measure the
  // pillar /es/licencia-navegacion-titulin and the post-era category page.
  { keyword: "titulin", language: "es", cluster: "titulin", intent: "informational" },
  { keyword: "licencia de navegacion blanes", language: "es", cluster: "titulin", intent: "transactional" },
  { keyword: "licencia de navegacion costa brava", language: "es", cluster: "titulin", intent: "transactional" },
  { keyword: "curso licencia de navegacion girona", language: "es", cluster: "titulin", intent: "transactional" },
  { keyword: "escuela nautica blanes", language: "es", cluster: "titulin", intent: "transactional" },
  { keyword: "escola nautica blanes", language: "ca", cluster: "titulin", intent: "transactional" },
  { keyword: "alquiler barco con titulin", language: "es", cluster: "titulin", intent: "transactional" },
  { keyword: "alquiler lancha blanes titulin", language: "es", cluster: "titulin", intent: "transactional" },
  { keyword: "bootsführerschein spanien", language: "de", cluster: "titulin", intent: "informational" },
  // Boat Club cluster (2026-12-07): the club went live on 2026-12-03 and had no keyword measuring it.
  // "club nautico" is another entity (a marina), so it is left out on purpose.
  { keyword: "boat club blanes", language: "es", cluster: "boat-club", intent: "commercial" },
  { keyword: "boat club costa brava", language: "es", cluster: "boat-club", intent: "commercial" },
  { keyword: "club de barcos costa brava", language: "es", cluster: "boat-club", intent: "commercial" },
  { keyword: "navegar sin comprar barco", language: "es", cluster: "boat-club", intent: "informational" },
  { keyword: "alquiler de barco por suscripcion", language: "es", cluster: "boat-club", intent: "commercial" },
  { keyword: "boat club girona", language: "es", cluster: "boat-club", intent: "commercial" },
  { keyword: "boat club spain", language: "en", cluster: "boat-club", intent: "commercial" },
  // School cluster (2026-12-07): the six guides now live in the blog and the hub is the course page.
  { keyword: "curso licencia de navegacion blanes", language: "es", cluster: "escuela", intent: "transactional" },
  { keyword: "curso titulin blanes", language: "es", cluster: "escuela", intent: "transactional" },
  { keyword: "licencia de navegacion con 16 años", language: "es", cluster: "escuela", intent: "informational" },
  { keyword: "reconocimiento psicofisico nautico", language: "es", cluster: "escuela", intent: "informational" },
  { keyword: "licencia pnb o per", language: "es", cluster: "escuela", intent: "informational" },
  { keyword: "licencia de navegacion sin examen", language: "es", cluster: "escuela", intent: "informational" },
  { keyword: "quien puede dar las practicas de la licencia de navegacion", language: "es", cluster: "escuela", intent: "informational" },
];

export async function seedTrackedKeywords(): Promise<void> {
  for (const kw of TRACKED_KEYWORDS) {
    await db
      .insert(seoKeywords)
      .values({ ...kw, tracked: true })
      .onConflictDoUpdate({
        target: [seoKeywords.keyword, seoKeywords.language],
        set: { tracked: true },
      });
  }
  logger.info(`[SEO] Seeded ${TRACKED_KEYWORDS.length} tracked target keywords`);
}

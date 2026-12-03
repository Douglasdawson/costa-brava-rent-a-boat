/**
 * Boat Club: precios previstos de la temporada. Fuente unica de las cifras que calcula la landing
 * (totales de temporada y pago unico). Decision del dueno 2026-12-03: 220/350/490 al mes, alta de 250
 * solo la primera vez. Modelo en `~/cbrbboatclub/docs/modelo-temporada-cbrbc.md`. Si cambian, cambia
 * aqui y en `plans[].price` de los 8 locales (`shared/boatClubCopy.test.ts` vigila que coincidan).
 *
 * Modelo (decision del dueno, 2026-12-03): temporada de abril a octubre = 7 cuotas, pago mensual o
 * pago unico con descuento SOLO sobre las cuotas; el alta va aparte; IVA incluido en todo.
 */
export const BOAT_CLUB_SEASON_MONTHS = 7;
export const BOAT_CLUB_UPFRONT_DISCOUNT_PCT = 10;
export const BOAT_CLUB_SIGNUP_EUR = 250;
/** Cuota mensual por plan, en el orden de `boatClubPage.plans` (Entre Semana, Semana Completa, Duo). */
export const BOAT_CLUB_MONTHLY_EUR = [220, 350, 490] as const;

/** Totales de temporada de una cuota mensual: mes a mes y en pago unico. */
export function boatClubSeasonTotals(monthlyEur: number) {
  const monthlyTotal = monthlyEur * BOAT_CLUB_SEASON_MONTHS;
  const upfrontTotal = Math.round((monthlyTotal * (100 - BOAT_CLUB_UPFRONT_DISCOUNT_PCT)) / 100);
  return { monthlyTotal, upfrontTotal };
}

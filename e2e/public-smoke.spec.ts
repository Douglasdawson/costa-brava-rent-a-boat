import { test, expect } from "@playwright/test";

// Smoke of representative public pages + the jet ski additions. Not exhaustive
// (40 pages × 8 langs is infeasible/flaky); covers the high-value surfaces.

test("home ES: fleet heading + jet ski card, no crash", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));

  await page.goto("/es/");
  await expect(
    page.getByRole("heading", { name: "Elige tu experiencia en el mar" }),
  ).toBeVisible();
  // Jet ski now appears in the fleet grid.
  await expect(page.getByText("Circuito en Jet Ski").first()).toBeVisible();

  expect(pageErrors, pageErrors.join("\n")).toHaveLength(0);
});

test("home EN: localized fleet heading", async ({ page }) => {
  await page.goto("/en/");
  await expect(
    page.getByRole("heading", { name: "Choose your day on the water" }),
  ).toBeVisible();
});

test("jet ski landings render and never expose 'partner'", async ({ page }) => {
  for (const slug of [
    "circuito-jet-ski-blanes",
    "excursion-jet-ski-blanes-tossa",
  ]) {
    const resp = await page.goto(`/es/${slug}`);
    expect(resp?.status(), slug).toBeLessThan(400);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/partner|reventa/i);
  }
});

// Every public ES route of the inventory (50). Status < 400, the page's own h1 is visible and the
// client throws nothing. Routes the app redirects (e.g. a hidden product) still end on a page with an h1.
const PUBLIC_ES_ROUTES = [
  "/es/",
  "/es/alquiler-barcos-blanes",
  "/es/alquiler-barcos-lloret-de-mar",
  "/es/alquiler-barcos-tossa-de-mar",
  "/es/alquiler-barcos-malgrat-de-mar",
  "/es/alquiler-barcos-santa-susanna",
  "/es/alquiler-barcos-calella",
  "/es/alquiler-barcos-pineda-de-mar",
  "/es/alquiler-barcos-palafolls",
  "/es/alquiler-barcos-tordera",
  "/es/alquiler-barcos-cerca-barcelona",
  "/es/alquiler-barcos-costa-brava",
  "/es/barcos-sin-licencia",
  "/es/barcos-con-licencia",
  "/es/alquiler-barco-con-patron",
  "/es/licencia-navegacion-titulin",
  "/es/blog",
  "/es/faq",
  "/es/glosario",
  "/es/galeria",
  "/es/rutas",
  "/es/precios",
  "/es/testimonios",
  "/es/tarjetas-regalo",
  "/es/sobre-nosotros",
  "/es/garantias",
  "/es/destinos",
  "/es/salidas-compartidas",
  "/es/circuito-jet-ski-blanes",
  "/es/excursion-jet-ski-blanes-tossa",
  "/es/efoil-blanes",
  "/es/alquiler-moto-de-agua-blanes",
  "/es/alquiler-motos-lloret",
  "/es/boat-club-blanes",
  "/es/actividades-costa-brava",
  "/es/tienda",
  "/es/fuegos-blanes",
  "/es/barco/mingolla-brava-19",
  "/es/blog/alquilar-barco-con-patron-o-sin-patron-costa-brava",
  "/es/destinos/sa-palomera",
  "/es/excursion-snorkel-barco-blanes",
  "/es/barco-familias-costa-brava",
  "/es/paseo-atardecer-barco-blanes",
  "/es/pesca-barco-blanes",
  "/es/politica-privacidad",
  "/es/terminos-condiciones",
  "/es/politica-cookies",
  "/es/aviso-legal",
  "/es/condiciones-generales",
  "/es/accesibilidad",
];

test("every public ES route renders its h1 without client errors", async ({ page }) => {
  for (const route of PUBLIC_ES_ROUTES) {
    const pageErrors: string[] = [];
    const onError = (e: Error) => pageErrors.push(e.message);
    page.on("pageerror", onError);
    const resp = await page.goto(route);
    expect(resp?.status(), route).toBeLessThan(400);
    await expect(page.locator("h1").first(), route).toBeVisible();
    page.off("pageerror", onError);
    expect(pageErrors, `${route}: ${pageErrors.join("\n")}`).toHaveLength(0);
  }
});

import { test, expect, devices, type APIRequestContext } from "@playwright/test";
import { ADMIN_PIN, BASE_URL, adminApi, findInquiryByPhone, publicApi } from "./helpers";

// ADIOSPEDRO campaign, end to end: a visitor lands from Instagram, registers, gets a personal
// code, uses it on a booking request, and every step shows up in the CRM.
//
// Driven in the browser: the landing and the CRM monitor (real PIN login). Driven through the API:
// redeeming the code (the booking wizard UI is out of scope by repo convention, see
// capture-booking.spec.ts) and the per-record checks (CSV row, discount code, inquiry), because the
// CRM code list is unordered and paginated, so hunting a row there would be flaky.
//
// Local only (BASE_URL is localhost). Rows are marked E2E-/e2e- and left behind, like the rest of
// the suite, so every counter assertion is a before/after delta.
//
// A second, quieter visitor (no marketing consent, a request that is never converted, two visits
// that never register) makes every funnel counter differ from its neighbours: 3 visits, 2 leads,
// 1 with marketing, 2 requests, 1 converted. With a single happy path every delta would be +1 and a
// number shown in the wrong row of the monitor would pass unnoticed.

const SLUG = "adiospedro";
const BOAT = { id: "pacific-craft-625", name: "Pacific Craft 625" }; // licensed: licence-free boats are not bookable from 2026-10-01
const IN_SERVICE_WINDOW = "2027-06-16";
const BEFORE_SERVICE_WINDOW = "2026-12-15";
const TOTAL_A = 170;
const TOTAL_B = 95;

interface Stats {
  code: { issued: number; redeemed: number; percent: number };
  visits: { total: number; bySource: { source: string; n: number }[] };
  leads: { total: number; withMarketing: number; withInstagram: number; withPhone: number };
  inquiries: {
    total: number;
    converted: number;
    estimatedTotal: number;
    convertedTotal: number;
    byBoat: { boat: string | null; n: number }[];
  };
}

async function getStats(admin: APIRequestContext): Promise<Stats> {
  const res = await admin.get(`/api/admin/campaigns/${SLUG}/stats`);
  expect(res.ok(), `stats ${res.status()}`).toBeTruthy();
  return res.json();
}

const randomOctet = () => Math.floor(Math.random() * 254) + 1;
const randomIp = () => `10.${randomOctet()}.${randomOctet()}.${randomOctet()}`;

test("ADIOSPEDRO: landing -> personal code -> request with the code -> visible in the CRM", async ({
  browser,
  playwright,
}) => {
  // Cold Vite compiles of the landing and the CRM bundle can take a while on a fresh server.
  test.setTimeout(180_000);

  // One unique identity per run. The code is derived from the phone (6 + 8 digits = a valid
  // Spanish mobile), so the phones must be unique too.
  const run = `${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
  const phone9 = `6${String(Date.now()).slice(-8)}`;
  const otherPhone9 = `6${String((Number(phone9.slice(1)) + 1) % 1e8).padStart(8, "0")}`;
  const name = `E2E-AP-${run}`;
  const email = `e2e-ap-${run}@example.com`;
  const instagram = `e2e_ap_${run}`;
  const utmSource = `e2e-${run}`;
  const code = `ADIOSPEDRO-${phone9}`;
  // The quieter second visitor: the other mobile, no marketing consent.
  const nameB = `E2E-AP-B-${run}`;
  const emailB = `e2e-ap-b-${run}@example.com`;
  const codeB = `ADIOSPEDRO-${otherPhone9}`;
  // Fresh per-IP rate-limit buckets on every run (the server trusts X-Forwarded-For): register is
  // 8/h, discount validation 10/15min and inquiries 5/h, so back-to-back runs would otherwise 429.
  const ip = randomIp();

  const admin = await adminApi(playwright);
  const pub = await publicApi(playwright, { "X-Forwarded-For": ip });
  const visitor = await browser.newContext({
    ...devices["iPhone 13"],
    baseURL: BASE_URL,
    extraHTTPHeaders: { "X-Forwarded-For": ip },
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  // "essential" = the banner is gone and the visitor has NOT accepted tracking.
  await visitor.addInitScript(() => localStorage.setItem("cookieConsent", "essential"));

  const validate = async (body: Record<string, unknown>) => {
    const res = await pub.post("/api/discounts/validate", { data: { code, ...body } });
    expect(res.status(), `validate ${res.status()}`).toBe(200);
    return res.json();
  };
  const requestWithCode = async (who: {
    firstName: string;
    phone9: string;
    email: string;
    code: string;
    total: number;
  }) => {
    const res = await pub.post("/api/booking-inquiries", {
      data: {
        boatId: BOAT.id,
        boatName: BOAT.name,
        bookingDate: IN_SERVICE_WINDOW,
        duration: "4h",
        numberOfPeople: 4,
        firstName: who.firstName,
        lastName: "E2E",
        phonePrefix: "+34",
        phoneNumber: who.phone9,
        email: who.email,
        couponCode: who.code,
        estimatedTotal: who.total.toFixed(2),
        source: "web",
        language: "es",
      },
    });
    expect(res.status(), await res.text()).toBe(201);
    return (await res.json()).id as string;
  };

  try {
    const before = await getStats(admin);
    // The use counter runs after the inquiry response (fire-and-forget on the server).
    const waitRedeemed = (n: number) =>
      expect
        .poll(async () => (await getStats(admin)).code.redeemed - before.code.redeemed, {
          timeout: 15_000,
        })
        .toBe(n);

    // ---------------------------------------------------------------- 1. visitor, from Instagram
    const page = await visitor.newPage();
    await test.step("the landing counts the visit with its UTM source", async () => {
      const visit = page.waitForResponse(
        r => r.url().includes(`/api/campaigns/${SLUG}/visit`) && r.request().method() === "POST"
      );
      await page.goto(
        `/es/adios-pedro?utm_source=${utmSource}&utm_medium=e2e&utm_campaign=adiospedro-e2e`
      );
      expect((await visit).status()).toBe(204);
    });

    await test.step("the form issues the personal code and hands it over", async () => {
      const form = page.locator("form", { has: page.locator("#ap-name") });
      await form.locator("#ap-name").fill(name);
      await form.locator("#ap-email").fill(email);
      // Spaced on purpose: the landing and the server both normalise to +34XXXXXXXXX.
      await form
        .locator("#ap-phone")
        .fill(`${phone9.slice(0, 3)} ${phone9.slice(3, 6)} ${phone9.slice(6)}`);
      await form.locator("#ap-ig").fill(`@${instagram}`);
      await form.getByRole("checkbox").check();

      const registered = page.waitForResponse(r =>
        r.url().endsWith(`/api/campaigns/${SLUG}/register`)
      );
      await form.locator("button[type=submit]").click();
      const res = await registered;
      expect(res.status(), await res.text()).toBe(201);
      expect(await res.json()).toMatchObject({ success: true, code, phone: `+34${phone9}` });

      const panel = page.locator("#codigo").getByRole("status");
      await expect(panel).toContainText(code);
      // The form is taller than this panel: without a scroll the code ends up above the screen
      // (seen on iPhone: the panel started at -143px). Below the floating header, not hidden by it.
      await expect
        .poll(async () => (await panel.boundingBox())?.y ?? -1000, { timeout: 5_000 })
        .toBeGreaterThanOrEqual(80);
      await expect(panel.getByText(code)).toBeInViewport();
      // The WhatsApp the visitor sends to Costa Brava carries the code.
      await expect(page.locator("#codigo a[href^='https://wa.me/']")).toHaveAttribute(
        "href",
        new RegExp(code)
      );
      // Landing -> booking wizard handoff: these two keys are what the wizard reads.
      const stored = await page.evaluate(() => ({
        promo: localStorage.getItem("cb_promo"),
        phone: localStorage.getItem("cb_promo_phone"),
      }));
      expect(stored).toEqual({ promo: code, phone: phone9 });
    });

    // ------------------------------------------- 2. the code works where it must, and only there
    // Order matters: once the code is used, "consumed" is answered before any other reason.
    await test.step("the code is valid for 2027 with the same mobile, refused otherwise", async () => {
      expect(
        await validate({ phone: `+34 ${phone9}`, bookingDate: IN_SERVICE_WINDOW })
      ).toMatchObject({
        valid: true,
        type: "discount",
        discountPercent: 10,
      });
      expect(
        await validate({ phone: `+34 ${phone9}`, bookingDate: BEFORE_SERVICE_WINDOW })
      ).toMatchObject({
        valid: false,
        errorCode: "date_not_applicable",
      });
      expect(
        await validate({ phone: `+34 ${otherPhone9}`, bookingDate: IN_SERVICE_WINDOW })
      ).toMatchObject({
        valid: false,
        errorCode: "phone_mismatch",
      });
    });

    // ------------------------------------------------- 3. a booking request that uses the code
    let inquiryId = "";
    await test.step("a request with the code is captured and burns the code (single use)", async () => {
      inquiryId = await requestWithCode({ firstName: name, phone9, email, code, total: TOTAL_A });
      await waitRedeemed(1);
      expect(
        await validate({ phone: `+34 ${phone9}`, bookingDate: IN_SERVICE_WINDOW })
      ).toMatchObject({
        valid: false,
        errorCode: "consumed",
      });
    });

    // ------------------------------- 4. a quieter visitor: no consent, never converts, two lurkers
    await test.step("a second visitor registers without marketing and files a request that stays open", async () => {
      for (let i = 0; i < 2; i++) {
        const lurker = await pub.post(`/api/campaigns/${SLUG}/visit`, { data: {} });
        expect(lurker.status()).toBe(204);
      }
      const registered = await pub.post(`/api/campaigns/${SLUG}/register`, {
        data: {
          firstName: nameB,
          email: emailB,
          phone: `+34${otherPhone9}`,
          instagramHandle: `e2e_ap_b_${run}`,
          language: "es",
          marketingConsent: false,
        },
      });
      expect(registered.status(), await registered.text()).toBe(201);
      expect(await registered.json()).toMatchObject({ code: codeB });
      await requestWithCode({
        firstName: nameB,
        phone9: otherPhone9,
        email: emailB,
        code: codeB,
        total: TOTAL_B,
      });
      await waitRedeemed(2);
    });

    // --------------------------------------------------- 5. everything is registered in the CRM
    await test.step("the CRM has the leads (CSV), the code and the request", async () => {
      const csv = await admin.get(`/api/admin/campaigns/${SLUG}/leads.csv`);
      expect(csv.ok(), `csv ${csv.status()}`).toBeTruthy();
      const lines = (await csv.text()).split("\r\n");

      const row = lines.find(line => line.includes(email));
      expect(row, "lead row in the CSV export").toBeTruthy();
      for (const cell of [name, code, instagram, utmSource, "es", "si"]) {
        expect(row, `CSV cell ${cell}`).toContain(`"${cell}"`);
      }
      expect(row).toContain(phone9);

      // The visitor who did not tick the box is exported as such (it feeds the Meta/mailing audiences).
      const rowB = lines.find(line => line.includes(emailB));
      expect(rowB, "second lead row in the CSV export").toBeTruthy();
      expect(rowB).toContain(`"${codeB}"`);
      expect(rowB).toContain(`"no"`);

      const codes = await admin.get("/api/admin/discounts");
      expect(codes.ok(), `discounts ${codes.status()}`).toBeTruthy();
      const stored = ((await codes.json()) as Array<Record<string, unknown>>).find(
        c => c.code === code
      );
      expect(stored, "discount code in the CRM").toMatchObject({
        discountPercent: 10,
        maxUses: 1,
        currentUses: 1,
        isActive: true,
        customerEmail: email,
        serviceFrom: "2027-01-01",
        serviceUntil: "2027-12-31",
      });
      expect(String(stored?.customerPhone)).toContain(phone9);

      const inquiry = (await findInquiryByPhone(admin, phone9)) as
        | { id: string; couponCode: string }
        | undefined;
      expect(inquiry, "inquiry in the CRM").toBeTruthy();
      expect(inquiry).toMatchObject({ id: inquiryId, couponCode: code });
    });

    await test.step("the team marks the first request as converted", async () => {
      const res = await admin.patch(`/api/admin/booking-inquiries/${inquiryId}`, {
        data: { status: "converted" },
      });
      expect(res.ok(), `patch ${res.status()}`).toBeTruthy();
    });

    const after = await getStats(admin);
    await test.step("the monitor counters moved by exactly this run", async () => {
      expect(after.visits.total - before.visits.total).toBe(3); // landing + two lurkers
      expect(after.leads.total - before.leads.total).toBe(2);
      expect(after.leads.withMarketing - before.leads.withMarketing).toBe(1);
      expect(after.leads.withInstagram - before.leads.withInstagram).toBe(2);
      expect(after.leads.withPhone - before.leads.withPhone).toBe(2);
      expect(after.code.issued - before.code.issued).toBe(2);
      expect(after.code.redeemed - before.code.redeemed).toBe(2);
      expect(after.inquiries.total - before.inquiries.total).toBe(2);
      expect(after.inquiries.converted - before.inquiries.converted).toBe(1);
      expect(after.inquiries.estimatedTotal - before.inquiries.estimatedTotal).toBeCloseTo(
        TOTAL_A + TOTAL_B,
        2
      );
      expect(after.inquiries.convertedTotal - before.inquiries.convertedTotal).toBeCloseTo(
        TOTAL_A,
        2
      );
      // Our own source row: exactly one landing load, so a double-fired visit would show up here.
      expect(after.visits.bySource.find(s => s.source === utmSource)).toEqual({
        source: utmSource,
        n: 1,
      });
      expect(after.inquiries.byBoat.find(b => b.boat === BOAT.name)?.n).toBeGreaterThan(1);
    });

    // ------------------------------------- 6. and the admin sees it, in the actual panel
    await test.step("the CRM panel shows the campaign monitor with those numbers", async () => {
      // The CRM gate lives in sessionStorage (set by the login screen), so the saved cookie alone
      // is not enough: log in through the real PIN screen, with its own login-limiter bucket.
      const crm = await browser.newContext({
        baseURL: BASE_URL,
        extraHTTPHeaders: { "X-Forwarded-For": randomIp() },
        viewport: { width: 1280, height: 900 },
        reducedMotion: "reduce",
        serviceWorkers: "block",
      });
      await crm.addInitScript(() => localStorage.setItem("cookieConsent", "essential"));
      try {
        const panel = await crm.newPage();
        await panel.goto("/es/login");
        await panel.locator("#pin").fill(ADMIN_PIN);
        await panel.getByTestId("button-admin-login").click();
        await panel.waitForURL(/\/crm/);
        await panel.goto("/crm/discounts");
        const monitor = panel.getByRole("region", { name: "Campaña ADIOSPEDRO" });
        await expect(monitor).toBeVisible({ timeout: 60_000 });

        const funnel: Array<[RegExp, number]> = [
          [/^Visitas a la landing/, after.visits.total],
          [/^Registros/, after.leads.total],
          [/^Aceptan marketing/, after.leads.withMarketing],
          [/^Peticiones con el código/, after.inquiries.total],
          [/^Convertidas en alquiler/, after.inquiries.converted],
        ];
        for (const [label, value] of funnel) {
          await expect(
            monitor.getByRole("row", { name: label }).getByRole("cell").nth(1)
          ).toHaveText(String(value));
        }
        await expect(monitor).toContainText(
          `emitidos ${after.code.issued} · canjeados ${after.code.redeemed}`
        );
        await expect(
          monitor.getByRole("row").filter({ hasText: utmSource }).getByRole("cell").nth(1)
        ).toHaveText("1");
        const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(
          new Date()
        );
        await expect(monitor.getByRole("row").filter({ hasText: today })).toBeVisible();
        await expect(monitor.getByRole("link", { name: /Descargar leads/ })).toHaveAttribute(
          "href",
          `/api/admin/campaigns/${SLUG}/leads.csv`
        );
      } finally {
        await crm.close();
      }
    });
  } finally {
    await visitor.close();
    await pub.dispose();
    await admin.dispose();
  }
});

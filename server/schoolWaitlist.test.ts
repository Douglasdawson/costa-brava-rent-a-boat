/**
 * POST /api/school-waitlist: the hub's waiting list, forwarded server to server to the school.
 * The school is ALWAYS mocked here (global fetch stub on a made-up host): no test may ever reach the
 * real site or write into its list.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mocks = vi.hoisted(() => ({
  ga4: vi.fn(),
  error: vi.fn(),
}));

vi.mock("./lib/analyticsServer", () => ({
  sendGA4Event: mocks.ga4,
  deriveClientIdFromRequest: () => "test-client",
}));
vi.mock("./lib/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: mocks.error, debug: vi.fn() },
}));

import express from "express";
import { ESCOLA_NAUTICA_DOMAIN } from "../shared/escolaNauticaLinks";
import request from "supertest";
import {
  buildSchoolPayload,
  maskEmail,
  registerSchoolWaitlistRoutes,
  schoolWaitlistSchema,
  schoolWaitlistUrl,
} from "./routes/school-waitlist";

const SCHOOL = "https://school.test.invalid";
const VALID = {
  name: "Marta Puig",
  email: "marta@example.com",
  phone: "+34 600 000 000",
  consent: true,
  language: "ca",
  ref: "AB12CD",
  utmSource: "google",
  utmMedium: "organic",
  utmCampaign: "brand",
  utmContent: "ad1",
};

function makeApp(limits: { visitorMax?: number; globalMax?: number } = {}) {
  const app = express();
  app.use(express.json());
  registerSchoolWaitlistRoutes(app, { retryDelayMs: 0, ...limits });
  return app;
}

const reply = (status: number, body: unknown = {}) =>
  Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
  );

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  mocks.ga4.mockReset();
  mocks.error.mockReset();
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  process.env.ESCOLA_API_URL = SCHOOL;
  delete process.env.CBRB_FORWARD_KEY;
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.ESCOLA_API_URL;
  delete process.env.CBRB_FORWARD_KEY;
});

describe("payload forwarded to the school", () => {
  it("maps to the school's contract: the visitor's own utm as it came, plus source", () => {
    const payload = buildSchoolPayload(schoolWaitlistSchema.parse(VALID));
    expect(payload).toEqual({
      name: "Marta Puig",
      email: "marta@example.com",
      phone: "+34 600 000 000",
      consent: true,
      idioma: "ca",
      ref: "AB12CD",
      utmSource: "google",
      utmMedium: "organic",
      utmCampaign: "brand",
      utmContent: "ad1",
      source: "cbrb-hub",
    });
  });

  it("does not invent attribution: no utm in, no utm out (organic and referral visits stay unlabelled)", () => {
    const payload = buildSchoolPayload(
      schoolWaitlistSchema.parse({
        name: VALID.name,
        email: VALID.email,
        consent: true,
        language: "es",
      })
    );
    expect(payload).toEqual({
      name: "Marta Puig",
      email: "marta@example.com",
      consent: true,
      idioma: "es",
      source: "cbrb-hub",
    });
  });

  it("leaves out an empty phone and an empty ref instead of sending blanks", () => {
    const payload = buildSchoolPayload(
      schoolWaitlistSchema.parse({ ...VALID, phone: "", ref: "" })
    );
    expect(payload).not.toHaveProperty("phone");
    expect(payload).not.toHaveProperty("ref");
  });

  it("the school's own limits hold here too (name 120, phone 30, ref 20)", () => {
    expect(schoolWaitlistSchema.safeParse({ ...VALID, name: "a".repeat(121) }).success).toBe(false);
    expect(schoolWaitlistSchema.safeParse({ ...VALID, phone: "1".repeat(31) }).success).toBe(false);
    expect(schoolWaitlistSchema.safeParse({ ...VALID, ref: "x".repeat(21) }).success).toBe(false);
  });

  it("builds the endpoint from ESCOLA_API_URL and never defaults to a real host", () => {
    expect(schoolWaitlistUrl(SCHOOL)).toBe(`${SCHOOL}/api/waitlist`);
    expect(schoolWaitlistUrl(`${SCHOOL}/`)).toBe(`${SCHOOL}/api/waitlist`);
    expect(schoolWaitlistUrl(undefined)).toBeNull();
    expect(schoolWaitlistUrl("")).toBeNull();
    expect(schoolWaitlistUrl("not a url")).toBeNull();
    expect(schoolWaitlistUrl("ftp://x.test")).toBeNull();
  });

  it("masks the e-mail for logs", () => {
    expect(maskEmail("marta@example.com")).toBe("m***@example.com");
  });
});

describe("POST /api/school-waitlist", () => {
  it("forwards once, answers 201, tells whether the invite code applied, and emits the GA4 lead", async () => {
    fetchMock.mockImplementation(() =>
      reply(201, { ok: true, codigo: "ZZ99", refAplicado: false })
    );
    const res = await request(makeApp()).post("/api/school-waitlist").send(VALID);

    expect(res.status).toBe(201);
    // The visitor's own invite code goes back to the browser (the success screen shows it).
    expect(res.body).toEqual({ success: true, refApplied: false, code: "ZZ99" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${SCHOOL}/api/waitlist`);
    expect(String(url)).not.toContain(new URL(ESCOLA_NAUTICA_DOMAIN).hostname);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toMatchObject({
      idioma: "ca",
      consent: true,
      source: "cbrb-hub",
      utmSource: "google",
      utmContent: "ad1",
    });
    expect(init.headers).not.toHaveProperty("x-cbrb-key");

    expect(mocks.ga4).toHaveBeenCalledTimes(1);
    const [event, params] = mocks.ga4.mock.calls[0];
    expect(event).toBe("school_waitlist_signup");
    expect(params).toMatchObject({
      source: "school_waitlist",
      language: "ca",
      utm_source: "google",
      has_ref: 1,
    });
    // No personal data in analytics.
    const dump = JSON.stringify(params);
    expect(dump).not.toContain("marta");
    expect(dump).not.toContain("600");
  });

  it("sends x-cbrb-key only when CBRB_FORWARD_KEY is configured (and never x-api-key)", async () => {
    process.env.CBRB_FORWARD_KEY = "test-key-not-real";
    fetchMock.mockImplementation(() => reply(201, { ok: true }));
    const res = await request(makeApp()).post("/api/school-waitlist").send(VALID);
    expect(res.status).toBe(201);
    expect(res.body.refApplied).toBeNull();
    expect(res.body.code).toBeNull();
    const headers = fetchMock.mock.calls[0][1].headers;
    expect(headers["x-cbrb-key"]).toBe("test-key-not-real");
    expect(headers).not.toHaveProperty("x-api-key");
  });

  it("drops a code that does not look like a code instead of passing it to the browser", async () => {
    fetchMock.mockImplementation(() => reply(201, { ok: true, codigo: "<script>x</script>" }));
    const res = await request(makeApp()).post("/api/school-waitlist").send(VALID);
    expect(res.body.code).toBeNull();
  });

  it("rejects a body the school would reject, without calling it", async () => {
    const app = makeApp();
    for (const bad of [
      { ...VALID, consent: false },
      { ...VALID, consent: undefined },
      { ...VALID, email: "no-es-un-correo" },
      { ...VALID, name: "A" },
      { ...VALID, language: "de" },
    ]) {
      const res = await request(app).post("/api/school-waitlist").send(bad);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe("invalid");
    }
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mocks.ga4).not.toHaveBeenCalled();
  });

  it("honeypot: answers as if it worked and forwards nothing", async () => {
    const res = await request(makeApp())
      .post("/api/school-waitlist")
      .send({ ...VALID, website: "http://spam.test" });
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mocks.ga4).not.toHaveBeenCalled();
  });

  it("retries once on a 5xx and succeeds", async () => {
    fetchMock
      .mockImplementationOnce(() => reply(502))
      .mockImplementationOnce(() => reply(201, { ok: true, refAplicado: true }));
    const res = await request(makeApp()).post("/api/school-waitlist").send(VALID);
    expect(res.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(mocks.error).not.toHaveBeenCalled();
  });

  it("school down: 503, the visitor is told it was not saved, the failure is logged masked, no GA4 lead", async () => {
    fetchMock.mockImplementation(() => Promise.reject(new Error("ECONNREFUSED")));
    const res = await request(makeApp()).post("/api/school-waitlist").send(VALID);
    expect(res.status).toBe(503);
    expect(res.body.code).toBe("unavailable");
    expect(res.body.message).toMatch(/No hemos podido guardar/);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(mocks.error).toHaveBeenCalledTimes(1);
    const [, ctx] = mocks.error.mock.calls[0];
    expect(ctx).toMatchObject({
      reason: "unavailable",
      attempts: 2,
      email: "m***@example.com",
      language: "ca",
    });
    expect(JSON.stringify(ctx)).not.toContain("marta@");
    expect(mocks.ga4).not.toHaveBeenCalled();
  });

  it("the school's own 429 is not retried and reads as 'try later'", async () => {
    fetchMock.mockImplementation(() => reply(429));
    const res = await request(makeApp()).post("/api/school-waitlist").send(VALID);
    expect(res.status).toBe(503);
    expect(res.body.code).toBe("too_many");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("a 4xx from the school is a verdict: no retry, logged, never reported as success", async () => {
    fetchMock.mockImplementation(() => reply(400, { error: {} }));
    const res = await request(makeApp()).post("/api/school-waitlist").send(VALID);
    expect(res.status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(mocks.error).toHaveBeenCalledTimes(1);
    expect(mocks.ga4).not.toHaveBeenCalled();
  });

  it("without ESCOLA_API_URL it does not call anything and says so", async () => {
    delete process.env.ESCOLA_API_URL;
    const res = await request(makeApp()).post("/api/school-waitlist").send(VALID);
    expect(res.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mocks.error.mock.calls[0][1]).toMatchObject({ reason: "not_configured" });
  });

  it("per-visitor limit: the sixth attempt in an hour is a 429", async () => {
    fetchMock.mockImplementation(() => reply(201, { ok: true }));
    const app = makeApp();
    for (let i = 0; i < 5; i++) {
      expect((await request(app).post("/api/school-waitlist").send(VALID)).status).toBe(201);
    }
    const res = await request(app).post("/api/school-waitlist").send(VALID);
    expect(res.status).toBe(429);
    expect(res.body.code).toBe("too_many");
  });

  it("global cap protects the school's shared quota but only counts what is forwarded (junk and bots do not lock real leads out)", async () => {
    fetchMock.mockImplementation(() => reply(201, { ok: true }));
    const app = makeApp({ visitorMax: 100, globalMax: 2 });
    for (let i = 0; i < 4; i++) {
      expect(
        (
          await request(app)
            .post("/api/school-waitlist")
            .send({ ...VALID, consent: false })
        ).status
      ).toBe(400);
      expect(
        (
          await request(app)
            .post("/api/school-waitlist")
            .send({ ...VALID, website: "x" })
        ).status
      ).toBe(200);
    }
    expect((await request(app).post("/api/school-waitlist").send(VALID)).status).toBe(201);
    expect((await request(app).post("/api/school-waitlist").send(VALID)).status).toBe(201);
    const blocked = await request(app).post("/api/school-waitlist").send(VALID);
    expect(blocked.status).toBe(429);
    expect(blocked.body.code).toBe("too_many");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

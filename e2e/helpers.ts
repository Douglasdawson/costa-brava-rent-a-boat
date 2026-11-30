import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import {
  expect,
  type APIRequestContext,
  type Playwright,
} from "@playwright/test";

// Dedicated port: :4000 is routinely taken by other local projects, and the config's
// `reuseExistingServer` would silently point the whole suite at a foreign app.
export const E2E_PORT = Number(process.env.E2E_PORT || 5190);
export const BASE_URL = `http://localhost:${E2E_PORT}`;

// This repo is PUBLIC: the PIN never lives in code. Environment first, then the gitignored
// .env (the Playwright runner does not load it by itself). global.setup.ts fails if it is empty.
function loadAdminPin(): string {
  if (process.env.ADMIN_PIN) return process.env.ADMIN_PIN;
  try {
    const env = parseEnv(readFileSync(".env", "utf8")) as Record<string, string | undefined>;
    return env.ADMIN_PIN ?? "";
  } catch {
    return "";
  }
}
export const ADMIN_PIN = loadAdminPin();
export const AUTH_FILE = "e2e/.auth/admin.json";

// CSRF: POST endpoints require an Origin matching the host (see server middleware).
const ORIGIN = { Origin: BASE_URL };

/** Unique marker for a run so admin assertions can find exactly our record. */
export function mark(label: string) {
  const id = `${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;
  return {
    id,
    firstName: `E2E-${label}-${id}`,
    phoneNumber: id.slice(-9), // 9 digits, unique per call
    email: `e2e-${label}-${id}@example.com`.toLowerCase(),
  };
}

/** Public API context (no auth) with the Origin header for CSRF. `headers` adds extras (e.g. X-Forwarded-For). */
export async function publicApi(
  pw: Playwright,
  headers: Record<string, string> = {},
): Promise<APIRequestContext> {
  return pw.request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: { ...ORIGIN, ...headers },
  });
}

/** Admin API context reusing the cookie saved by global.setup.ts. */
export async function adminApi(pw: Playwright): Promise<APIRequestContext> {
  return pw.request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: ORIGIN,
    storageState: AUTH_FILE,
  });
}

/** Find a captured inquiry by the unique phone number (newest first). */
export async function findInquiryByPhone(ctx: APIRequestContext, phone: string) {
  const res = await ctx.get("/api/admin/booking-inquiries?limit=100");
  expect(res.ok(), `inquiries list ${res.status()}`).toBeTruthy();
  const { data } = await res.json();
  return (data as Array<{ phoneNumber: string }>).find(
    (d) => d.phoneNumber === phone,
  );
}

/** Find a captured booking by the unique phone number (status filter optional). */
export async function findBookingByPhone(
  ctx: APIRequestContext,
  phone: string,
  status = "requested",
) {
  const res = await ctx.get(`/api/admin/bookings?limit=100&status=${status}`);
  expect(res.ok(), `bookings list ${res.status()}`).toBeTruthy();
  const { data } = await res.json();
  return (data as Array<{ customerPhone: string }>).find((d) =>
    (d.customerPhone || "").endsWith(phone),
  );
}

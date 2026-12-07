import assert from "node:assert/strict";
import { describe, it } from "node:test";

const BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3105";
const SAMPLE_UUID = "11111111-1111-4111-8111-111111111111";

async function fetchRaw(path: string, init?: RequestInit) {
  return fetch(`${BASE_URL}${path}`, {
    redirect: "manual",
    ...init,
  });
}

describe("Public pages & SEO routes", () => {
  it("GET / renders landing page with JSON-LD structured data", async () => {
    const res = await fetchRaw("/");
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes("PeerConnect"), "Missing PeerConnect brand copy");
    assert.ok(
      html.includes("application/ld+json"),
      "Missing Schema.org JSON-LD script"
    );
    assert.ok(html.includes("FAQPage"), "Missing FAQPage structured data");
  });

  it("GET /login renders login page", async () => {
    const res = await fetchRaw("/login");
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.toLowerCase().includes("log in"), "Missing login heading");
  });

  it("GET /signup renders signup page", async () => {
    const res = await fetchRaw("/signup");
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.toLowerCase().includes("create"), "Missing signup heading");
  });

  it("GET /robots.txt disallows private and API routes", async () => {
    const res = await fetchRaw("/robots.txt");
    assert.equal(res.status, 200);
    const text = await res.text();
    for (const disallowed of [
      "/dashboard",
      "/onboarding",
      "/profile",
      "/swaps",
      "/messages",
      "/students",
      "/api/",
      "/auth/",
    ]) {
      assert.ok(
        text.includes(disallowed),
        `robots.txt missing disallow rule for ${disallowed}`
      );
    }
  });

  it("GET /sitemap.xml returns valid XML urlset", async () => {
    const res = await fetchRaw("/sitemap.xml");
    assert.equal(res.status, 200);
    const xml = await res.text();
    assert.ok(xml.includes("<urlset"), "Missing <urlset> root tag");
    assert.ok(xml.includes("/login"), "Missing /login in sitemap");
    assert.ok(xml.includes("/signup"), "Missing /signup in sitemap");
  });
});

describe("Protected route auth guards (unauthenticated)", () => {
  const protectedPaths = [
    "/dashboard",
    "/onboarding",
    "/profile",
    "/swaps",
    "/messages",
    `/students/${SAMPLE_UUID}`,
    `/swaps/${SAMPLE_UUID}`,
  ];

  for (const routePath of protectedPaths) {
    it(`GET ${routePath} redirects to /login`, async () => {
      const res = await fetchRaw(routePath);
      assert.ok(
        res.status === 307 || res.status === 302 || res.status === 303,
        `Expected redirect status for ${routePath}, got ${res.status}`
      );
      const location = res.headers.get("location") ?? "";
      assert.ok(
        location.includes("/login"),
        `Expected redirect to /login for ${routePath}, got "${location}"`
      );
    });
  }

  it("GET /auth/callback without code redirects cleanly to /login", async () => {
    const res = await fetchRaw("/auth/callback");
    assert.ok(
      res.status === 307 || res.status === 302 || res.status === 303,
      `Expected redirect status, got ${res.status}`
    );
    const location = res.headers.get("location") ?? "";
    assert.ok(
      location.includes("/login"),
      `Expected redirect to /login, got "${location}"`
    );
  });
});

describe("API security boundaries & health check", () => {
  it("GET /api/peers rejects unauthenticated requests with 401", async () => {
    const res = await fetchRaw("/api/peers?type=teach");
    assert.equal(res.status, 401);
    const body = (await res.json()) as { error?: string };
    assert.ok(typeof body.error === "string" && body.error.length > 0);
  });

  it("GET /api/swaps/[id]/messages rejects unauthenticated requests with 401", async () => {
    const res = await fetchRaw(`/api/swaps/${SAMPLE_UUID}/messages`);
    assert.equal(res.status, 401);
    const body = (await res.json()) as { error?: string };
    assert.ok(typeof body.error === "string" && body.error.length > 0);
  });

  it("POST /api/swaps/[id]/messages is disallowed (405 Method Not Allowed)", async () => {
    const res = await fetchRaw(`/api/swaps/${SAMPLE_UUID}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "Unauthorized message probe" }),
    });
    assert.equal(res.status, 405);
  });

  it("GET /non-existent-route-probe returns 404", async () => {
    const res = await fetchRaw("/non-existent-route-probe");
    assert.equal(res.status, 404);
  });

  it("GET /api/health/supabase confirms live Supabase connectivity", async () => {
    const res = await fetchRaw("/api/health/supabase");
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      status?: string;
      service?: string;
      checkedAt?: string;
    };
    assert.equal(body.status, "ok");
    assert.equal(body.service, "supabase");
    assert.ok(
      typeof body.checkedAt === "string" && !Number.isNaN(Date.parse(body.checkedAt)),
      "Expected valid ISO checkedAt timestamp"
    );
  });
});

import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "../src/index.js";

const PAGES_ORIGIN = "https://github30.github.io";

function base64Url(bytes) {
  return Buffer.from(bytes).toString("base64url");
}

test("re-run requires the browser capability and dispatches installed repositories", async () => {
  const browserKeys = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"]
  );
  const publicKey = base64Url(await crypto.subtle.exportKey("spki", browserKeys.publicKey));
  const appKeys = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: Uint8Array.of(1, 0, 1),
      hash: "SHA-256"
    },
    true,
    ["sign", "verify"]
  );
  const privateKey = Buffer.from(await crypto.subtle.exportKey("pkcs8", appKeys.privateKey)).toString("base64");
  const capability = "a".repeat(43);
  const hash = base64Url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(capability)));
  const values = new Map([
    ["config", JSON.stringify({ client_id: "123", private_key_pkcs8: privateKey })],
    ["inst:456", JSON.stringify({ publicKey, repos: [789], rerunTokenHash: hash })]
  ]);
  const env = {
    KV: {
      async get(key, type) {
        const value = values.get(key);
        if (value === undefined) return null;
        return type === "json" ? JSON.parse(value) : value;
      },
      async put(key, value) {
        values.set(key, value);
      }
    }
  };
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(input);
    calls.push(`${init.method || "GET"} ${url.pathname}`);
    if (url.pathname === "/app/installations/456/access_tokens") {
      return Response.json({ token: "installation-token" });
    }
    if (url.pathname === "/installation/repositories") {
      return Response.json({
        repositories: [{ id: 789, full_name: "owner/repo", default_branch: "main" }]
      });
    }
    if (url.pathname === "/repos/owner/repo/contents/.github/workflows/secret-viewer.yml" && !init.method) {
      return new Response(null, { status: 404 });
    }
    if (url.pathname === "/repos/owner/repo/contents/.github/workflows/secret-viewer.yml" && init.method === "PUT") {
      return Response.json({}, { status: 201 });
    }
    if (url.pathname === "/repos/owner/repo/actions/workflows/secret-viewer.yml/dispatches") {
      return new Response(null, { status: 204 });
    }
    throw new Error(`Unexpected GitHub request: ${init.method || "GET"} ${url}`);
  };

  try {
    const context = { waitUntil(promise) { this.pending = promise; } };
    const preflight = await worker.fetch(new Request("https://worker.example/rerun", {
      method: "OPTIONS",
      headers: {
        origin: PAGES_ORIGIN,
        "access-control-request-method": "POST",
        "access-control-request-headers": "authorization,content-type"
      }
    }), env, context);
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get("access-control-allow-origin"), PAGES_ORIGIN);
    assert.match(preflight.headers.get("access-control-allow-headers"), /authorization/u);

    const request = (token, origin = PAGES_ORIGIN) => new Request("https://worker.example/rerun", {
      method: "POST",
      headers: {
        origin,
        authorization: `Bearer ${token}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({ key: publicKey, installation_id: 456 })
    });

    const unauthorized = await worker.fetch(request("b".repeat(43)), env, context);
    assert.equal(unauthorized.status, 401);
    assert.equal(calls.length, 0);

    const forbiddenOrigin = await worker.fetch(request(capability, "https://example.com"), env, context);
    assert.equal(forbiddenOrigin.status, 403);
    assert.equal(calls.length, 0);

    const response = await worker.fetch(request(capability), env, context);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { scheduled: 1, failed: 0 });
    await context.pending;
    assert.ok(calls.some((call) => call.startsWith("POST /repos/owner/repo/actions/workflows/")));
    assert.equal(JSON.parse(values.get("inst:456")).rerunTokenHash, hash);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

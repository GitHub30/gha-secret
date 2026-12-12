// Cloudflare Worker for the Actions Secret Viewer GitHub App.
//
// Routes
//   GET  /app/new?token=SETUP_TOKEN[&org=ORG]  Create the GitHub App from a manifest (one time).
//   GET  /app/callback                         Manifest conversion; stores the App credentials in KV.
//   GET  /install?key=PUBLIC_KEY               Remember the browser key, then send the user to install the App.
//   GET  /auth/callback                        Post-install OAuth callback: verify the user, add the workflow.
//   POST /rerun                                Re-add and dispatch workflows using a browser capability.
//   POST /webhook                              GitHub App webhooks (repositories added/removed, uninstall).
//   POST /upload                               Ciphertext from a workflow, authenticated by its GitHub OIDC token.
//   GET  /messages?key=PUBLIC_KEY              Ciphertext waiting for the browser that holds the key.
//   GET  /status                               Whether the App is configured.
//
// The Worker never sees plaintext secrets: workflows encrypt to the browser's public key before uploading.

import { createWorkflow, APP_URL, APP_WORKFLOW_PATH } from "../../workflow-template.js";

const PAGES_ORIGIN = new URL(APP_URL).origin;
const GITHUB_API = "https://api.github.com";
const OIDC_ISSUER = "https://token.actions.githubusercontent.com";
const MESSAGE_TTL_SECONDS = 24 * 60 * 60;
const MAX_ENVELOPE_LENGTH = 100_000;
const PUBLIC_KEY_PATTERN = /^[A-Za-z0-9_-]{120,128}$/;
const INSTALL_COOKIE = "gsv_install";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (request.method === "OPTIONS") return cors(new Response(null, { status: 204 }));
      const route = `${request.method} ${url.pathname}`;
      switch (route) {
        case "GET /":
        case "GET /status": {
          const config = await getConfig(env);
          return cors(json({ configured: Boolean(config), app: config?.slug || null }));
        }
        case "GET /app/new": return createAppPage(url, env);
        case "GET /app/callback": return appCallback(url, env);
        case "GET /install": return install(url, env);
        case "GET /auth/callback": return authCallback(request, url, env, ctx);
        case "POST /rerun": return rerun(request, env, ctx);
        case "POST /webhook": return webhook(request, env, ctx);
        case "POST /upload": return await upload(request, url, env, ctx);
        case "GET /messages": return cors(await messages(url, env));
        case "GET /pending": return cors(await pending(url, env));
        case "GET /admin/cleanup": return adminCleanup(url, env, ctx);
        default: return cors(json({ error: "Not found" }, 404));
      }
    } catch (error) {
      console.error(error.stack || error);
      return cors(json({ error: "Internal error" }, 500));
    }
  }
};

/* ---------- helpers ---------- */

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}

function cors(response) {
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", PAGES_ORIGIN);
  headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
  headers.set("access-control-allow-headers", "authorization, content-type");
  headers.set("vary", "origin");
  return new Response(response.body, { status: response.status, headers });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]);
}

function htmlPage(title, body, status = 200, headers = {}) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>${escapeHtml(title)}</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem;color:#1f2937}a,button{color:#4f46e5}button{font:inherit;padding:.6rem 1rem;border-radius:.5rem;border:1px solid #4f46e5;background:#4f46e5;color:#fff;cursor:pointer}</style></head><body><h1>${escapeHtml(title)}</h1>${body}</body></html>`, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action https://github.com; base-uri 'none'; frame-ancestors 'none'",
      ...headers
    }
  });
}

function redirect(location, headers = {}) {
  return new Response(null, { status: 302, headers: { location, "cache-control": "no-store", ...headers } });
}

function pagesRedirect(params, headers = {}, fragment = {}) {
  const target = new URL(APP_URL);
  for (const [k, v] of Object.entries(params)) target.searchParams.set(k, String(v));
  if (Object.keys(fragment).length) target.hash = new URLSearchParams(fragment).toString();
  return redirect(target.toString(), headers);
}

function base64UrlEncode(bytes) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function base64UrlDecode(value) {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

function randomToken(bytes = 24) {
  return base64UrlEncode(crypto.getRandomValues(new Uint8Array(bytes)));
}

async function hashToken(token) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  return base64UrlEncode(digest);
}

function timingSafeEqual(a, b) {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  if (ea.length !== eb.length) return false;
  let diff = 0;
  for (let i = 0; i < ea.length; i++) diff |= ea[i] ^ eb[i];
  return diff === 0;
}

async function fingerprint(publicKey) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(publicKey)));
  return base64UrlEncode(digest).slice(0, 32);
}

async function isValidPublicKey(publicKey) {
  if (typeof publicKey !== "string" || !PUBLIC_KEY_PATTERN.test(publicKey)) return false;
  try {
    await crypto.subtle.importKey("spki", base64UrlDecode(publicKey), { name: "ECDH", namedCurve: "P-256" }, true, []);
    return true;
  } catch {
    return false;
  }
}

function getCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return null;
}

async function getConfig(env) {
  return env.KV.get("config", "json");
}

/* ---------- GitHub App creation (manifest flow) ---------- */

async function createAppPage(url, env) {
  if (!env.SETUP_TOKEN || !timingSafeEqual(url.searchParams.get("token") || "", env.SETUP_TOKEN)) {
    return htmlPage("Not allowed", "<p>Invalid setup token.</p>", 403);
  }
  if (await getConfig(env)) return htmlPage("Already configured", "<p>The GitHub App is already configured for this Worker.</p>", 409);
  const origin = url.origin;
  const manifest = {
    name: `Actions Secret Viewer ${randomToken(3)}`,
    url: APP_URL,
    description: "Adds a workflow that encrypts Actions secrets to your browser key and delivers them to the Secret Viewer.",
    hook_attributes: { url: `${origin}/webhook`, active: true },
    redirect_url: `${origin}/app/callback`,
    callback_urls: [`${origin}/auth/callback`],
    request_oauth_on_install: true,
    setup_on_update: true,
    public: true,
    default_permissions: { contents: "write", workflows: "write", actions: "write", metadata: "read" },
    default_events: [] // installation and installation_repositories are always delivered
  };
  const org = url.searchParams.get("org");
  const target = org && /^[A-Za-z0-9-]{1,39}$/.test(org)
    ? `https://github.com/organizations/${org}/settings/apps/new`
    : "https://github.com/settings/apps/new";
  const state = randomToken();
  await env.KV.put(`manifest-state:${state}`, "1", { expirationTtl: 3600 });
  return htmlPage("Create the GitHub App", `
    <p>This creates the GitHub App used by the Secret Viewer under ${org ? `the <strong>${escapeHtml(org)}</strong> organization` : "your GitHub account"}. GitHub will ask you to confirm.</p>
    <form method="post" action="${escapeHtml(target)}?state=${escapeHtml(state)}">
      <input type="hidden" name="manifest" value="${escapeHtml(JSON.stringify(manifest))}">
      <button type="submit">Create GitHub App</button>
    </form>`);
}

async function appCallback(url, env) {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state") || "";
  if (!code || !/^[A-Za-z0-9_-]{1,100}$/.test(state) || !(await env.KV.get(`manifest-state:${state}`))) {
    return htmlPage("Not allowed", "<p>Missing or expired state.</p>", 403);
  }
  await env.KV.delete(`manifest-state:${state}`);
  if (await getConfig(env)) return htmlPage("Already configured", "<p>The GitHub App is already configured.</p>", 409);
  const response = await fetch(`${GITHUB_API}/app-manifests/${encodeURIComponent(code)}/conversions`, {
    method: "POST",
    headers: githubHeaders()
  });
  if (!response.ok) return htmlPage("GitHub error", `<p>Manifest conversion failed (${response.status}).</p>`, 502);
  const app = await response.json();
  const config = {
    id: app.id,
    slug: app.slug,
    client_id: app.client_id,
    client_secret: app.client_secret,
    webhook_secret: app.webhook_secret,
    private_key_pkcs8: pkcs1PemToPkcs8Base64(app.pem)
  };
  await env.KV.put("config", JSON.stringify(config));
  const installUrl = `${APP_URL}`;
  return htmlPage("GitHub App created", `
    <p>The App <strong>${escapeHtml(app.slug)}</strong> was created and this Worker is configured.</p>
    <p>Open <a href="${escapeHtml(installUrl)}">${escapeHtml(installUrl)}</a> and press <em>Install GitHub App</em>.</p>`);
}

// GitHub returns an RSA key in PKCS#1; WebCrypto imports PKCS#8.
function pkcs1PemToPkcs8Base64(pem) {
  const body = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  if (pem.includes("BEGIN PRIVATE KEY")) return body;
  const pkcs1 = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  const der = (tag, content) => {
    const len = content.length;
    let header;
    if (len < 0x80) header = [tag, len];
    else {
      const bytes = [];
      for (let n = len; n > 0; n >>= 8) bytes.unshift(n & 0xff);
      header = [tag, 0x80 | bytes.length, ...bytes];
    }
    const out = new Uint8Array(header.length + len);
    out.set(header);
    out.set(content, header.length);
    return out;
  };
  const concat = (...parts) => {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let offset = 0;
    for (const p of parts) { out.set(p, offset); offset += p.length; }
    return out;
  };
  const version = Uint8Array.of(0x02, 0x01, 0x00);
  const algorithm = Uint8Array.of(0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00);
  const pkcs8 = der(0x30, concat(version, algorithm, der(0x04, pkcs1)));
  let binary = "";
  for (const b of pkcs8) binary += String.fromCharCode(b);
  return btoa(binary);
}

/* ---------- GitHub API ---------- */

function githubHeaders(token, scheme = "Bearer") {
  const headers = {
    accept: "application/vnd.github+json",
    "user-agent": "actions-secret-viewer",
    "x-github-api-version": "2022-11-28"
  };
  if (token) headers.authorization = `${scheme} ${token}`;
  return headers;
}

async function appJwt(config) {
  const key = await crypto.subtle.importKey(
    "pkcs8",
    Uint8Array.from(atob(config.private_key_pkcs8), (c) => c.charCodeAt(0)),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const now = Math.floor(Date.now() / 1000);
  const encode = (obj) => base64UrlEncode(new TextEncoder().encode(JSON.stringify(obj)));
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({ iat: now - 60, exp: now + 540, iss: String(config.client_id || config.id) })}`;
  const signature = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned)));
  return `${unsigned}.${base64UrlEncode(signature)}`;
}

async function installationToken(config, installationId) {
  const response = await fetch(`${GITHUB_API}/app/installations/${installationId}/access_tokens`, {
    method: "POST",
    headers: githubHeaders(await appJwt(config))
  });
  if (!response.ok) throw new Error(`Installation token failed: ${response.status} ${await response.text()}`);
  return (await response.json()).token;
}

async function listInstallationRepositories(token) {
  const repos = [];
  for (let page = 1; page <= 10; page++) {
    const response = await fetch(`${GITHUB_API}/installation/repositories?per_page=100&page=${page}`, { headers: githubHeaders(token) });
    if (!response.ok) throw new Error(`List repositories failed: ${response.status}`);
    const data = await response.json();
    repos.push(...data.repositories);
    if (data.repositories.length < 100) break;
  }
  return repos;
}

function utf8ToBase64(text) {
  let binary = "";
  for (const b of new TextEncoder().encode(text)) binary += String.fromCharCode(b);
  return btoa(binary);
}

async function putWorkflow(token, repo, publicKey) {
  const path = APP_WORKFLOW_PATH;
  const endpoint = `${GITHUB_API}/repos/${repo.full_name}/contents/${path}`;
  const content = createWorkflow({ publicKey, upload: true });
  const encoded = utf8ToBase64(content);
  const existing = await fetch(endpoint, { headers: githubHeaders(token) });
  let sha;
  if (existing.ok) {
    const file = await existing.json();
    if (file.content && file.content.replace(/\s+/g, "") === encoded) return "unchanged";
    sha = file.sha;
  } else if (existing.status !== 404) {
    throw new Error(`Read ${path} failed: ${existing.status}`);
  }
  const response = await fetch(endpoint, {
    method: "PUT",
    headers: { ...githubHeaders(token), "content-type": "application/json" },
    body: JSON.stringify({
      message: sha ? "Update Secret Viewer workflow" : "Add Secret Viewer workflow",
      content: encoded,
      ...(sha ? { sha } : {})
    })
  });
  if (!response.ok) throw new Error(`Write ${path} failed: ${response.status} ${await response.text()}`);
  return sha ? "updated" : "created";
}

async function getDefaultBranch(token, fullName) {
  const response = await fetch(`${GITHUB_API}/repos/${fullName}`, { headers: githubHeaders(token) });
  if (!response.ok) throw new Error(`Read repo failed: ${response.status}`);
  return (await response.json()).default_branch || "main";
}

// Dispatching via the API runs the workflow as the authenticated App, which is
// not subject to the "workflow may be malicious" approval gate a bot push hits.
async function dispatchWorkflow(token, fullName, ref) {
  const filename = APP_WORKFLOW_PATH.split("/").pop();
  const endpoint = `${GITHUB_API}/repos/${fullName}/actions/workflows/${filename}/dispatches`;
  for (let attempt = 0; attempt < 5; attempt++) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { ...githubHeaders(token), "content-type": "application/json" },
      body: JSON.stringify({ ref })
    });
    if (response.status === 204) return true;
    // GitHub needs a moment to register a just-committed workflow file.
    if (response.status === 404 || response.status === 422) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      continue;
    }
    throw new Error(`Dispatch failed: ${response.status} ${await response.text()}`);
  }
  return false;
}

// Commit the workflow (fast); dispatching happens afterwards in the background
// so the install redirect does not wait on run creation.
async function registerRepositories(env, config, installationId, publicKey, repos) {
  const token = await installationToken(config, installationId);
  const committed = [];
  const results = [];
  const channel = await fingerprint(publicKey);
  for (const repo of repos) {
    try {
      const outcome = await putWorkflow(token, repo, publicKey);
      await env.KV.put(`repo:${repo.id}`, JSON.stringify({ installation: installationId, full_name: repo.full_name, publicKey }));
      // Index by the browser's key so /pending can list this repo's gated runs.
      await env.KV.put(`chanrepo:${channel}:${repo.id}`, JSON.stringify({ installationId, full_name: repo.full_name }));
      committed.push(repo);
      results.push({ repo: repo.full_name, outcome });
    } catch (error) {
      console.error(repo.full_name, error.message);
      results.push({ repo: repo.full_name, outcome: "failed" });
    }
  }
  return { token, committed, results };
}

// Dispatch creates one run per repo. GitHub holds it at "Action required"
// because the workflow reads every secret; a maintainer approves it once from
// the Actions tab (there is no API to approve that gate).
async function runWorkflows(token, repos) {
  for (const repo of repos) {
    try {
      const ref = repo.default_branch || await getDefaultBranch(token, repo.full_name);
      await dispatchWorkflow(token, repo.full_name, ref);
    } catch (error) {
      console.error("run", repo.full_name, error.message);
    }
  }
}

async function saveInstallation(env, installationId, publicKey, repoIds, rerunTokenHash) {
  const previous = await env.KV.get(`inst:${installationId}`, "json");
  const record = { publicKey, repos: [...new Set(repoIds)] };
  const tokenHash = rerunTokenHash || previous?.rerunTokenHash;
  if (tokenHash) record.rerunTokenHash = tokenHash;
  await env.KV.put(`inst:${installationId}`, JSON.stringify(record));
}

/* ---------- install flow ---------- */

async function install(url, env) {
  const config = await getConfig(env);
  if (!config) return htmlPage("Not ready", "<p>The GitHub App has not been created yet.</p>", 503);
  const publicKey = url.searchParams.get("key");
  if (!(await isValidPublicKey(publicKey))) return htmlPage("Invalid key", "<p>Open the Secret Viewer and try again.</p>", 400);
  const nonce = randomToken();
  await env.KV.put(`install-state:${nonce}`, publicKey, { expirationTtl: 3600 });
  return redirect(`https://github.com/apps/${encodeURIComponent(config.slug)}/installations/new?state=${nonce}`, {
    "set-cookie": `${INSTALL_COOKIE}=${nonce}; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Lax`
  });
}

async function authCallback(request, url, env, ctx) {
  const config = await getConfig(env);
  if (!config) return htmlPage("Not ready", "<p>The GitHub App has not been created yet.</p>", 503);
  const code = url.searchParams.get("code");
  const installationId = Number(url.searchParams.get("installation_id"));
  if (!code || !Number.isSafeInteger(installationId) || installationId <= 0) {
    return pagesRedirect({ install_error: "missing_installation" });
  }

  // The OAuth code proves which user came back; only accept installations that user can access.
  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json", "user-agent": "actions-secret-viewer" },
    body: JSON.stringify({ client_id: config.client_id, client_secret: config.client_secret, code })
  });
  const tokenData = await tokenResponse.json();
  if (!tokenData.access_token) return pagesRedirect({ install_error: "oauth" });
  let allowed = false;
  for (let page = 1; page <= 10 && !allowed; page++) {
    const response = await fetch(`${GITHUB_API}/user/installations?per_page=100&page=${page}`, { headers: githubHeaders(tokenData.access_token) });
    if (!response.ok) break;
    const data = await response.json();
    allowed = data.installations.some((inst) => inst.id === installationId);
    if (data.installations.length < 100) break;
  }
  if (!allowed) return pagesRedirect({ install_error: "forbidden" });

  const nonce = url.searchParams.get("state") || getCookie(request, INSTALL_COOKIE);
  let publicKey = nonce && /^[A-Za-z0-9_-]{1,100}$/.test(nonce) ? await env.KV.get(`install-state:${nonce}`) : null;
  if (nonce && publicKey) await env.KV.delete(`install-state:${nonce}`);
  if (!publicKey) publicKey = (await env.KV.get(`inst:${installationId}`, "json"))?.publicKey || null;
  if (!publicKey) return pagesRedirect({ install_error: "no_key" });

  const token = await installationToken(config, installationId);
  const repos = await listInstallationRepositories(token);
  const { committed, results } = await registerRepositories(env, config, installationId, publicKey, repos);
  const rerunToken = randomToken(32);
  const rerunTokenHash = await hashToken(rerunToken);
  await saveInstallation(env, installationId, publicKey, repos.map((r) => r.id), rerunTokenHash);
  ctx.waitUntil(runWorkflows(token, committed));
  const failed = results.filter((r) => r.outcome === "failed").length;
  return pagesRedirect({ installed: results.length - failed, failed }, {
    "set-cookie": `${INSTALL_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`
  }, { key: publicKey, installation_id: String(installationId), rerun_token: rerunToken });
}

async function rerun(request, env, ctx) {
  if (request.headers.get("origin") !== PAGES_ORIGIN) {
    return cors(json({ error: "Forbidden origin" }, 403));
  }
  const authorization = request.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer ([A-Za-z0-9_-]{43})$/u);
  if (!match) return cors(json({ error: "Unauthorized" }, 401));

  let body;
  try {
    body = await request.json();
  } catch {
    return cors(json({ error: "Invalid JSON" }, 400));
  }
  const publicKey = body?.key;
  const installationId = body?.installation_id;
  if (
    !(await isValidPublicKey(publicKey)) ||
    !Number.isSafeInteger(installationId) || installationId <= 0
  ) {
    return cors(json({ error: "Invalid request" }, 400));
  }

  const stored = await env.KV.get(`inst:${installationId}`, "json");
  const suppliedHash = await hashToken(match[1]);
  if (
    !stored || stored.publicKey !== publicKey || !stored.rerunTokenHash ||
    !timingSafeEqual(stored.rerunTokenHash, suppliedHash)
  ) {
    return cors(json({ error: "Unauthorized" }, 401));
  }

  const config = await getConfig(env);
  if (!config) return cors(json({ error: "Not configured" }, 503));
  try {
    const token = await installationToken(config, installationId);
    const repos = await listInstallationRepositories(token);
    if (repos.length === 0) return cors(json({ error: "No repositories are selected" }, 409));
    const { committed, results } = await registerRepositories(env, config, installationId, publicKey, repos);
    await saveInstallation(env, installationId, publicKey, repos.map((repo) => repo.id), stored.rerunTokenHash);
    ctx.waitUntil(runWorkflows(token, committed));
    const failed = results.filter((result) => result.outcome === "failed").length;
    return cors(json({ scheduled: committed.length, failed }));
  } catch (error) {
    console.error("rerun", installationId, error.message);
    return cors(json({ error: "Could not start workflow rerun" }, 502));
  }
}

/* ---------- webhooks ---------- */

async function verifySignature(secret, body, signature) {
  if (!signature?.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  return timingSafeEqual(hex, signature.slice(7));
}

async function webhook(request, env, ctx) {
  const config = await getConfig(env);
  if (!config) return json({ error: "Not configured" }, 503);
  const body = await request.text();
  if (!(await verifySignature(config.webhook_secret, body, request.headers.get("x-hub-signature-256")))) {
    return json({ error: "Bad signature" }, 401);
  }
  const event = request.headers.get("x-github-event");
  const payload = JSON.parse(body);
  const installationId = payload.installation?.id;
  if (!installationId) return json({ ok: true });
  const stored = await env.KV.get(`inst:${installationId}`, "json");

  if (event === "installation_repositories" && stored) {
    const added = payload.repositories_added || [];
    const removed = payload.repositories_removed || [];
    if (added.length) {
      const { token, committed } = await registerRepositories(env, config, installationId, stored.publicKey, added);
      ctx.waitUntil(runWorkflows(token, committed));
    }
    const removedChannel = await fingerprint(stored.publicKey);
    for (const repo of removed) {
      await env.KV.delete(`repo:${repo.id}`);
      await env.KV.delete(`chanrepo:${removedChannel}:${repo.id}`);
    }
    const removedIds = new Set(removed.map((r) => r.id));
    await saveInstallation(env, installationId, stored.publicKey,
      [...stored.repos.filter((id) => !removedIds.has(id)), ...added.map((r) => r.id)]);
  } else if (event === "installation" && payload.action === "deleted" && stored) {
    const channel = await fingerprint(stored.publicKey);
    for (const id of stored.repos) {
      await env.KV.delete(`repo:${id}`);
      await env.KV.delete(`chanrepo:${channel}:${id}`);
    }
    await env.KV.delete(`inst:${installationId}`);
  }
  return json({ ok: true });
}

/* ---------- workflow upload (GitHub OIDC) ---------- */

async function verifyOidcToken(token, audience) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed token");
  const decode = (part) => JSON.parse(new TextDecoder().decode(base64UrlDecode(part)));
  const header = decode(parts[0]);
  const claims = decode(parts[1]);
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new Error("Unsupported token");
  const jwksResponse = await fetch(`${OIDC_ISSUER}/.well-known/jwks`, { cf: { cacheTtl: 3600, cacheEverything: true } });
  const { keys } = await jwksResponse.json();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) throw new Error("Unknown signing key");
  const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, base64UrlDecode(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  if (!valid) throw new Error("Bad signature");
  const now = Math.floor(Date.now() / 1000);
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (claims.iss !== OIDC_ISSUER || !audiences.includes(audience)) throw new Error("Wrong issuer or audience");
  if (typeof claims.exp !== "number" || claims.exp < now - 60) throw new Error("Expired");
  if (typeof claims.nbf === "number" && claims.nbf > now + 60) throw new Error("Not yet valid");
  return claims;
}

async function upload(request, url, env, ctx) {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Missing OIDC token" }, 401);
  let claims;
  try {
    claims = await verifyOidcToken(auth.slice(7), url.origin);
  } catch (error) {
    return json({ error: `Invalid OIDC token: ${error.message}` }, 401);
  }
  const registration = await env.KV.get(`repo:${claims.repository_id}`, "json");
  if (!registration) return json({ error: "Repository is not registered with the Secret Viewer GitHub App" }, 403);
  const config = await getConfig(env);
  if (!config) return json({ error: "not configured" }, 503);
  const workflowPath = String(claims.workflow_ref || "").split("@")[0];
  if (workflowPath !== `${claims.repository}/${APP_WORKFLOW_PATH}`) return json({ error: "Unexpected workflow" }, 403);

  const text = await request.text();
  if (text.length > MAX_ENVELOPE_LENGTH + 100) return json({ error: "Too large" }, 413);
  let envelope;
  try {
    envelope = JSON.parse(text).envelope;
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  if (typeof envelope !== "string" || envelope.length > MAX_ENVELOPE_LENGTH || !/^[A-Za-z0-9_-]+$/.test(envelope)) {
    return json({ error: "Invalid envelope" }, 400);
  }
  const channel = await fingerprint(registration.publicKey);
  const created = Date.now();
  // Inverted timestamp so KV's lexicographic listing returns newest first.
  const id = `${String(9_999_999_999_999 - created).padStart(13, "0")}-${randomToken(6)}`;
  const metadata = {
    repository: claims.repository,
    run_url: `https://github.com/${claims.repository}/actions/runs/${claims.run_id}`,
    ref: claims.ref,
    sha: String(claims.sha || "").slice(0, 7),
    created
  };
  await env.KV.put(`msg:${channel}:${id}`, envelope, { expirationTtl: MESSAGE_TTL_SECONDS, metadata });
  // The secret is now delivered; remove the workflow and its runs so nothing
  // that reads every secret lingers in the repository. The stored ciphertext
  // (above) keeps showing on the page for its TTL.
  if (ctx) ctx.waitUntil(cleanupRepository(config, claims.repository));
  return json({ ok: true, id }, 201);
}

// One-off cleanup for a specific repository, guarded by the setup token.
async function adminCleanup(url, env, ctx) {
  if (!env.SETUP_TOKEN || !timingSafeEqual(url.searchParams.get("token") || "", env.SETUP_TOKEN)) {
    return json({ error: "forbidden" }, 403);
  }
  const repo = url.searchParams.get("repo") || "";
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return json({ error: "bad repo" }, 400);
  const config = await getConfig(env);
  if (!config) return json({ error: "not configured" }, 503);
  if (ctx) ctx.waitUntil(cleanupRepository(config, repo, 0));
  else await cleanupRepository(config, repo, 0);
  return json({ ok: true });
}

async function cleanupRepository(config, fullName, delayMs = 6000) {
  try {
    // Let the run that just uploaded finish; an in-progress run cannot be deleted.
    if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
    const installationId = await repoInstallationId(config, fullName);
    if (!installationId) return;
    const token = await installationToken(config, installationId);
    const filename = APP_WORKFLOW_PATH.split("/").pop();
    let deleted = 0;
    // Delete the workflow's runs (best effort; an in-progress run may linger).
    for (let page = 1; page <= 5; page++) {
      const response = await fetch(
        `${GITHUB_API}/repos/${fullName}/actions/workflows/${filename}/runs?per_page=100&page=${page}`,
        { headers: githubHeaders(token) }
      );
      if (!response.ok) break;
      const data = await response.json();
      for (const run of data.workflow_runs) {
        await fetch(`${GITHUB_API}/repos/${fullName}/actions/runs/${run.id}`, {
          method: "DELETE",
          headers: githubHeaders(token)
        }).catch(() => {});
      }
      deleted += data.workflow_runs.length;
      if (data.workflow_runs.length < 100) break;
    }
    // Delete the workflow file itself.
    const path = APP_WORKFLOW_PATH;
    const file = await fetch(`${GITHUB_API}/repos/${fullName}/contents/${path}`, { headers: githubHeaders(token) });
    let fileDeleted = false;
    if (file.ok) {
      const { sha } = await file.json();
      const del = await fetch(`${GITHUB_API}/repos/${fullName}/contents/${path}`, {
        method: "DELETE",
        headers: { ...githubHeaders(token), "content-type": "application/json" },
        body: JSON.stringify({ message: "Remove Secret Viewer workflow after delivery", sha })
      });
      fileDeleted = del.ok;
    }
    console.log("cleanup", fullName, "runs seen", deleted, "file", file.status, "fileDeleted", fileDeleted);
  } catch (error) {
    console.error("cleanup", fullName, error.message);
  }
}

async function messages(url, env) {
  const publicKey = url.searchParams.get("key");
  if (typeof publicKey !== "string" || !PUBLIC_KEY_PATTERN.test(publicKey)) return json({ error: "Invalid key" }, 400);
  const channel = await fingerprint(publicKey);
  const listed = await env.KV.list({ prefix: `msg:${channel}:`, limit: 20 });
  const items = await Promise.all(listed.keys.map(async (entry) => {
    const envelope = await env.KV.get(entry.name);
    if (!envelope) return null;
    return { id: entry.name.slice(`msg:${channel}:`.length), envelope, ...entry.metadata };
  }));
  return json({ messages: items.filter(Boolean) });
}

// List the runs for this browser's key that GitHub is holding at
// "action_required", so the page can link straight to each Approve page.
async function pending(url, env) {
  const publicKey = url.searchParams.get("key");
  if (typeof publicKey !== "string" || !PUBLIC_KEY_PATTERN.test(publicKey)) return json({ error: "Invalid key" }, 400);
  const config = await getConfig(env);
  if (!config) return json({ runs: [] });
  const channel = await fingerprint(publicKey);

  let entries = (await env.KV.list({ prefix: `chanrepo:${channel}:`, limit: 100 })).keys;
  // Backfill the index for installs made before it existed, then reuse it.
  if (entries.length === 0) {
    const repos = (await env.KV.list({ prefix: "repo:", limit: 1000 })).keys;
    for (const entry of repos) {
      const value = await env.KV.get(entry.name, "json");
      if (value?.publicKey === publicKey) {
        const id = entry.name.slice("repo:".length);
        await env.KV.put(`chanrepo:${channel}:${id}`, JSON.stringify({ installationId: value.installation, full_name: value.full_name }));
      }
    }
    entries = (await env.KV.list({ prefix: `chanrepo:${channel}:`, limit: 100 })).keys;
  }

  const fullNames = new Set();
  for (const entry of entries) {
    const value = await env.KV.get(entry.name, "json");
    if (value?.full_name) fullNames.add(value.full_name);
  }

  const filename = APP_WORKFLOW_PATH.split("/").pop();
  const tokens = new Map();
  const runs = [];
  for (const fullName of fullNames) {
    try {
      // Resolve the repo's current installation each time; a reinstall changes
      // the id, so a stored one goes stale.
      const installationId = await repoInstallationId(config, fullName);
      if (!installationId) continue;
      if (!tokens.has(installationId)) tokens.set(installationId, await installationToken(config, installationId));
      const response = await fetch(
        `${GITHUB_API}/repos/${fullName}/actions/workflows/${filename}/runs?status=action_required&per_page=10`,
        { headers: githubHeaders(tokens.get(installationId)) }
      );
      if (!response.ok) continue;
      for (const run of (await response.json()).workflow_runs) {
        runs.push({
          repository: fullName,
          run_number: run.run_number,
          html_url: run.html_url,
          created: new Date(run.created_at).getTime()
        });
      }
    } catch {
      // Skip a repository we cannot read right now.
    }
  }
  runs.sort((a, b) => b.created - a.created);
  return json({ runs });
}

async function repoInstallationId(config, fullName) {
  const response = await fetch(`${GITHUB_API}/repos/${fullName}/installation`, {
    headers: githubHeaders(await appJwt(config))
  });
  if (!response.ok) return null;
  return (await response.json()).id;
}

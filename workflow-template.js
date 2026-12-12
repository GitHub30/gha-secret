// Shared by the page (manual workflow) and the Cloudflare Worker (GitHub App installs).
// The generated workflow encrypts inline with Node.js and does not reference any third-party action.

export const APP_URL = "https://github30.github.io/gha-secret/";
export const WORKER_URL = "https://gha-secret.6j.workers.dev";
export const APP_WORKFLOW_PATH = ".github/workflows/secret-viewer.yml";
export const MANUAL_WORKFLOW_PATH = ".github/workflows/secret.yml";

const ENCRYPT_SCRIPT = String.raw`const crypto = require("node:crypto");
const fs = require("node:fs");
(async () => {
  const secret = Buffer.from(process.env.SECRETS_JSON || "", "utf8");
  delete process.env.SECRETS_JSON;
  if (secret.length === 0 || secret.length > 65536) throw new Error("Secret must contain 1 to 65536 UTF-8 bytes.");
  const encodedKey = process.env.PUBLIC_KEY || "";
  if (!/^[A-Za-z0-9_-]{120,128}$/.test(encodedKey)) throw new Error("PUBLIC_KEY must be an unpadded base64url SPKI key.");
  const publicKey = crypto.createPublicKey({ key: Buffer.from(encodedKey, "base64url"), format: "der", type: "spki" });
  if (publicKey.asymmetricKeyDetails?.namedCurve !== "prime256v1") throw new Error("PUBLIC_KEY must be a P-256 key.");
  const ephemeral = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const shared = crypto.diffieHellman({ privateKey: ephemeral.privateKey, publicKey });
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const aesKey = Buffer.from(crypto.hkdfSync("sha256", shared, salt, Buffer.from("actions-secret-viewer/v1"), 32));
  shared.fill(0);
  const cipher = crypto.createCipheriv("aes-256-gcm", aesKey, iv);
  const ciphertext = Buffer.concat([cipher.update(secret), cipher.final(), cipher.getAuthTag()]);
  secret.fill(0);
  aesKey.fill(0);
  const b64 = (value) => Buffer.from(value).toString("base64url");
  const envelope = b64(JSON.stringify({
    v: 1,
    e: b64(ephemeral.publicKey.export({ format: "der", type: "spki" })),
    s: b64(salt),
    i: b64(iv),
    c: b64(ciphertext)
  }));
  const viewerUrl = new URL(process.env.APP_URL);
  viewerUrl.search = "";
  viewerUrl.hash = "";
  viewerUrl.searchParams.set("encrypted", envelope);
  fs.appendFileSync(process.env.GITHUB_OUTPUT, "url=" + viewerUrl + "\n");
  const summary = ["[Open encrypted secret](<" + viewerUrl + ">)"];
  if (process.env.UPLOAD_URL) {
    const tokenUrl = new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
    tokenUrl.searchParams.set("audience", new URL(process.env.UPLOAD_URL).origin);
    const tokenResponse = await fetch(tokenUrl, { headers: { authorization: "bearer " + process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } });
    if (!tokenResponse.ok) throw new Error("OIDC token request failed: " + tokenResponse.status);
    const { value: idToken } = await tokenResponse.json();
    const upload = await fetch(process.env.UPLOAD_URL, {
      method: "POST",
      headers: { authorization: "Bearer " + idToken, "content-type": "application/json" },
      body: JSON.stringify({ envelope })
    });
    if (!upload.ok) throw new Error("Upload failed: " + upload.status + " " + await upload.text());
    summary.push("", "Sent through Cloudflare. Open " + process.env.APP_URL + " in the browser that installed the app to see the decrypted values.");
  }
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary.join("\n") + "\n");
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});`;

function indent(text, spaces) {
  const pad = " ".repeat(spaces);
  return text.split("\n").map((line) => (line ? pad + line : line)).join("\n");
}

/**
 * @param {{ publicKey: string, upload?: boolean }} options
 *   upload: true for the GitHub App variant. It sends the ciphertext to the
 *     Cloudflare Worker with an OIDC token and encrypts inline (no `uses:` of
 *     this repository's action). The manual variant (upload: false) uses the
 *     published `GitHub30/gha-secret` action and surfaces the link itself.
 */
export function createWorkflow({ publicKey, upload = false }) {
  if (!upload) return createManualWorkflow(publicKey);
  const lines = [
    "name: Secret Viewer",
    "on:",
    // The GitHub App dispatches this run through the API, which avoids the
    // "workflow may be malicious" approval gate that a bot push would trigger.
    "  workflow_dispatch:",
    "",
    "permissions:",
    "  id-token: write",
    "",
    "jobs:",
    "  encrypt:",
    "    runs-on: ubuntu-slim",
    "    steps:",
    "      - id: secret_link",
    "        name: Encrypt secrets",
    "        env:",
    "          SECRETS_JSON: ${{ toJSON(secrets) }}",
    "          PUBLIC_KEY: " + publicKey,
    "          APP_URL: " + APP_URL,
    "          UPLOAD_URL: " + WORKER_URL + "/upload",
    "        run: |",
    "          node <<'NODE'",
    indent(ENCRYPT_SCRIPT, 10),
    "          NODE",
    ""
  ];
  return lines.join("\n");
}

function createManualWorkflow(publicKey) {
  return [
    "name: Secret Viewer",
    "on:",
    "  push:",
    "  workflow_dispatch:",
    "",
    "jobs:",
    "  encrypt:",
    "    runs-on: ubuntu-slim",
    "    environment:",
    "      name: secret-viewer",
    "      url: ${{ steps.secret_link.outputs.url }}",
    "    steps:",
    "      - id: secret_link",
    "        uses: GitHub30/gha-secret@v1",
    "        with:",
    "          secret: ${{ toJSON(secrets) }}",
    "          public_key: " + publicKey,
    ""
  ].join("\n");
}

if (typeof window !== "undefined") {
  window.SecretViewerWorkflow = { createWorkflow, WORKER_URL, MANUAL_WORKFLOW_PATH, APP_WORKFLOW_PATH };
}

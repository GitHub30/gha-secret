[Open the Actions Secret Viewer](https://github30.github.io/gha-secret/)

# Actions Secret Viewer

A static, client-side app that generates a key pair, shows a GitHub Actions workflow with its public key, and opens encrypted secret links in the browser that owns the matching private key.

## What this does (and does not do)

- It cannot read or recover secrets already saved in GitHub. GitHub does not return existing secret plaintext through its API.
- The generated workflow encrypts a configured GitHub Actions secret. The envelope uses ephemeral P-256 ECDH, HKDF-SHA-256, and AES-256-GCM; it is **not** GitHub's API `encrypted_value` format and cannot be submitted to the GitHub secrets API.
- The current and previous private keys are stored in IndexedDB, and links are tried against the newest key first. The current private key can be downloaded as a PKCS#8 PEM file. Keys replaced before key history was added cannot be recovered. There is no passphrase; anyone with a private key can decrypt links for its public key.
- The link contains ciphertext, but its URL may still appear in browser history and GitHub Pages access logs. Share it as sensitive data.
- This repository's GitHub Pages project site shares the `github30.github.io` origin with other Pages projects. Same-origin scripts may access and use the saved key and re-run capability. A dedicated custom domain is preferable for isolation from other same-origin Pages content.

The app does not load external scripts, fonts, analytics, or other third-party assets. Its only network request is to the Cloudflare Worker, which relays ciphertext; decrypted values never leave the page.

## GitHub App (recommended)

The page's **Install GitHub App** button sends the browser's public key to a Cloudflare Worker (`worker/`, deployed at `https://gha-secret.6j.workers.dev`) and then to the App's installation page. After setup, the button becomes **Configure repositories**:

1. GitHub redirects back with an OAuth code. The Worker checks that the returning user can access that installation, then commits `.github/workflows/secret-viewer.yml` to every selected repository (and to repositories added later, via the `installation_repositories` webhook) and dispatches it once.
2. The workflow encrypts `${{ toJSON(secrets) }}` to the browser's public key **inline with Node.js** (no `uses:` of this repository's action), requests a GitHub OIDC token, and POSTs only the ciphertext to the Worker's `/upload`.
3. The Worker verifies the OIDC token (issuer, audience, signature, repository registered by the App, workflow path) and stores the ciphertext in Workers KV for 24 hours.
4. The page polls `/messages` and decrypts the results in the browser. The Worker never sees plaintext.

After setup, **Run again** recreates and dispatches the workflow to repositories currently selected for that App installation without navigating to GitHub. **Configure repositories** opens GitHub to change the installation's repository access. The first setup in each browser provisions a random re-run capability in the redirect fragment; the page stores it in IndexedDB and the Worker stores only its hash in KV. Clearing browser storage or generating a new key requires configuring the App again. The capability is not included in the private-key backup.

**One-time approval.** Because the workflow reads `${{ toJSON(secrets) }}`, GitHub marks every run "Action required" (its *may be malicious* protection) and holds it until a maintainer opens the repository's **Actions** tab and presses **Approve and run**. There is no API to approve this gate — the approve endpoint only applies to fork pull requests — so this one click cannot be automated. (A workflow that references *named* secrets instead of `toJSON(secrets)` is not gated and runs automatically, but then it no longer captures every secret.) After the run is approved, the ciphertext reaches the page automatically. The page lists any gated runs under **Runs awaiting approval** (via the Worker's `/pending` endpoint, which lists `action_required` runs for the browser's key) with a button that opens each run's Approve page in a new tab.

**Cleanup after delivery.** Once the ciphertext reaches the Worker, it deletes the workflow's runs and `.github/workflows/secret-viewer.yml` from the repository (via `actions: write` and `contents: write`), so no workflow that reads every secret is left behind. The already-delivered ciphertext keeps showing on the page for its 24-hour TTL. Each re-run recreates and dispatches the one-shot workflow. `GET /admin/cleanup?token=<SETUP_TOKEN>&repo=<owner/name>` runs the same cleanup on demand.

The workflow passes every secret available to the job, including `GITHUB_TOKEN`; edit the file if you want fewer values. If you generate a new browser key, configure the App again so the workflow is rewritten with the new key, then approve the new run.

### Deploy the Worker and create the App

```bash
cd worker && npm install
npx wrangler kv namespace create gha-secret   # put the id in wrangler.toml
npx wrangler deploy
npx wrangler secret put SETUP_TOKEN           # any long random string
```

Then open `https://gha-secret.6j.workers.dev/app/new?token=<SETUP_TOKEN>` (add `&org=<org>` to create it under an organization) and confirm on GitHub. The App is created from a manifest with `contents: write`, `workflows: write` and `metadata: read`, OAuth on install, and a webhook. Its credentials are stored in KV; the setup route refuses to run again once an App is configured.

## Manual workflow

The page also shows a manual `.github/workflows/secret.yml` (collapsed by default). It uses the published `GitHub30/gha-secret@v1` action: the action encrypts the secret, and the job's Environment URL and run summary link open the page with `?encrypted=…`. (Only the GitHub App workflow avoids the action and encrypts inline.)

## Publish with GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys the static site on pushes to `main` and on manual runs. In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The project URL is `https://github30.github.io/gha-secret/`.

The `action.yml` composite action powers the manual workflow (`GitHub30/gha-secret@v1`); the GitHub App workflow does not use it.

## Security review notes

- The private key and GitHub App re-run capability are stored in browser IndexedDB without a passphrase. Same-origin content and users with access to the browser profile can use the capability and export the saved key. A dedicated origin reduces cross-project exposure.
- Protect downloaded private-key files and never commit or attach them to public artifacts.
- Public-key integrity matters: encrypting to an attacker-controlled key gives that key's owner the ability to decrypt the link. Keep the public key in a trusted workflow variable and protect workflow changes.
- The Worker stores ciphertext with the repository name, run URL and short commit SHA as metadata. Anyone who knows a public key can list that metadata and ciphertext, but cannot decrypt it.
- The App's private key, client secret and webhook secret are stored in Workers KV; protect the Cloudflare account accordingly.
- The app uses `encrypted` as a URL query parameter and leaves the URL unchanged after loading. The URL contains ciphertext and may remain in browser history or hosting logs; the app sets a no-referrer policy.

# Actions Secret Viewer

A static, client-side app that generates a key pair, shows a GitHub Actions workflow with its public key, and opens encrypted secret links in the browser that owns the matching private key.

## What this does (and does not do)

- It cannot read or recover secrets already saved in GitHub. GitHub does not return existing secret plaintext through its API.
- The generated workflow encrypts a configured GitHub Actions secret. The envelope uses ephemeral P-256 ECDH, HKDF-SHA-256, and AES-256-GCM; it is **not** GitHub's API `encrypted_value` format and cannot be submitted to the GitHub secrets API.
- The current and previous private keys are stored in IndexedDB, and links are tried against the newest key first. The current private key can be downloaded as a PKCS#8 PEM file. Keys replaced before key history was added cannot be recovered. There is no passphrase; anyone with a private key can decrypt links for its public key.
- The link contains ciphertext, but its URL may still appear in browser history and GitHub Pages access logs. Share it as sensitive data.
- This repository's GitHub Pages project site shares the `github30.github.io` origin with other Pages projects. Same-origin scripts may access and use the saved key. A dedicated custom domain is preferable for isolation from other same-origin Pages content.

The app does not load external scripts, fonts, analytics, or other third-party assets. The secret and decrypted value remain in the page and are not sent to a service.

## Publish with GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys the static site on pushes to `main` and on manual runs. In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The project URL is `https://github30.github.io/gha-secret/`.

## Create an encrypted link from a workflow

Open the deployed app in the browser that will later open the link, then copy or download its public key. Store that key as a trusted repository or organization Actions variable named `SECRET_VIEWER_PUBLIC_KEY`. Keep the downloaded private key securely; do not commit it. Do not source the public key from a pull request, dispatch input, or other untrusted workflow data.

The generated workflow uses `GitHub30/gha-secret@main` and `${{ toJSON(secrets) }}` to encrypt all secrets available to the job as one JSON value, so you do not have to name an individual secret. This can include `GITHUB_TOKEN` and environment or organization secrets; only use it in a trusted workflow, and remember the decrypted result contains the complete object. The action accepts up to 64 KiB, outputs an encrypted URL plus copy-paste Bash and PowerShell decryption scripts, appends a link and the scripts to the run summary, and exposes the URL as the job's Environment URL so GitHub displays it on the job card. The scripts require Node.js and the matching downloaded private key; they decrypt locally and print the secret to the terminal. These links are visible to users who can view the workflow run or deployment; decryption still requires the matching private key. Before using the generated workflow with real secrets, replace `@main` with a reviewed immutable commit SHA. The action metadata is not yet present at the repository's published `main` ref, so a valid SHA pin cannot be selected until this implementation is published.

```yaml
- id: secret-link
  uses: GitHub30/gha-secret@main
  with:
    secret: ${{ toJSON(secrets) }}
    public_key: ${{ vars.SECRET_VIEWER_PUBLIC_KEY }}
```

Use the action only from a trusted workflow/ref. Treat the resulting `steps.secret-link.outputs.url` and summary link as sensitive ciphertext: do not print it to public logs, attach it to public artifacts, or expose it to untrusted jobs. Anyone with the matching private key can decrypt it. Pin the action to a reviewed commit SHA when using it from another repository.

## Security review notes

- The private key is intentionally unencrypted in browser storage because this version does not use a passphrase. Same-origin content and users with access to the browser profile can use or export it. A dedicated origin reduces cross-project exposure.
- Protect downloaded private-key files and never commit or attach them to public artifacts.
- Public-key integrity matters: encrypting to an attacker-controlled key gives that key's owner the ability to decrypt the link. Keep the public key in a trusted workflow variable and protect workflow changes.
- The app uses `encrypted` as a URL query parameter and leaves the URL unchanged after loading. The URL contains ciphertext and may remain in browser history or hosting logs; the app sets a no-referrer policy.

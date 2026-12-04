# OM PICTURES — Command OS v2

A static-first business command dashboard with local persistence and an optional Cloudflare Worker endpoint for private GitHub Gist sync.

## Run locally
Serve this folder over HTTP (service workers and WebAuthn require a secure context; localhost is treated as secure). Do not open `index.html` directly as a `file://` URL.

## Deploy to Cloudflare
1. Install Wrangler.
2. Configure a private GitHub Gist containing `omos-state-v2.json` and copy its Gist ID.
3. Set Worker secrets:
   - `GITHUB_TOKEN` — fine-grained token with access to the target Gist.
   - `SYNC_API_KEY` — optional temporary bearer key for the sample proxy.
4. Deploy with `wrangler deploy`.
5. Enter the deployed Worker URL and Gist ID in Settings.

**Production warning:** The sample `SYNC_API_KEY` is a shared secret and is not a substitute for per-user authentication. Do not distribute it in a public frontend. Replace it with server-issued, short-lived authenticated sessions before production use. The included Worker currently implements push; add authenticated pull and conflict resolution before enabling multi-device two-way sync.

## GitHub Pages
Publish the project root as a static site. Static hosting supports local application features only. It cannot run the Cloudflare Worker, keep GitHub tokens secret, validate WebAuthn credentials server-side, or provide bank-feed verification.

## Payment verification
UPI QR/deep links only initiate payment. UTR entry is not proof. The app requires administrator confirmation that the payment was checked against the actual account before marking a payment paid. Automatic bank-feed matching requires a trusted provider and server-side validation.

## Current implementation scope
The frontend includes local first-run password setup, local persistent session, dashboard, finance ledger, UPI request/QR/link, manual payment verification, receipts, invoice/quotation/rate-card PDF generation, CSV/XLSX lead import, project dossiers, reminders, clients, and JSON backup/restore. Master-device remote approval, production WebAuthn verification, live bank feed, secure server sessions, and two-way conflict-safe Gist sync require backend completion.

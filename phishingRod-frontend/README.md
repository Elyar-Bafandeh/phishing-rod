# Phishing Rod — Frontend

React + Vite single-page app for the Phishing Rod URL phishing-detection API.
It implements the [design system](../docs/frontend_docs/design-system.html)
(instrument-panel look: warm paper surfaces, verdict-only color, the confidence
gauge as the signature element) and talks to the Laravel backend described in
`docs/backend_docs/`.

## What it does

- **New scan** (`/`) — paste a URL, watch the four-stage stepper track the real
  backend status (`queued → … → completed`), then get a verdict gauge.
- **History** (`/history`) — the last 20 scans (`GET /api/scans`) as a table;
  in-progress rows refresh automatically. Click a row for its full report.
- **Scan report** (`/scans/:uuid`) — the fused verdict plus a **per-model
  breakdown** (URL model + enhanced-HTML content model) from
  `GET /api/scans/:uuid`, including the URL-only fallback note.

## Requirements

- Node 18+ (developed on Node 20)
- The Laravel API running on `http://127.0.0.1:8000` (see
  `../phishingRod-backend/README.md`). For real verdicts the queue worker and
  the Python ML service must also be running.

## Setup

```bash
npm install
cp .env.example .env      # optional — defaults work for a local backend
npm run dev               # http://localhost:5173
```

In dev, Vite proxies `/api` → the Laravel server (`VITE_API_PROXY_TARGET`), so
the browser makes no cross-origin request and no backend CORS config is needed.

```bash
npm run build             # production bundle → dist/
npm run preview           # serve the built bundle locally
```

## API contract

All responses are wrapped in a Laravel resource envelope (`{ data: … }`):

| Method | Route | Used by |
|--------|-------|---------|
| `POST` | `/api/scans` | New scan submit |
| `GET`  | `/api/scans/{uuid}` | Polling + report (includes `predictions`, `url_only_fallback`) |
| `GET`  | `/api/scans` | History table (lightweight rows) |

Confidence is a **percentage** (`0–100`); verdicts are `safe` / `suspicious` /
`phishing`. A URL that fails backend validation (SSRF / bad scheme) returns
`422`; the message is surfaced inline on the scan input.

## Structure

```
src/
  api/client.js        fetch wrapper (envelope unwrap, ApiError, 422 handling)
  hooks/useScanFlow.js submit + poll state machine (idle→scanning→result/failed)
  lib/verdict.js       verdict copy, colors, pending-status mapping
  lib/format.js        url normalize, domain, relative time
  components/          Gauge, Stepper, VerdictBadge, ConfidenceBar, ModelBreakdown,
                       ScanForm, AppShell, Toasts, StateBlock, Logo
  pages/               ScanPage, HistoryPage, ScanDetailPage
  styles/              tokens.css (design-system tokens) + app.css
```

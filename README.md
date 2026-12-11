# Quick Gold

A responsive Quick Gold website for the Nagercoil store, built with React, Vite, Tailwind CSS, Framer Motion, GSAP, AOS, Three.js and an Express/SQLite API.

## Requirements

- Node.js 20 or newer
- npm
- A Nebula Metals API key

## Run locally

```powershell
npm install
Copy-Item .env.example .env
```

Set `NEBULA_API_KEY` in `.env`, then run:

```powershell
npm run dev
```

Vite runs on `http://localhost:5173` and proxies `/api` requests to Express on port `3001`. Existing installs with `GOLD_API_KEY` continue to work as a fallback; new setups should use `NEBULA_API_KEY`. The key stays on the server and is never sent to the browser.

## Nagercoil gold rate

The server calls Nebula Metals' `GET https://workspace.nebulaapi.com/gold_price?level=retail&city=Nagercoil` endpoint. Nebula resolves Nagercoil to its canonical `Kanniyakumari` rate area; the dashboard shows both names so the location mapping is clear.

The displayed per-gram prices use Nebula's `basePricePerGram` values, which exclude GST. Nebula's GST amount and GST-inclusive price are also retained in the database. Its market-verification timestamp, confidence and stale indicator are used for freshness messaging. This is an indicative city retail quote, not Quick Gold's guaranteed buying or selling offer.

Successful responses are stored in `server/data/quick-gold.sqlite`. The server refreshes at startup and every `GOLD_RATE_REFRESH_MINUTES` (minimum 10; default 10). Nebula refreshes live prices every 10 minutes and charges one credit per successful city lookup, so choose an interval appropriate for the account's credits. If a fetch fails, the last saved Nebula rate is returned with a stale warning; if none is saved, the site reports that no verified rate is available rather than inventing one.

Optional `BUSINESS_RATE_ADJUSTMENT_22K` and `BUSINESS_RATE_ADJUSTMENT_24K` values add an INR-per-gram adjustment to the GST-exclusive base rate. Nonzero adjustments are identified as Quick Gold adjusted indicative rates.

## Store configuration and enquiries

- `PAYMENT_METHODS` is an optional JSON array, e.g. `["UPI payments","Bank transfer"]`. Without it, payment options are presented as items to confirm in store.
- Contact-form submissions are validated and saved to the SQLite `enquiries` table. This starter does not send email or include an enquiry-management dashboard.
- `PORT` configures the API port (default `3001`).

## Production

```powershell
npm run build
$env:NEBULA_API_KEY="your-server-side-key"
npm start
```

The Express server serves the Vite `dist` build and `/api` routes from one origin. Persist `server/data/quick-gold.sqlite` across deployments. Configure provider keys in the host's secret/settings panel and use HTTPS. Never commit `.env` or expose API credentials in client-side code.

## Brand and media

The hero uses the supplied necklace video in `public/assets/Gold_necklace_rotating_in_studio_348b73f8_1080p.mp4`. The second supplied clip is loaded when its story section approaches the viewport. The dove-inspired brand mark is inline SVG, with a lightweight Three.js coin accent.

# Threekit Thumbnail Helper

A minimal static web app that embeds the Threekit player, lets you create a
thumbnail via Threekit's async snapshot API, and download the result as a PNG
file (instead of just seeing a base64 string).

## Setup

1. Copy `.env.example` to `.env` and fill in your Threekit values:
   - `AUTH_TOKEN` — a public auth token for your org (Threekit Studio → Settings → API)
   - `ORG_ID` — your Threekit organization id
   - `ASSET_ID` — the id of the asset/scene you want to render

   Optionally you can also set `STAGE_ID` (a specific stage to load) and
   `ENVIRONMENT` (your Threekit host, defaults to `https://preview.threekit.com`).

2. Generate `config.js` from `.env`:

   ```bash
   npm run build:config
   ```

   `config.js` is gitignored and regenerated from `.env` — don't edit it
   directly, your changes will be overwritten.

3. Serve the folder over HTTP (the player script needs to run from a server,
   not `file://`). For example:

   ```bash
   npm start        # regenerates config.js and serves on :3000 via `serve`
   ```

4. Open the served URL in your browser.

## Usage

- **Create Thumbnail** — calls `player.snapshotAsync(...)`, which returns a
  base64 data URL of the rendered image, and shows it in the preview.
- **Download** — converts that base64 data URL into a `Blob` and triggers a
  real file download (`thumbnail-<timestamp>.png`), so you get an actual image
  file rather than a base64 string.

## Files

- `index.html` — page markup, loads the Threekit player script
- `.env` / `.env.example` — your Threekit credentials/asset config (not committed)
- `scripts/generate-config.js` — reads `.env` and writes `config.js`
- `config.js` — generated at build time, loaded by `index.html` (not committed)
- `app.js` — player init, snapshot, and download logic
- `style.css` — basic styling

# AGENTS.md

## Overview

Single-package Node.js Stremio addon. No build step, no transpilation, no monorepo. **ESM throughout** (`import`/`export`, set via `"type": "module"` in package.json).

## Run

```sh
npm start          # starts Express on port 7000 (override with PORT env)
```

No test suite, no linter, no typecheck, no formatter configured.

## Architecture

- `index.js` — Express entry, mounts `serverless.js` middleware
- `serverless.js` — `@stremio-addon/compat` router + landing page at `/`
- `addon.js` — Stremio addon manifest and handler definitions (catalog, meta, subtitles)
- `lib/kitsu_api.js` — Kitsu API client, search with jaro-winkler fuzzy matching + season parsing
- `lib/metadataEnrich.js` — Enriches Kitsu/Cinemeta metadata, maps episodes between Kitsu and IMDB using `static/data/imdb_mapping.json`
- `lib/id_convert.js` — Converts mal/anilist/anidb IDs to kitsu IDs via `relations.yuna.moe`
- `lib/cache.js` — Filesystem cache via `cache-manager-fs` (stores to `diskcache/`), in-memory fallback when `NO_CACHE=true`
- `lib/fanart.js` — fanart.tv API client, guarded: missing `FANART_APIKEY` = graceful degradation (no images, no crash)
- `lib/metadata.js` — Transforms raw Kitsu data into Stremio meta format, fetches fanart images
- `static/data/imdb_mapping.json` — Manual Kitsu-to-IMDB ID mapping with episode offsets
- `mapping/` — One-off scripts (e.g., MAL seasonal import), not part of addon runtime. `mal_seasonal_import.cjs` is explicit CommonJS.

## Environment Variables

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Server port | `7000` |
| `CACHE_MAX_AGE` | Stremio cache hint (seconds) | `43200` (12h) |
| `NO_CACHE` | Disable all caching | `false` |
| `META_TTL` | Cache TTL for meta lookups (seconds) | `86400` (24h) |
| `CATALOG_TTL` | Cache TTL for catalog lookups (seconds) | `86400` (24h) |
| `ADDON_URL` | Public addon URL used in deep-links | `https://anime-kitsu.strem.fun` |
| `FANART_APIKEY` | fanart.tv API key for poster/logo/background images | (none) |

## Gotchas

- `parse-torrent-title` is a **git dependency** pinned to a specific commit — do not upgrade without testing season/title parsing logic in `lib/kitsu_api.js`
- IMDB mapping in `static/data/imdb_mapping.json` is manually maintained and affects both metadata enrichment and episode numbering — any change here directly impacts what users see
- Deploy is Docker-only (CI builds image to ghcr.io, SSHs to server, pulls + restarts container). No Kubernetes/Helm.
- No automated tests exist — verify changes manually by starting the server and hitting catalog/meta endpoints
- `fanart.tv-api` requires `FANART_APIKEY` env var; if unset, fanart features degrade gracefully (returns empty images)
- All files are ESM (`import`/`export`). The `mapping/` directory uses `.cjs` for one-off CommonJS scripts.
- Cache stores to `diskcache/` dir (gitignored). In Docker, mounted via named volume. Do not commit cache files.
- `cache-manager-fs` uses `cache-manager` v3 API (`cacheManager.caching({ store })`). Do not upgrade `cache-manager` to v4+ without migrating the store init pattern.

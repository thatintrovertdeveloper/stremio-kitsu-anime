# Stremio Kitsu Anime

Unofficial Kitsu anime catalog for Stremio platform.

## Usage

This addon provides several anime catalogs (All, Top Rated, Most Popular, Trending) and metadata for them. 

Series id follows convention `kitsu:{kitsu_id}` (ex.: `kitsu:1`) and episode id follows convention `kitsu:{kitsu_id}:{episode_number}` (ex.: `kitsu:1:1`).

Metadata for a specific anime can be retrieved via url `/meta/series/kitsu:{kitsu_id}` .

## Configuration

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Server port | `7000` |
| `CACHE_MAX_AGE` | Stremio cache hint (seconds) | `43200` (12h) |
| `NO_CACHE` | Disable all caching | `false` |
| `META_TTL` | Cache TTL for meta lookups (seconds) | `86400` (24h) |
| `CATALOG_TTL` | Cache TTL for catalog lookups (seconds) | `86400` (24h) |
| `ADDON_URL` | Public addon URL used in deep-links | `https://anime-kitsu.strem.fun` |
| `FANART_APIKEY` | fanart.tv API key for poster/logo/background images | (none) |
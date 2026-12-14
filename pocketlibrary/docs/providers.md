# Provider research

## PortMaster
- Official release feed: https://github.com/PortsMaster/PortMaster-New/releases/latest/download/ports.json
- Verified via upstream wiki build source: https://github.com/PortsMaster/PortMaster-Wiki-New/blob/main/main.py
- Feed structure: top-level ports dictionary, keys ending in .zip, nested attr, optional source. See https://portmaster.games/packaging.
- The source repository declares MIT: https://github.com/PortsMaster/PortMaster-New/blob/main/LICENSE. Individual packages and media can have different licenses; this catalog only extracts factual identifiers, titles, dates, genre tags and runtime/requirement flags. It does not mirror upstream prose, cover art, packages or game data.
- No authentication required for public release downloads. No specific provider rate limit documented here. Use one feed download every six hours, bounded timeout, limited retries and last-known-good cache. No API keys in browser code.
- Device/firmware profiles: https://github.com/PortsMaster/PortMaster-Info/blob/main/devices.json. This records ecosystem support, not per-game test evidence.
- Live ingestion succeeded in GitHub Actions run 49296761095: 1,545 records.

## OldBits Hub
- Official catalog: https://oldbits.net/catalog
- Public catalog exists. Machine-readable feed, rate limits and redistribution rights are unverified; do not scrape or replicate downloads. Manual integration now contains 15 individually checked project listings (2026-12-14); available, early access, in development and announced are reported statuses only. No downloads, descriptions or media are copied. Individual project references are stored in data/oldbits-curated.json.

## Other sources
Libretro, ScummVM, Homebrew Hub, itch.io, independent projects and game metadata services require separate verification of license, data access and compatibility semantics. Not integrated. No placeholder records.

## Artwork
Not imported until the applicable rights and redistribution terms are established. The UI uses typographic fallback tiles, not generated game screenshots.

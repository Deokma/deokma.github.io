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

## Wikidata (CC0)
https://www.wikidata.org/wiki/Wikidata:Licensing; https://query.wikidata.org/sparql. Structured platform statements and English titles only, six console platforms, distinct game/platform IDs. One bounded query per scheduled build; no credentials. The snapshot is optional and a failed request cannot remove a previous valid snapshot. Direct instance-of video game only; not exhaustive. Core suggestions reference official Libretro documentation, not a firmware availability claim.

## ScummVM
https://www.scummvm.org/games/ — eleven manually curated freeware games, linked to the official distribution page, no binaries mirrored. The compatibility list https://www.scummvm.org/compatibility/ refers to ScummVM itself, not individual handhelds. Bulk import not implemented.

## ROMsFun
Not integrated: automated access and data reuse could not be verified. The application does not link to unauthorized ROM downloads. Open structured metadata is used instead.

Expanded Wikidata platform mapping: PlayStation Q10677, PSP Q170325, Nintendo 64 Q184839 and Dreamcast Q184198, checked against their Wikidata entity pages. Core suggestions link to official Libretro docs and are not per-device test results.

## Independent GitHub projects
Manually reviewed project READMEs: https://github.com/TechProGabe/OpenCrossing-Anbernic, https://github.com/kirklandsig/halo-ce-anbernic-rg35xx, https://github.com/YOZH3G/SRHD_FPC_Anbernic. These require legitimately acquired original game data. No game files or binaries are mirrored. Project status and device claims are kept separate. Performance observations in compatibility.json link to the original report, including the OpenCrossing v0.4.0 release notes and Halo README's scene-specific results. The actual test dates are not known.

## Reviewed images
OpenTTD screenshot: https://commons.wikimedia.org/wiki/File:Openttd_ulysse.png (Ulyssedu45, CC BY-SA 3.0). SuperTux screenshot: https://commons.wikimedia.org/wiki/File:SuperTux_0.4.0.png (SuperTux Development Team / WikiPrisma, GPL-2.0-or-later). The build fetches the originals, not commercial game covers. Images are credited on detail pages and displayed as screenshots, not cover art.

## Expanded catalogue coverage (2026-12-14)
OldBits Hub (https://oldbits.net/catalog): 181 named entries as listed, two unnamed announcements excluded; manual factual indexing, no artwork, game files or descriptions copied. Existing IDs preserved; new records link to the catalogue unless an individual page was identified. Coming soon maps to announced, not a release date. ScummVM (https://www.scummvm.org/games/): 27 named games; excludes addons and the WAGE collection. Devices (https://github.com/PortsMaster/PortMaster-Info/blob/main/devices.json): additional 30 profiles; upstream-listed firmware does not imply every game runs. Wikidata: six added platforms with entity IDs Q170323, Q200912, Q751719, Q206261, Q1977455, Q1057377. Upstream counters: https://github.com/PortsMaster/PortMaster-Info/blob/main/port_stats.json; counts are package downloads, not players. Reviewed screenshots: Wikimedia Commons File:Neverball_Gameplay_Screenshot_1.png (Maxi123ID), File:Minetest_-_Screenshot2.png (AirSThib), both CC BY-SA 4.0. Compatibility: additional historical reports from https://community.muos.dev/t/portmaster-games-are-lagging-on-my-rg40xx-h/834 and https://www.reddit.com/r/ANBERNIC/comments/1gkcmwk/; exact PortMaster package IDs checked against the upstream counters. No current firmware or FPS claims inferred.

## External image references
The public PortMaster-Info ports.json declares exact cover and screenshot filenames; its website shared.js provides the raw image URL convention. Libretro thumbnail repositories are indexed by platform, actual file path and conservative title matching. External previews are linked, not downloaded or mirrored; no blanket redistribution license is asserted. Local Wikimedia files are individually attributed. Unknown and broken artwork falls back to the game title. API artwork records distinguish remote references from local files.

# PocketLibrary

A static game-port discovery catalog inside deokma.github.io. The initial scope is PortMaster, device/firmware selection, indexed search, favorites, individual static pages and transparent compatibility uncertainty.

## Run locally

Requires Node 22 and Python 3.11+.

```sh
cd pocketlibrary
npm install
python scripts/sync.py
python scripts/sync_wikidata.py
python -m unittest discover -s tests
npm run check
npm run build
npm run dev
```

Use `python scripts/sync.py --offline` for a no-network sanity check. Without a prior snapshot, the build uses a single real curated seed (2048), not a simulated catalog. For a full catalog run the live sync first. Open the URL printed by Astro under /pocketlibrary/.

Set BASE_PATH=/ and SITE_URL to deploy at a standalone domain root. The default is /pocketlibrary/ on deokma.github.io.

## GitHub Pages

This app is separate from the existing personal homepage. The workflow builds the catalog and overlays its dist directory into a staged copy of the existing tracked website. Existing source files are not rewritten. The Pages deployment job is disabled until the repository owner enables Actions as the Pages source and sets repository variable POCKETLIBRARY_DEPLOY to true. Run the workflow manually first; scheduled synchronization is every six hours. Do not enable it until the build artifact and existing homepage are reviewed. The first failed sync fails the workflow; after a valid snapshot exists a failed sync retains that snapshot and marks the source stale.

## Data limitations

PortMaster package records are not universal game identities. Do not merge titles across distinct releases. Compatibility remains untested, including on RG40XX H + muOS, until evidence is reviewed. Ready-to-run is the provider's flag, not a claim of free licensing or hardware compatibility. Only factual metadata is indexed. No images, proprietary files, descriptions or installation prose are copied. Source project pages contain original instructions.

Favorites and device preferences currently use browser-local storage; they are not synchronized. No account is required.

See docs/providers.md and docs/progress.md.

Wikidata integration imports English game labels and original platform associations under CC0; it does not claim emulator or device compatibility. The optional sync can fail without affecting PortMaster. ScummVM freeware entries are manually curated from its official downloads page.

Personal library: open any game to save wishlist/installed/playing/completed state and notes in IndexedDB. The My library page includes existing LocalStorage favorites and supports JSON export and non-destructive merge import. Same Wikidata game IDs expose other platform listings; title matches across providers are suggestions only.

Run `python scripts/sync_artwork.py` before building to fetch the reviewed screenshot assets. When unavailable, the app uses fallback tiles. Image credits are on detail pages. Compatibility reports live in `data/compatibility.json` and are manually reviewed; results are specific to device and firmware and conflicts are surfaced.

### Static API and offline preview
Open `/pocketlibrary/api/` for versioned JSON endpoints. The production build registers a scoped service worker, caches recently visited pages and same-origin static assets, and shows a fallback for uncached pages while offline. This does not download the entire catalog for offline use. Use `npm run build` then `npm run preview` to test; development mode does not register it. Browser tests: `npx playwright install chromium` then `npm run test:e2e`.

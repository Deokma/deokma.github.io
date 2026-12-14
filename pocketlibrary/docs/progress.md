# Development status

Initial implementation on feature/pocketlibrary:
- Static Astro application, React search/filter controls, MiniSearch, responsive design, per-port/device/source pages.
- PortMaster release feed parser, bounded fetch/retry, validation, stable provider IDs, last-known-good snapshot and offline seed.
- Explicitly untested compatibility, firmware profiles, ready-to-run filtering, local favorites, URL filters, contribution links.
- Python fixture tests and CI/deployment workflow proposed.

Not verified yet: live download, dependency install, Astro build, browser behavior, workflow permissions and Pages deployment. No production changes should be made before validation.

Remaining: locked dependencies, full game/release/implementation model, reviewed compatibility evidence and cross-provider mapping, verified additional providers, richer metadata and lawful artwork, IndexedDB library/import/export, automated browser tests, sitemap, issue forms, Tailwind migration if needed, partitioned prebuilt search index, and performance benchmarks. The first version uses CSS and builds the MiniSearch index in the browser; this is a deliberate MVP scope reduction, not completion of the full specification.

## Second iteration
First CI run passed: 1,545 live PortMaster records, six Python tests and 1,560 static pages; Astro check reported zero errors/warnings. Added 15 manually verified OldBits project listings, original-platform and provider filters, separate provider-reported development status, upcoming page, individual project references and corrected PortMaster detail links. Cross-provider identities remain intentionally separate pending explicit mappings. Updated CI and browser validation still pending. No production deployment.

## Third iteration
Added optional Wikidata platform catalog importer, six platform-to-core mappings with official docs, ScummVM freeware catalog, launch method filters, separate provenance, additional parser tests and CI snapshot caching. This does not establish game-specific compatibility. Live Wikidata import and frontend build need CI verification. ROMsFun not integrated; access and redistribution not verified.

## Fourth iteration
Third iteration CI passed: 1,545 PortMaster, 5,554 Wikidata records; 9 tests; 7,141 static pages. Added four console platforms, IndexedDB personal statuses/notes, backup/merge, library page, and alternate-release links using shared Wikidata entities; title-only suggestions explicitly remain unverified. New CI pending. No artwork or verified handheld test data introduced.

## Fifth iteration
Fourth static build passed: 9,899 Wikidata + 1,545 PortMaster, 11,487 pages. Browser installation failed on ubuntu26.04 because Playwright 1.55 does not support it; pinned ubuntu-24.04. Added a validated compatibility model and selected-device/firmware filtering, one source-backed community report for RG40XX V + KNULLI, and a local image pipeline with two reviewed Wikimedia screenshot assets. Added quick-browse and featured artwork. No report is promoted to developer-verified without explicit version/date evidence. New CI pending.

Added independent projects OpenCrossing, Halo CE and Space Rangers HD, and three source-backed community/developer reports. Unknown test dates remain null, so reports are not classified as fully verified. The RG40XX H is explicitly untested for Halo in its upstream README. Browser and asset download checks still required.

Added compatibility evidence directory, device-specific report lists, reported-playable filter, and Playwright coverage for conflicting reports, exact device/firmware matching and invalid evidence.

## Sixth iteration
Run 49305329349 completed successfully including browser smoke tests and screenshot artifact. Added Dome Keeper as an independent project and two source-backed reports (one historical RG40XX H + muOS failure, not assumed current). Added licensed SuperTuxKart JPEG screenshot. Implemented five static JSON endpoints, API documentation, web manifest, and bounded scoped service-worker cache with offline fallback and browser tests. The cache covers visited pages and requested assets, not all game pages. Latest changes require CI confirmation.

## Seventh iteration
181 named OldBits entries (27 available, 135 announced, 10 in development, 9 early access), 27 ScummVM named downloads, 40 device profiles, 16 Wikidata platforms configured, five independent projects, 23 historical compatibility reports in the source file, two additional licensed screenshot references. Added upstream download count sync and sorting, platform directory and API metadata. Final live counts depend on the next successful sync; test status pending.

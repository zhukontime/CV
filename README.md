## My Curriculum Vitae

### (I ~~was~~ **am** looking for a job)
**live:** [zhukov.page](https://zhukov.page/)

The page is the levels prototype, shipped as-is while a proper rebuild happens at its own pace.
Content lives in `site/content.mjs`; `npm run build` renders it into `dist/` (one static HTML page,
self-hosted Source Serif 4, `dzhukov.pdf` copied alongside). Unresolved `[TBD]`s fail the build.

`dzhukov.pdf` is the site's print view, not a separate document. It exists only so visitors can download
the CV without the browser's print dialog. Don't edit or export it by hand: on every push to `main` that
touches the site, `.github/workflows/pdf.yaml` prints the page with headless Chromium
(`scripts/print-pdf.mjs`, which also fails unless it's exactly 2 A4 pages) and commits the PDF if it
changed. Locally: `npm run build && npm run pdf`. It stays at the repo root for old raw links.

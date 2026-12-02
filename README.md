# romaniamnh.com

Static showcase of a Romanian MNH stamp collection, 1960–1973. Built with Astro and deployed to GitHub Pages.

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Deploy

Every push to `main` builds and deploys through `.github/workflows/deploy.yml`.
Repo Settings → Pages → Source must be **GitHub Actions**; custom domain `romaniamnh.com` (see `public/CNAME`).

## Collection data and images

The site is generated from `src/data/issues.json`, which is committed. Rebuild it locally whenever the inventory changes:

```sh
npm run images   # originals in the parent Stamps folder -> src/assets/issues/ + data/images-manifest.json
npm run data     # Stamp-Collection-Inventory.xlsx + data/*.json -> src/data/issues.json
```

- `data/issues-editorial.json`: one entry per inventory row (key `Year|Issue`): English and Romanian names, theme, images, public notes. The script fails if a row has no entry, an issue has no photo, a note mentions prices, or an image is missing.
- `data/image-crops.json`: hand-set crops that zoom in on a label or item (a fingertip or a little background is fine when no better photo exists), plus `skipScans`, the scans that duplicate a designer crop.
- `data/image-captions.json`: captions for processed scans.
- `src/data/highlights.json`: ordered highlights; `home` marks the six shown on the home page.
- Originals never enter the repo; set `STAMPS_DIR` or `INVENTORY_XLSX` if they live elsewhere.

## Layout

- `src/styles/tokens.css` design tokens; `src/styles/fonts.css` self-hosted fonts (Latin + Latin Extended).
- `src/i18n/en.json` all UI and page copy (add `ro.json` / `de.json` later).
- `src/config/site.ts` email, mailto helper, analytics slot (cookie-free, off by default).
- `src/assets/img/` web-ready crops; Astro outputs AVIF/WebP/JPEG at build.

## Checks before publishing

```sh
npm run check    # TypeScript / Astro diagnostics
npm run build
npm run audit    # every page: title, description, canonical, one h1, OG image, JSON-LD, img alt, no em-dash
```

- 1971 price list: transcription in `src/data/pricelist-1971.csv` (merge per-page batches with `npm run pricelist:merge -- <folder>`); page scans in `src/assets/pricelist/`.
- Sitemaps: `sitemap-index.xml` (pages) and `sitemap-images.xml` (issue and document images), both listed in `robots.txt`.
- Fonts in `src/assets/fonts/` are subset to the characters the site uses (Latin, Latin-1, Romanian) with the optical-size axis kept; re-subset if new scripts or symbols are added.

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

## Layout

- `src/styles/tokens.css` design tokens; `src/styles/fonts.css` self-hosted fonts (Latin + Latin Extended).
- `src/i18n/en.json` all UI and page copy (add `ro.json` / `de.json` later).
- `src/config/site.ts` email, mailto helper, analytics slot (cookie-free, off by default).
- `src/assets/img/` web-ready crops; Astro outputs AVIF/WebP/JPEG at build.

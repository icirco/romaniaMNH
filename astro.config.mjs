// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://romaniamnh.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      lastmod: new Date(),
      // The 404 page must not be listed.
      filter: (page) => !page.includes('/404'),
    }),
  ],
  image: {
    // Responsive widths used by <Picture>/<Image> across the site.
    breakpoints: [400, 800, 1400],
  },
});

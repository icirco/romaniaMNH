// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://romaniamnh.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
  image: {
    // Responsive widths used by <Picture>/<Image> across the site.
    breakpoints: [400, 800, 1400],
  },
});

// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Netlify expose l'URL de production dans la variable URL au moment du build.
const site = process.env.SITE_URL || process.env.URL || 'https://mira-health.netlify.app';

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !/\/(admin|inscription|inscription-confirmee|404)(\/|$)/.test(page),
    }),
  ],
  build: { inlineStylesheets: 'auto' },
});

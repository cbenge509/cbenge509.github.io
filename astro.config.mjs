// @ts-check
import {defineConfig} from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://cbenge509.github.io',
  integrations: [sitemap()],
  // Projects that no longer have a page of their own lead to Work.
  redirects: {
    '/projects/college-outcomes': '/projects/',
    '/projects/crime-statistics': '/projects/',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

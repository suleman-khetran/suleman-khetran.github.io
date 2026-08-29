import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://suleman-khetran.github.io',
  trailingSlash: 'always',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
  build: { format: 'directory' },
  redirects: {
    '/experiance/': '/experience/',
    '/about/': '/experience/',
    '/academics/': '/research/',
  },
});

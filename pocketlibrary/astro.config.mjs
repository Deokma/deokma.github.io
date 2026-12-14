import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
export default defineConfig({
  site: process.env.SITE_URL || 'https://deokma.github.io',
  base: process.env.BASE_PATH || '/pocketlibrary/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [react()],
});

import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://html.vivekbhange.tech',
  trailingSlash: 'always',
  // Keep every script in its own file so the page CSP needs no 'unsafe-inline' scripts.
  vite: { build: { assetsInlineLimit: 0 } },
});

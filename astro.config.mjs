// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://zephire.nz',
  // Emit /posts.html rather than /posts/index.html so URLs keep their
  // existing form (no trailing slash) on any static host.
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  integrations: [sitemap()],
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // Silence deprecation warnings from @material/* stylesheets we don't
          // control; our own scss still reports warnings normally.
          quietDeps: true,
        },
      },
    },
  },
});

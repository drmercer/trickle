// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import preact from '@astrojs/preact';

const isDevMode = process.env.NODE_ENV === 'development';

// https://astro.build/config
export default defineConfig({
  integrations: [
    preact({ compat: true }),
  ],
  adapter: vercel(),
  vite: {
    define: {
      'globalThis.DEBUG': isDevMode,
    },
  },
  server: {
    host: 'trickle.localhost',
  },
});

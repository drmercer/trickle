// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

import vercel from '@astrojs/vercel/serverless';

import basicSsl from '@vitejs/plugin-basic-ssl';

const isDevMode = process.env.NODE_ENV === 'development';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],
  output: 'hybrid',
  adapter: vercel(),
  vite: {
    define: {
      'globalThis.DEBUG': isDevMode,
    },
    // @ts-ignore
    plugins: isDevMode ? [basicSsl()] : [],
  },
});

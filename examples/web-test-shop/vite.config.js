import { defineConfig } from 'vite';
import { resolve } from 'path';

// Uses the Playback web SDK straight from this repo's source, so changes show up immediately.
export default defineConfig({
  resolve: { alias: { 'playback-ux': resolve(__dirname, '../../src/index.ts') } },
  server: { fs: { allow: [resolve(__dirname, '../..')] } },
});

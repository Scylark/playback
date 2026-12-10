import { defineConfig } from 'vite';
import { resolve } from 'path';
import { BRAND } from './src/brand';

// Separate build config for the React wrapper sub-export (playback-ux/react).
// Produces dist/playback-react.esm.js and dist/playback-react.cjs.js.
// No UMD — React consumers always use a bundler.
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/react.tsx'),
      name: `${BRAND.global}React`,
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'react.esm.js' : 'react.cjs.js'),
    },
    emptyOutDir: false, // Don't wipe the main build output
    rollupOptions: {
      // Mark './index.js' external so the main playback-ux code isn't bundled in.
      // The paths map rewrites it to 'playback-ux' in the output so consumers
      // resolve it correctly from the installed package.
      external: ['react', 'react-dom', './index.js'],
      output: {
        exports: 'named',
        paths: { './index.js': BRAND.package },
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          [BRAND.package]: BRAND.global,
        },
      },
    },
  },
});

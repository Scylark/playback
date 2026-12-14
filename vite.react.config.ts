import { defineConfig } from 'vite';
import { resolve } from 'path';
import { BRAND } from './src/brand';

// Separate build config for the React wrapper sub-export (playback-ux/react).
// Produces dist/react.esm.js and dist/react.cjs.
// No UMD — React consumers always use a bundler.
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/react.tsx'),
      name: `${BRAND.global}React`,
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'react.esm.js' : 'react.cjs'),
    },
    emptyOutDir: false, // Don't wipe the main build output
    rollupOptions: {
      // Mark './index.js' external so the main playback-ux code isn't bundled in.
      // The paths map rewrites it to 'playback-ux' in the output so consumers
      // resolve it correctly from the installed package.
      external: ['react', 'react-dom', './index.js'],
      // Keep the rewritten 'playback-ux' as a package import instead of turning it back into a relative path.
      makeAbsoluteExternalsRelative: false,
      output: {
        exports: 'named',
        // Rollup hands paths() the resolved (absolute) id, so match on the file name, not './index.js'.
        paths: (id) => (/[\\/]index(\.js|\.ts)?$/.test(id) ? BRAND.package : id),
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          [BRAND.package]: BRAND.global,
        },
      },
    },
  },
});

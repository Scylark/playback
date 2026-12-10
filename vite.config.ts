import { defineConfig } from 'vite';
import { resolve } from 'path';
import { integrityOf } from './scripts/rrweb-integrity.mjs';
import { BRAND } from './src/brand';

// The built names come from src/brand.ts: window.Playback, window.PlaybackRrweb, playback.min.js and the rest.
const GLOBAL = BRAND.global;
const SLUG = BRAND.slug;

export default defineConfig(({ command, mode }) => {
  if (command === 'serve') {
    // Dev server: serves examples/basic.html with the source loaded directly
    return {
      root: 'examples',
      // appType defaults to 'spa', which serves index.html as the fallback for
      // all unknown routes. This means Vite's full-page reload after a file
      // change won't 404 when the browser is on a pushState URL like /reports.
      server: { open: '/' },
      // The demo page reuses the Expo test shop's .env, so the same Supabase keys send web
      // sessions to the same dashboard. Without that file the demo stays offline-only.
      envDir: resolve(__dirname, 'examples/expo-test-shop'),
      envPrefix: ['VITE_', 'EXPO_PUBLIC_'],
      resolve: {
        alias: {
          // Map the CDN script reference to local source so changes hot-reload
          [BRAND.package]: resolve(__dirname, 'src/index.ts'),
        },
      },
    };
  }

  // Production library build, in three passes, in this order (`npm run build`):
  // - `vite build`: the ES and CommonJS modules from src/index.ts. Importing them starts nothing.
  // - `vite build --mode rrweb`: dist/playback-rrweb.min.js, rrweb's `record` only, as a plain browser
  //   script that sets window.PlaybackRrweb. Playback loads it on its own when a tab is sampled in for page
  //   recordings. It is a .js file because jsDelivr serves rrweb's own .umd.min.cjs as
  //   application/node with nosniff, which browsers refuse to run.
  // - `vite build --mode script-tag`: dist/playback.min.js from src/browser.ts, which starts itself
  //   from its <script> tag's data-* attributes. It carries the sha384 hash of the
  //   playback-rrweb.min.js just built, and loads that file only if it matches.
  if (mode === 'rrweb') {
    return {
      // rrweb's bundle sets up its CSS parser (postcss, about 70 kB) at the top level, so it is
      // kept even though only the Replayer uses it. Marking that set-up as free of side effects
      // (and bare property reads of it) lets the build leave it out. If a later rrweb changes
      // shape, the pattern simply stops matching and the file is bigger, never broken.
      plugins: [
        {
          name: `${SLUG}-rrweb-pure-postcss`,
          transform(code: string, id: string) {
            if (!/[\\/]rrweb[\\/]dist[\\/]rrweb\.js$/.test(id)) return null;
            return code.replace(
              /__toESM(\$1)?\(\(\/\* @__PURE__ \*\/ __commonJSMin/g,
              (_m, n: string | undefined) => `__toESM${n ?? ''}(/* @__PURE__ */ (/* @__PURE__ */ __commonJSMin`,
            );
          },
        },
      ],
      build: {
        emptyOutDir: false,
        lib: {
          entry: resolve(__dirname, 'src/rrweb-record.ts'),
          name: `${GLOBAL}Rrweb`,
          formats: ['iife'],
          fileName: () => `${SLUG}-rrweb.min.js`,
        },
        rollupOptions: {
          treeshake: { propertyReadSideEffects: false },
        },
        minify: 'terser',
        // rrweb uses class fields. Lowering them to ES2020 makes esbuild put helper functions
        // outside the IIFE, as page globals; every browser Playback supports runs ES2022 as it is.
        target: 'es2022',
        reportCompressedSize: true,
      },
    };
  }

  const scriptTag = mode === 'script-tag';
  return {
    // The recorder's hash, read from dist/playback-rrweb.min.js (the build fails if it isn't there).
    ...(scriptTag ? { define: { __PLAYBACK_RRWEB_INTEGRITY__: JSON.stringify(integrityOf()) } } : {}),
    build: {
      emptyOutDir: !scriptTag, // the second pass adds to the first one's output
      lib: {
        entry: resolve(__dirname, scriptTag ? 'src/browser.ts' : 'src/index.ts'),
        name: GLOBAL,
        formats: scriptTag ? ['umd'] : ['es', 'cjs'],
        fileName: (format) => {
          if (format === 'umd') return `${SLUG}.min.js`;
          if (format === 'es') return `${SLUG}.esm.js`;
          return `${SLUG}.cjs.js`;
        },
      },
      rollupOptions: {
        external: ['react', 'react-dom'],
        output: {
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
          },
          // The script tag's window.Playback is browser.ts's default export: the API object itself.
          exports: scriptTag ? 'default' : 'named',
        },
      },
      minify: 'terser',
      target: 'es2020',
      reportCompressedSize: true,
    },
  };
});

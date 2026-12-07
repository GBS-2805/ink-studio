import { build } from 'vite';
await build({
  configFile: '/workspace/ink-studio/vite.config.ts',
  root: '/workspace/ink-studio',
  base: 'https://gbs-2805.github.io/ink-studio/',
  build: { assetsInlineLimit: 100000000, outDir: '/tmp/gistdist', emptyOutDir: true },
});

import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
  return {
    base: '/ink-studio/',
    build: {
      target: 'esnext',
      outDir: 'dist-sf',
      emptyOutDir: true,
      cssCodeSplit: false,
      rollupOptions: {
        input: { main: path.resolve(__dirname, 'index.html') },
        output: { inlineDynamicImports: true },
      },
    },
    plugins: [react()],
    resolve: {
      alias: [
        { find: /^lucide-react$/, replacement: path.resolve(__dirname, 'components/lucideShim.tsx') },
        { find: '@', replacement: path.resolve(__dirname, '.') },
      ],
    },
  };
});

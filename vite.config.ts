import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
  return {
    base: '/ink-studio/',
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    build: {
      target: 'esnext',
    },
    plugins: [react()],
    resolve: {
      alias: [
        /* exact-match only, so the shim's own lucide import reaches the real package */
        { find: /^lucide-react$/, replacement: path.resolve(__dirname, 'components/lucideShim.tsx') },
        { find: '@', replacement: path.resolve(__dirname, '.') },
      ],
    },
  };
});

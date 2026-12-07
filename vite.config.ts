import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
  const t = new Date();
  const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' }).format(t).toUpperCase();
  const hm = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'America/New_York' }).format(t);
  const m = hm.match(/(\d+):(\d+)\s*(AM|PM)/);
  const tag = `${fmt} - ${m[1]}:${m[2]}${m[3][0]}`;
  return {
    base: '/ink-studio/',
    define: { __BUILD_TAG__: JSON.stringify(tag) },
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    build: {
      target: 'esnext',
      rollupOptions: {
        input: { main: path.resolve(__dirname, 'index.html'), harness: path.resolve(__dirname, 'harness.html') },
      },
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

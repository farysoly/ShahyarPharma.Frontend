import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// No CDN, everything bundled (sanctions / offline factory, D-57).
// /api is proxied to the local Kestrel backend in dev; in IIS /api is a separate Application on the same site (D-51).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': { target: 'http://localhost:5080', changeOrigin: false },
    },
  },
  build: {
    sourcemap: true,
    target: 'es2022',
  },
});

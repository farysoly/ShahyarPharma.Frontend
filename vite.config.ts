import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// No CDN, everything bundled (sanctions / offline factory, D-57). Tailwind 4 via its Vite plugin (F1).
// /api is proxied in dev to the backend's launch profile "http" (http://localhost:7791, D-165); in IIS /api is a separate Application on the same site (D-51).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': { target: 'http://localhost:7791', changeOrigin: false },
    },
  },
  build: {
    sourcemap: true,
    target: 'es2022',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'ag-grid', test: /[\\/]node_modules[\\/](ag-grid-community|ag-grid-react)[\\/]/ },
            { name: 'tanstack', test: /[\\/]node_modules[\\/]@tanstack[\\/]/ },
            { name: 'i18n', test: /[\\/]node_modules[\\/](i18next|react-i18next)[\\/]/ },
            { name: 'react', test: /[\\/]node_modules[\\/](react-dom|react|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
});

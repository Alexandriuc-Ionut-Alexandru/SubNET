import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// Lab8: front-end-ul SubNET (React in browser) care foloseste API-ul din Lab7.
// - dezvoltare: `npm run frontend` -> http://localhost:5173/app/ ; cererile /api merg prin proxy la API (port 5000)
// - productie:  `npm run build`    -> dist/frontend, servit de aplicatia MVC la http://proiect-mvc-demo.com/app/
export default defineConfig({
  root: import.meta.dirname,
  base: '/app/',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:5000' },
  },
  build: {
    outDir: path.resolve(import.meta.dirname, '../dist/frontend'),
    emptyOutDir: true,
  },
});

/*
 * Project Design & Development
 * Engineered by Eng. Eyad Ahmed
 * SpeedUp Software Solutions
 * © 2026 All Rights Reserved.
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';

// Emit 404.html as a copy of index.html for GitHub Pages SPA deep-link fallback
const spaFallbackPlugin = () => ({
  name: 'gh-pages-spa-fallback',
  closeBundle() {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    const notFoundHtml = path.join(distDir, '404.html');
    if (fs.existsSync(indexHtml)) {
      fs.copyFileSync(indexHtml, notFoundHtml);
    }
  },
});

// https://vite.dev/config/
export default defineConfig({
  base: process.env.VERCEL ? '/' : '/britich-languages-center/',
  plugins: [
    react(),
    tailwindcss(),
    spaFallbackPlugin(),
  ],
  resolve: {
    alias: {
      'lucide-react': path.resolve(import.meta.dirname, 'node_modules/lucide-react/dist/cjs/lucide-react.js'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});

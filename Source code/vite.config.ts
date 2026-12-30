import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/* Emits one classic script, so dist/index.html also opens by double-clicking it. */
const classicScript = (): Plugin => ({
  name: 'classic-script',
  enforce: 'post',
  transformIndexHtml: (html) =>
    html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"'),
});

export default defineConfig({
  base: './',
  plugins: [react(), classicScript()],
  build: { modulePreload: false, rollupOptions: { output: { format: 'iife' } } },
});

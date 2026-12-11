import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// GitHub Pages serves the site under /Srushti-Nerkar/; locally it runs at /.
// The deploy workflow sets BASE_PATH, so nothing else needs to change.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  build: {
    outDir: 'dist/public',
    emptyOutDir: true,
  },
  server: { port: Number(process.env.PORT ?? 5175) },
});

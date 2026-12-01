import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    port: 5174,
    strictPort: false,
    host: true
  },
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    sourcemap: false
  }
});

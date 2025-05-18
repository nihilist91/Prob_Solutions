import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:10000', // Updated port to 10000
        changeOrigin: true,
        secure: false
      },
      '/auth': { // Added proxy for /auth routes
        target: 'http://localhost:10000', // Updated port to 10000
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    sourcemap: false,
    // Use relative paths for assets
    base: './'
  }
});
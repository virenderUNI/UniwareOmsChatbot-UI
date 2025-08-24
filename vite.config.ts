import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    https: true,
    host: true,
    allowedHosts: ['600e-125-22-74-12.ngrok-free.app'],
    // Disable caching in development
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    },
    // Proxy AWS API Gateway requests to avoid CORS issues
    proxy: {
      '/api': {
        target: 'https://r28fisu1gi.execute-api.ap-south-1.amazonaws.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    }
  },
  preview: {
    https: true,
    host: true
  },
  // Force rebuilds and disable caching
  build: {
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
});

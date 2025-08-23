import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, mode }) => {
  const isDev = command === 'serve'
  
  return {
    plugins: [react()],
    server: {
      host: true,
      port: 3000,
      // Only add proxy in development mode
      ...(isDev && {
        proxy: {
          // Proxy API requests to avoid CORS issues in development
          '/api': {
            target: 'https://r28fisu1gi.execute-api.ap-south-1.amazonaws.com',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
          },
          // Proxy for local backend testing
          '/local-api': {
            target: 'http://localhost:8001',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/local-api/, ''),
          }
        }
      })
    }
  }
})

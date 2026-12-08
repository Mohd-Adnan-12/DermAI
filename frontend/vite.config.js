import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/auth': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/patient': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/admin': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/user': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/clinician': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/researcher': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/ml': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/upload-image': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/assess-image': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/health': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      '/uploads': { target: 'http://127.0.0.1:8000', changeOrigin: true },
    },
  },
})

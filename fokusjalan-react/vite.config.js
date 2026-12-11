import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Saat dev, semua permintaan /api diteruskan ke backend (default http://localhost:3000)
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: process.env.VITE_PROXY_TARGET || 'http://localhost:3000', changeOrigin: true },
    },
  },
})

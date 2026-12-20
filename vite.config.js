import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8080", // port de Drogon (voir config.json)
        changeOrigin: true,
      },
      "/uploads": { target: "http://127.0.0.1:8080", chargeOrigin: true },
    },
  },
})
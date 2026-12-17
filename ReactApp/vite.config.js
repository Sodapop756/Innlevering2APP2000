import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Alle kall til /api/... sendes videre til Express-tjeneren på port 3030.
    // Da kan vi skrive fetch("/api/hytter") i React, og slipper CORS-problemer.
    proxy: {
      '/api': 'http://localhost:3030',
    },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Static files come from public/ (Vite's default). NOT data/: that holds
  // haddolib-copy.db and tag_log.db, and Vite would copy everything in it into dist/.
  base: './', // relative paths, so the built app works in any folder on the NAS
  server: {
    port: 3000,
    open: true,
    host: true, // also reachable from the iPhone on the home Wi-Fi, via the Mac's address
    // Requests for /api/ go on to server.py on the Mac (make serve in haddolib),
    // as nginx passes them on to server.py on the NAS.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
  build: {
    // make build leaves public/ out of dist/. Otherwise it would follow the covers, photos
    // and synopses symlinks and copy every file; those are already on the NAS.
    // make dev still serves public/.
    copyPublicDir: false,
  },
})

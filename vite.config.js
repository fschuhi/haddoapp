import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Static files come from public/ (Vite's default). NOT data/: that holds the
  // private database copy, and Vite would copy everything in it into dist/.
  base: './', // relative paths, so the built app works in any folder on the NAS
  server: {
    port: 3000,
    open: true,
    host: true, // also reachable from the iPhone on the home Wi-Fi, via the Mac's address
    // Requests for /api/ go on to haddolib's server on the Mac (make serve there),
    // as nginx passes them on to haddolib-server on the NAS.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
  build: {
    // make build leaves public/ out of dist/. Otherwise it would follow the covers
    // and photos symlinks and copy every image; those are already on the NAS, and
    // books.json goes there on its own after make export-books in haddolib. make dev still serves public/.
    copyPublicDir: false,
  },
})

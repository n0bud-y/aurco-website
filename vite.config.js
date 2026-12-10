import { defineConfig } from 'vite'
import laravel from 'laravel-vite-plugin'
import react from '@vitejs/plugin-react'

export default defineConfig({
  build: {
        chunkSizeWarningLimit: 1000,
  },
  server: {
    // storage/ holds uploads and devtools temp files that vanish while being watched (EBUSY on Windows)
    watch: { ignored: ['**/storage/**', '**/vendor/**', '**/database/**'] },
  },
  plugins: [
    laravel({ input: ['resources/js/app.jsx'], refresh: true }),
    react(),
  ],
})

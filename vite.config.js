import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    // VITE_BASE=./ permite servir la demo desde cualquier subruta (GitHub Pages)
    base: env.VITE_BASE || '/',
    plugins: [react(), tailwindcss()],
    build: {
      // Hash en todos los assets para cache busting en Vercel
      rollupOptions: {
        output: {
          assetFileNames: 'assets/[name]-[hash][extname]',
          chunkFileNames: 'assets/[name]-[hash].js',
          entryFileNames: 'assets/[name]-[hash].js',
        },
      },
    },
  }
})

import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  worker: { format: 'es' },
  build: {
    // Só o runtime da IA local passa disto, e ele carrega sob demanda.
    chunkSizeWarningLimit: 7000,
  },
  test: { environment: 'happy-dom' },
})

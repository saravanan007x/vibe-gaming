import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/vibe-gaming/',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 650 },
})

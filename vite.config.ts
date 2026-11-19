import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // "@/shared/ui/Button" instead of "../../shared/ui/Button".
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})

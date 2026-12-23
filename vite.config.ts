import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves the site from /movie-night-picker/, not the domain
  // root. The dev server keeps working at /.
  base: command === 'build' || isPreview ? '/movie-night-picker/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    // "@/shared/ui/Button" instead of "../../shared/ui/Button".
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Fonts stay separate files: inlined, every visitor would download the
    // alphabets they never see.
    assetsInlineLimit: file => (/\.woff2?$/.test(file) ? false : undefined),
    rolldownOptions: {
      output: {
        // Libraries change far less often than the app. In their own chunk
        // they stay cached in the browser across deploys of the app's code.
        codeSplitting: {
          groups: [{ name: 'vendor', test: /node_modules/ }],
        },
      },
    },
  },
}))

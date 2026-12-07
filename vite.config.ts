import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const page = (file: string) => path.resolve(import.meta.dirname, file)

// https://vite.dev/config/
// A multi-page build: one HTML file per page, so every page is a real file on static hosting.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      input: {
        home: page('index.html'),
        projects: page('projects/index.html'),
        onyx: page('projects/onyx/index.html'),
        baryte: page('projects/baryte/index.html'),
        writing: page('writing/index.html'),
      },
    },
  },
})

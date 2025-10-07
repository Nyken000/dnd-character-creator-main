import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/dnd-character-creator/', // 👈 obligatorio para GitHub Pages
  plugins: [react()],
})

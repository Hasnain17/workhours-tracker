import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
// Relative base works on any GitHub Pages repo name (with HashRouter)
export default defineConfig({ base: './', plugins: [react(), tailwind()] })

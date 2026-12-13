import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ command, isPreview }) => ({
  base: '/',
  appType: command === 'serve' && !isPreview ? 'spa' : 'mpa',
  build: {
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'motion', test: /node_modules[\\/]gsap/ }] } },
    },
  },
  plugins: [react(), tailwindcss()],
}))

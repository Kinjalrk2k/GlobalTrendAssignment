import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: {
    allowedHosts: ['raspberrypi.local'],
    proxy: {
      '/tasks': 'http://localhost:3001',
      '/health': 'http://localhost:3001',
    },
  },
  preview: {
    allowedHosts: ['raspberrypi.local'],
  },
})

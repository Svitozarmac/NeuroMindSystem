import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Explicitly ensure env files are loaded
  envPrefix: 'VITE_', // Only load variables starting with VITE_
})

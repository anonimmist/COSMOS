import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/COSMOS/',
  plugins: [react()],
  server: {
    allowedHosts: ['689a6da1-cf97-4236-8e23-8456628041df--5173.eastus.adcproxy.io'],
  },
})

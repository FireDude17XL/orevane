import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Project Pages are served from /<repository>/. CI passes the real value.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/orevane/',
  plugins: [react()],
})

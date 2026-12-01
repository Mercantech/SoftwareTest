import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { festivalArchive } from './scripts/festivalArchive.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), festivalArchive()],
})

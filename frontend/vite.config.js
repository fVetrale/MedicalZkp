import { defineConfig } from 'vite' // Questa riga mancava e causava l'errore
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Questo risolve l'errore "Buffer is not defined" necessario per circomlibjs
    nodePolyfills({
      include: ['buffer', 'process', 'events', 'stream', 'util'],
      globals: {
        Buffer: true, 
        global: true,
        process: true,
      },
    }),
  ],
})
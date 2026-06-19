import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Three.js + Rapier are large; raise the warning threshold and split
    // heavy vendor libs into their own cacheable chunks.
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('rapier')) return 'rapier'
            if (id.includes('/three/') || id.includes('three-stdlib'))
              return 'three'
            if (id.includes('@react-three/drei')) return 'drei'
          }
          return undefined
        },
      },
    },
  },
})

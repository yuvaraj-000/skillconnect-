import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(process.cwd(), 'src') },
  },
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        // Keep vendor weight out of the entry chunk so first paint stays fast.
        // The three/postprocessing bundle is only pulled in by the lazily
        // imported hero scene, so it never blocks the rest of the app.
        manualChunks: {
          react: ['react', 'react-dom'],
          router: ['@tanstack/react-router'],
          motion: ['framer-motion'],
          scroll: ['gsap', 'lenis'],
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei', '@react-three/postprocessing'],
        },
      },
    },
  },
})

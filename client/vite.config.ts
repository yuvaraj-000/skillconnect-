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
        // Keep the vendor weight out of the entry chunk so first paint stays fast.
        manualChunks: {
          react: ['react', 'react-dom'],
          router: ['@tanstack/react-router'],
          motion: ['framer-motion'],
        },
      },
    },
  },
})

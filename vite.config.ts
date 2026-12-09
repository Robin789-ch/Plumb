import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The shapes package instantiates its wasm core with top-level await.
export default defineConfig({
  plugins: [react()],
  build: { target: 'esnext' },
  optimizeDeps: { esbuildOptions: { target: 'esnext' }, exclude: ['@desert-ant-labs/shapes', '@desert-ant-labs/core'] },
})

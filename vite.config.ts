import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
	plugins: [react()],
	// The shapes package instantiates its wasm core with top-level await.
	build: { target: 'esnext' },
	optimizeDeps: { esbuildOptions: { target: 'esnext' }, exclude: ['@desert-ant-labs/shapes', '@desert-ant-labs/core'] },
})

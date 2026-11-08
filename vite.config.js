import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [react()],
	server: { port: 3000, host: true },
	preview: { port: 3000 },
	resolve: {
		extensions: ['.jsx', '.js', '.tsx', '.ts', '.json'],
		alias: { '@': path.resolve(__dirname, './src') },
	},
	build: { chunkSizeWarningLimit: 2000 },
});

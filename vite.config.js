import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'dexie', 'd3-force', 'lucide-react'],
          sampleData: [
            './src/data/sampleBrainContent.js',
            './src/data/sampleBrainContentExtra.js',
          ],
        },
      },
    },
  },
});

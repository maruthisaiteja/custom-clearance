import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('world-atlas') || id.includes('topojson-client')) {
            return 'vendor-globe';
          }
          if (
            id.includes('/gsap/') ||
            id.includes('\\gsap\\') ||
            id.includes('@gsap/react') ||
            id.includes('/lenis/') ||
            id.includes('\\lenis\\') ||
            id.includes('framer-motion')
          ) {
            return 'vendor-motion';
          }
          return undefined;
        },
      },
    },
  },
});

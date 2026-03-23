import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react({
      // Optimize React refresh for better dev performance
      babel: {
        compact: true,
      },
    }),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    strictPort: true,
    hmr: {
      overlay: true,
      clientPort: 5173,
    },
    fs: {
      strict: true,
    },
    watch: {
      // Reduce file watching overhead
      usePolling: false,
      interval: 100,
    },
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
      "Cross-Origin-Embedder-Policy": "unsafe-none",
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('firebase')) return 'firebase-vendor';
            if (id.includes('react-router') || id.includes('react-dom') || id.includes('react')) return 'react-vendor';
            if (id.includes('react-icons')) return 'icons-vendor';
            return 'vendor';
          }
        },
      },
    },
    chunkSizeWarningLimit: 1000,
    sourcemap: false, // Disable sourcemaps in production for faster builds
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'firebase/app', 'firebase/auth', 'firebase/firestore'],
    // Force pre-bundling to finish before server starts
    force: false,
  },
  // Enable caching
  cacheDir: 'node_modules/.vite',
});

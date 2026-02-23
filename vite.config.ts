import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react({
      // Optimize React refresh for better dev performance
      fastRefresh: true,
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
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage'],
          'icons': ['react-icons/fi'],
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

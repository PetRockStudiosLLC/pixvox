import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Served from a subpath on GitHub Pages (/pixvox/) or under /tools/pixvox later.
  // Default '/' keeps `npm run dev` and a root deploy working unchanged.
  base: process.env.VITE_BASE || "/",
  server: {
    port: 1235,
  },
  build: {
    rollupOptions: {
      output: {
        // Three.js is the bulk of the bundle and changes far less often than the editor
        // code, so it gets its own long-lived chunk. React is split for the same reason.
        // Without this the app ships as a single ~976 KB file that busts its cache on
        // every one-line UI change.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("three")) return "vendor-three";
          if (id.includes("react") || id.includes("scheduler")) return "vendor-react";
          return "vendor";
        },
      },
    },
    // The three chunk is legitimately large; the point of the split is that it is cached
    // separately, not that it is small. Warn above 600 KB instead of the default 500.
    chunkSizeWarningLimit: 600,
  },
  test: {
    globals: true,
    environment: "jsdom",
  },
});

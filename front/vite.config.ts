/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite configuration — https://vite.dev/config/
export default defineConfig({
  // @vitejs/plugin-react: JSX/TSX transform + Fast Refresh (HMR) in dev.
  plugins: [react()],

  server: {
    port: 5173,
    // Dev proxy: forward /api calls to the back so the browser stays same-origin
    // (no CORS). Enable once the back service exists.
    // proxy: { "/api": "http://localhost:8000" },
  },

  // Vitest config lives here so test + build share one source of truth.
  test: {
    globals: true, // describe/it/expect available without imports
    environment: "jsdom", // simulate a browser DOM for component tests
    setupFiles: "./src/test/setup.ts", // runs before each test file
    css: true, // process CSS imports instead of mocking them
  },
});

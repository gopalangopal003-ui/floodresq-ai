import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite configuration — standard React setup, nothing custom needed.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});

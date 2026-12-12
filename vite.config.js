import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// User sites (username.github.io) are served from /.
// Project sites are served from /repository-name/.
// The publish workflow sets BASE_PATH. Local builds stay relative.
const base = process.env.BASE_PATH || "./";

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve("index.html"),
      },
    },
  },
});

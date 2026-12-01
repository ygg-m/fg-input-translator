import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        about: resolve(__dirname, "about.html"),
        inputs: resolve(__dirname, "inputs.html"),
      },
    },
  },
  test: { globals: true, environment: "node" },
});

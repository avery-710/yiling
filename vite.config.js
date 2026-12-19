import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import glisseRim from "./scripts/glisse-rim.mjs";

export default defineConfig({
  plugins: [glisseRim(), react()],
  optimizeDeps: { exclude: ["glisse"] },
  base: "./",
  build: {
    target: ["safari16", "chrome105", "firefox110"],
    modulePreload: false,
  },
});

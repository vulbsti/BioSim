import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
export default defineConfig({
  root: path("./web"),
  publicDir: path("./public"),
  plugins: [react()],
  resolve: { alias: { "@": path("./") } },
  server: { watch: { usePolling: true } },
  build: {
    outDir: path("./dist"),
    emptyOutDir: true,
    rollupOptions: { input: { atlas: path("./web/index.html"), pulse: path("./web/pulse/index.html") } },
  },
});

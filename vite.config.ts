import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
export default defineConfig({
  define: {
    __EXAMPLE_PICTURES__: process.env.BIOSIM_GALLERY
      ? JSON.stringify(JSON.parse(readFileSync(process.env.BIOSIM_GALLERY, "utf8")))
      : "{}",
  },
  root: path("./web"),
  publicDir: path("./public"),
  plugins: [react()],
  resolve: { alias: { "@": path("./") } },
  server: { watch: { usePolling: true } },
  build: {
    outDir: path("./dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        body: path("./web/body/index.html"),
        home: path("./web/index.html"),
        atlas: path("./web/atlas/index.html"),
        pulse: path("./web/pulse/index.html"),
      },
    },
  },
});

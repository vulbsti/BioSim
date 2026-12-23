import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
// The optional gallery can contain over a hundred tissue views. Keep
// each still independently cacheable so entering the body fetches just two.
const pictures: Record<string, string> = process.env.BIOSIM_GALLERY
  ? JSON.parse(readFileSync(process.env.BIOSIM_GALLERY, "utf8"))
  : {};
export default defineConfig(({ command }) => {
  const previews = { ...pictures };
  const files = new Map<string, Buffer>();
  if (command === "build") {
    for (const [id, data] of Object.entries(pictures)) {
      const match = /^data:image\/(webp|png|jpeg);base64,(.+)$/.exec(data);
      if (!match) continue;
      const bytes = Buffer.from(match[2], "base64");
      const name =
        "assets/tissue-" + createHash("sha256").update(bytes).digest("hex").slice(0, 16) + "." + match[1];
      files.set(name, bytes);
      previews[id] = "/" + name;
    }
  }
  return {
    define: { __EXAMPLE_PICTURES__: JSON.stringify(previews) },
    root: path("./web"),
    publicDir: path("./public"),
    // Keep the kidney filter reference out of unrelated offscreen previews.
    worker: { format: "es" as const },
    plugins: [
      react(),
      {
        name: "example-stills",
        buildStart() {
          for (const [fileName, source] of files) this.emitFile({ type: "asset", fileName, source });
        },
      },
    ],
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
        output: {
          manualChunks(id) {
            if (id.includes("/node_modules/three/")) return "three";
            if (id.includes("/node_modules/react/") || id.includes("/node_modules/react-dom/")) return "react";
          },
        },
      },
    },
  };
});

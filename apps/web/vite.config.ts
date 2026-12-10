import { copyFileSync } from "node:fs";
import { join } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// GitHub Pages 没有 SPA 回退，找不到的路径一律返回 404.html，所以让它也是应用本身
function pagesFallback(): Plugin {
  return {
    name: "pocket:pages-fallback",
    apply: "build",
    writeBundle({ dir }) {
      if (!dir) return;
      copyFileSync(join(dir, "index.html"), join(dir, "404.html"));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), pagesFallback()],
  resolve: { dedupe: ["react", "react-dom"] },
});

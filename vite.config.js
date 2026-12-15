import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { subjects } from "./js/subjects.js";

const files = ["orientaciones.html", "styles.css", ...Object.values(subjects).map(s => `docs/${s.pdf}`)];

export default defineConfig({
  root: "src",
  base: "./",
  build: { outDir: "../dist", emptyOutDir: true },
  plugins: [react(), tailwind(), {
    name: "materiales",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const file = files.find(f => req.url === `/${encodeURI(f)}`);
        if (file) req.url = "/@fs/" + encodeURI(resolve(file).replaceAll("\\", "/"));
        next();
      });
    },
    async writeBundle() {
      await mkdir("dist/docs", { recursive: true });
      for (const file of files) {
        await copyFile(file, `dist/${file}`);
      }
    }
  }]
});

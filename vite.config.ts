import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "fs";
import { resolve } from "path";
import type { Plugin } from "vite";

function redirectPlugin(): Plugin {
  return {
    name: "redirect-json",
    configureServer(server) {
      let redirects: Record<string, string> = {};
      try {
        const raw = readFileSync(resolve(__dirname, "redirect.json"), "utf-8");
        redirects = JSON.parse(raw);
      } catch {
        // no redirect.json — skip
      }
      server.middlewares.use((req, res, next) => {
        const target = redirects[req.url?.split("?")[0] ?? ""];
        if (target) {
          res.writeHead(301, { Location: target });
          res.end();
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [redirectPlugin(), react(), tailwindcss()],
  assetsInclude: ["**/*.glb"],
});

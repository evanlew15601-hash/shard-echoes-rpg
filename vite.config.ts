import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { spawnSync } from "node:child_process";
import { componentTagger } from "lovable-tagger";

function compileInkPlugin() {
  let ran = false;

  return {
    name: "compile-ink",
    enforce: "pre",
    buildStart() {
      if (ran) return;
      ran = true;

      const result = spawnSync(
        process.execPath,
        ["scripts/compile-ink.mjs"],
        {
          cwd: process.cwd(),
          encoding: "utf-8",
        },
      );

      if (result.status !== 0) {
        const details = [result.stdout, result.stderr].filter(Boolean).join("\n");
        this.error(details || "[compile-ink] Failed. See build logs for details.");
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    compileInkPlugin(),
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));

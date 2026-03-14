import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { spawnSync } from "node:child_process";
import { componentTagger } from "lovable-tagger";

function compileInkPlugin(): Plugin {
  const run = (throwOnFailure: boolean, logger?: { error: (msg: string) => void }) => {
    const result = spawnSync(process.execPath, ["scripts/compile-ink.mjs"], {
      cwd: __dirname,
      stdio: "inherit",
    });

    if (result.status !== 0) {
      const message = "[compile-ink] Ink compilation failed.";

      if (throwOnFailure) {
        throw new Error(message);
      }

      logger?.error?.(message);
    }
  };

  return {
    name: "compile-ink",
    enforce: "pre",
    buildStart() {
      run(true);
    },
    configureServer(server) {
      run(false, server.config.logger);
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

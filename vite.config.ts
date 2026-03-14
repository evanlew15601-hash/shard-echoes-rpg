import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url))

function getBuildSha() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7)
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7)
  if (process.env.CF_PAGES_COMMIT_SHA) return process.env.CF_PAGES_COMMIT_SHA.slice(0, 7)

  try {
    return execSync("git rev-parse --short HEAD").toString().trim()
  } catch {
    return "unknown"
  }
}

function buildInfoPlugin(buildInfo: { sha: string; builtAt: string }): Plugin {
  return {
    name: "build-info",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "build-info.json",
        source: JSON.stringify(buildInfo),
      })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const buildInfo = {
    sha: getBuildSha(),
    builtAt: new Date().toISOString(),
  }

  return {
    server: {
      host: "::",
      port: 8080,
    },
    define: {
      __APP_BUILD_SHA__: JSON.stringify(buildInfo.sha),
    },
    plugins: [
      react(),
      mode === 'development' &&
      componentTagger(),
      buildInfoPlugin(buildInfo),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(projectRoot, "./src"),
      },
    },
  }
});

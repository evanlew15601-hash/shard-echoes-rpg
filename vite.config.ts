import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { componentTagger } from "lovable-tagger";

function inkPlugin(): Plugin {
  const require = createRequire(import.meta.url);
  const { Compiler } = require("inkjs/compiler/Compiler");
  const { CompilerOptions } = require("inkjs/compiler/CompilerOptions");

  const compile = (source: string, filename: string, addWatchFile: (file: string) => void) => {
    const resolveInkFilename = (includeFilename: string) =>
      path.resolve(path.dirname(filename), includeFilename);

    const loadInkFileContents = (resolvedFilename: string) => {
      addWatchFile(resolvedFilename);
      return fs.readFileSync(resolvedFilename, "utf-8");
    };

    const fileHandler = {
      ResolveInkFilename: resolveInkFilename,
      LoadInkFileContents: loadInkFileContents,
      resolveInkFilename,
      loadInkFileContents,
    };

    // IMPORTANT: use CompilerOptions so errorHandler defaults to null.
    // Passing a plain object can cause "this.options.errorHandler is not a function"
    // when the compiler emits warnings.
    const options = new CompilerOptions(filename, [], false, null, fileHandler);
    const compiler = new Compiler(source, options);
    const story = compiler.Compile();

    const json =
      typeof story?.ToJson === "function"
        ? story.ToJson()
        : typeof story?.toJson === "function"
          ? story.toJson()
          : null;

    if (!json) {
      throw new Error("Ink compile succeeded but Story JSON export API was not found.");
    }

    return String(json).replace(/^\uFEFF/, "");
  };

  return {
    name: "ink",
    enforce: "pre",
    load(id) {
      const [filepath, query] = id.split("?", 2);
      if (!filepath.endsWith(".ink")) return null;

      // Let Vite handle special query imports like ?raw.
      if (query) return null;

      this.addWatchFile(filepath);

      const source = fs.readFileSync(filepath, "utf-8");
      const json = compile(source, filepath, (file) => this.addWatchFile(file));

      // Export compiled story JSON as a string (what inkjs Story expects).
      return `export default ${JSON.stringify(json)};`;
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
    inkPlugin(),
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

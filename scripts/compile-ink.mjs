import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');
const GAME_CONTENT_DIR = path.join(SRC_DIR, 'game-content');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');

let Compiler;

try {
  const mod = await import('inkjs/full');
  const ink = mod?.default ?? mod;
  Compiler = ink?.Compiler ?? mod?.Compiler;
} catch {
  // Some Node/package export setups may not expose inkjs/full to ESM import.
}

if (!Compiler) {
  try {
    const { createRequire } = await import('node:module');
    const require = createRequire(import.meta.url);
    const mod = require('inkjs/full');
    const ink = mod?.default ?? mod;
    Compiler = ink?.Compiler ?? mod?.Compiler;
  } catch {
    // handled below
  }
}

if (!Compiler) {
  console.error('[compile-ink] Failed to load inkjs compiler (inkjs/full).');
  process.exitCode = 1;
}

async function* walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(fullPath);
    } else {
      yield fullPath;
    }
  }
}

function createFileHandler(sourceFilename) {
  const resolveInkFilename = (includeFilename) =>
    path.resolve(path.dirname(sourceFilename), includeFilename);

  const loadInkFileContents = (resolvedFilename) => {
    try {
      return fsSync.readFileSync(resolvedFilename, 'utf-8');
    } catch {
      return '';
    }
  };

  // Support both API casings used by different inkjs versions.
  return {
    ResolveInkFilename: resolveInkFilename,
    LoadInkFileContents: loadInkFileContents,
    resolveInkFilename,
    loadInkFileContents,
  };
}

function compileInk(source, filename) {
  if (!Compiler) {
    throw new Error('Ink compiler unavailable (inkjs/full did not provide Compiler).');
  }

  const compiler = new Compiler(source, {
    sourceFilename: filename,
    fileHandler: createFileHandler(filename),
  });

  const story = compiler.Compile();

  if (typeof story.ToJson === 'function') return story.ToJson();
  if (typeof story.toJson === 'function') return story.toJson();

  throw new Error('Ink compile succeeded but Story JSON export API was not found.');
}

async function compileAllInk() {
  const inkFiles = [];

  try {
    for await (const filePath of walk(GAME_CONTENT_DIR)) {
      if (filePath.endsWith('.ink')) inkFiles.push(filePath);
    }
  } catch (err) {
    console.warn(`[compile-ink] Failed to scan for .ink files: ${String(err)}`);
    return;
  }

  for (const inkPath of inkFiles) {
    const source = await fs.readFile(inkPath, 'utf-8');
    const base = path.basename(inkPath, '.ink');

    // We write compiled stories into /public so they are always served in dev
    // and copied into dist for deploys (no bundler import-meta-glob tricks).
    const relativeToSrc = path.relative(SRC_DIR, inkPath);
    const publicStoryDir = path.join(PUBLIC_DIR, path.dirname(relativeToSrc));

    const outDir = path.join(publicStoryDir, 'compiled');
    await fs.mkdir(outDir, { recursive: true });

    const outPath = path.join(outDir, `${base}.json`);

    try {
      const json = compileInk(source, inkPath);
      await fs.writeFile(outPath, json.endsWith('\n') ? json : `${json}\n`, 'utf-8');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[compile-ink] Failed to compile ${inkPath}: ${message}`);
      process.exitCode = 1;

      // If a previous compile left behind a JSON file, remove it so the runtime
      // can fall back to compiling from the source ink.
      try {
        await fs.unlink(outPath);
      } catch {
        // ignore
      }
    }
  }
}

await compileAllInk();

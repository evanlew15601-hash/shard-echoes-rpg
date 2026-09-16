import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '..');
const GAME_CONTENT_DIR = path.join(PROJECT_ROOT, 'src', 'game-content');

const EMPTY_STORY_JSON = JSON.stringify({
  inkVersion: 21,
  root: [['\n', ['done', { '#n': 'g-0' }], null], 'done', null],
  listDefs: {},
});

let inkjs;
try {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  inkjs = require('inkjs/full');
} catch {
  console.warn('[compile-ink] inkjs/full not available – using fallback JSON output.');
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
  if (!inkjs?.Compiler) return null;

  try {
    const compiler = new inkjs.Compiler(source, {
      sourceFilename: filename,
      fileHandler: createFileHandler(filename),
      errorHandler: (message, type) => {
        if (type === 0 /* Author */) return;
        console.warn(`[compile-ink] ${filename}: ${message}`);
      },
    });

    const story = compiler.Compile();

    if (typeof story.ToJson === 'function') return story.ToJson();
    if (typeof story.toJson === 'function') return story.toJson();

    throw new Error('Ink compile succeeded but Story JSON export API was not found.');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[compile-ink] Failed to compile ${filename}: ${message}`);
    return null;
  }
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
    const dir = path.dirname(inkPath);
    const base = path.basename(inkPath, '.ink');

    const outDir = path.join(dir, 'compiled');
    await fs.mkdir(outDir, { recursive: true });

    const outPath = path.join(outDir, `${base}.json`);
    const compiledJson = compileInk(source, inkPath);
    const json = compiledJson ?? EMPTY_STORY_JSON;

    await fs.writeFile(outPath, json.endsWith('\n') ? json : `${json}\n`, 'utf-8');
  }
}

await compileAllInk();

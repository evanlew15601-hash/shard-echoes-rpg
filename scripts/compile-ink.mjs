import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const inkjs = require('inkjs/full');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '..');
const GAME_CONTENT_DIR = path.join(PROJECT_ROOT, 'src', 'game-content');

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

function compileInk(source, filename) {
  const compiler = new inkjs.Compiler(source, {
    sourceFilename: filename,
  });
  const story = compiler.Compile();

  if (typeof story.ToJson === 'function') {
    return story.ToJson();
  }

  if (typeof story.toJson === 'function') {
    return story.toJson();
  }

  throw new Error('Ink compile succeeded but Story JSON export API was not found.');
}

async function compileAllInk() {
  const inkFiles = [];

  try {
    for await (const filePath of walk(GAME_CONTENT_DIR)) {
      if (filePath.endsWith('.ink')) {
        inkFiles.push(filePath);
      }
    }
  } catch (err) {
    throw new Error(`Failed to scan for .ink files under ${GAME_CONTENT_DIR}: ${String(err)}`);
  }

  for (const inkPath of inkFiles) {
    const source = await fs.readFile(inkPath, 'utf-8');
    const dir = path.dirname(inkPath);
    const base = path.basename(inkPath, '.ink');

    const outDir = path.join(dir, 'compiled');
    await fs.mkdir(outDir, { recursive: true });

    const outPath = path.join(outDir, `${base}.json`);

    const json = compileInk(source, inkPath);
    await fs.writeFile(outPath, json.endsWith('\n') ? json : `${json}\n`, 'utf-8');
  }
}

await compileAllInk();

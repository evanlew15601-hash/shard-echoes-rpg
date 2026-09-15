// Lazy-load the full inkjs bundle (includes Compiler) only when needed.
// Using dynamic import avoids the "Class extends undefined" error that
// occurs when importing inkjs/compiler/Compiler statically in browser builds.
let _CompilerClass: any = null;
async function getCompiler(): Promise<any> {
  if (_CompilerClass) return _CompilerClass;
  const inkFull = await import('inkjs/full');
  _CompilerClass = (inkFull as any).Compiler ?? (inkFull as any).default?.Compiler;
  return _CompilerClass;
}

export type InkStoryId =
  | 'embervale_main'
  | 'thornwall_hub'
  | 'thornwall_inn'
  | 'thornwall_forge'
  | 'thornwall_gatewatch'
  | 'companion_kael'
  | 'companion_lyra'
  | 'village_investigation'
  | 'thornwall_reckoning'
  | 'tutorial_ending'
  | 'act1_opening'
  | 'act1_roadblock';

const storySourceImports: Record<InkStoryId, () => Promise<string>> = {
  embervale_main: () => import('@/game-content/embervale/story/embervale_main.ink?raw').then((m) => m.default),
  thornwall_hub: () => import('@/game-content/embervale/story/thornwall_hub.ink?raw').then((m) => m.default),
  thornwall_inn: () => import('@/game-content/embervale/story/thornwall_inn.ink?raw').then((m) => m.default),
  thornwall_forge: () => import('@/game-content/embervale/story/thornwall_forge.ink?raw').then((m) => m.default),
  thornwall_gatewatch: () => import('@/game-content/embervale/story/thornwall_gatewatch.ink?raw').then((m) => m.default),
  companion_kael: () => import('@/game-content/embervale/story/companion_kael.ink?raw').then((m) => m.default),
  companion_lyra: () => import('@/game-content/embervale/story/companion_lyra.ink?raw').then((m) => m.default),
  village_investigation: () => import('@/game-content/embervale/story/village_investigation.ink?raw').then((m) => m.default),
  thornwall_reckoning: () => import('@/game-content/embervale/story/thornwall_reckoning.ink?raw').then((m) => m.default),
  tutorial_ending: () => import('@/game-content/embervale/story/tutorial_ending.ink?raw').then((m) => m.default),
  act1_opening: () => import('@/game-content/embervale/story/act1_opening.ink?raw').then((m) => m.default),
  act1_roadblock: () => import('@/game-content/embervale/story/act1_roadblock.ink?raw').then((m) => m.default),
};

function isInkStoryId(value: string): value is InkStoryId {
  return Object.prototype.hasOwnProperty.call(storySourceImports, value);
}

const compiledStoryModules = import.meta.glob(
  '../../../game-content/embervale/story/compiled/*.json',
  {
    import: 'default',
  },
) as Record<string, () => Promise<unknown>>;

const storyCompiledImports: Partial<Record<InkStoryId, () => Promise<unknown>>> = {};

for (const [path, loader] of Object.entries(compiledStoryModules)) {
  const base = path.split('/').pop()?.replace(/\.json$/, '');
  if (!base || !isInkStoryId(base)) continue;
  storyCompiledImports[base] = loader;
}

const loadedStories: Partial<Record<InkStoryId, string>> = {};

async function compileInkSource(source: string, filename: string): Promise<string | null> {
  try {
    const CompilerCtor = await getCompiler();
    if (!CompilerCtor) {
      console.warn('[inkRegistry] Compiler not available in inkjs/full');
      return null;
    }

    const fileHandler = {
      ResolveInkFilename: (f: string) => f,
      LoadInkFileContents: () => '',
    };

    const compiler = new CompilerCtor(source, {
      sourceFilename: filename,
      fileHandler,
      errorHandler: null,
    });

    const story = compiler.Compile();

    const json =
      typeof (story as any)?.ToJson === 'function'
        ? (story as any).ToJson()
        : typeof (story as any)?.toJson === 'function'
          ? (story as any).toJson()
          : null;

    if (!json) {
      console.warn('[inkRegistry] Compilation succeeded but no ToJson export found.');
      return null;
    }

    // Validate and return the compiler's canonical JSON string; this is what inkjs
    // expects and it's stable for versioning / save invalidation.
    try {
      JSON.parse(json);
    } catch {
      console.warn('[inkRegistry] Compiler returned invalid JSON.');
      return null;
    }

    return json;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[inkRegistry] Failed to compile ${filename}: ${message}`);
    return null;
  }
}

export async function getInkStoryContent(
  storyId: string,
): Promise<string | undefined> {
  const id = storyId as InkStoryId;

  // In development, avoid caching compiled results so Ink edits are picked up
  // without requiring a full reload.
  if (!import.meta.env?.DEV && loadedStories[id] !== undefined) return loadedStories[id];

  // Prefer runtime compilation from raw .ink source
  const sourceLoader = storySourceImports[id];
  if (sourceLoader) {
    const source = await sourceLoader();
    const compiled = await compileInkSource(source, `${id}.ink`);
    if (compiled) {
      loadedStories[id] = compiled;
      return compiled;
    }
  }

  // Fallback to precompiled JSON only if runtime compilation failed
  const compiledLoader = storyCompiledImports[id];
  if (compiledLoader) {
    const fallback = await compiledLoader();
    const json = typeof fallback === 'string' ? fallback : JSON.stringify(fallback);

    try {
      JSON.parse(json);
    } catch {
      console.warn(`[inkRegistry] Precompiled story JSON is invalid (${id}).`);
      return undefined;
    }

    loadedStories[id] = json;
    return json;
  }

  return undefined;
}

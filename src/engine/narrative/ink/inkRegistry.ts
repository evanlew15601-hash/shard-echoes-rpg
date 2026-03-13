export type InkStoryId =
  | 'embervale_main'
  | 'thornwall_hub'
  | 'companion_kael'
  | 'companion_lyra'
  | 'village_investigation'
  | 'tutorial_ending';

const storySourceImports: Record<InkStoryId, () => Promise<string>> = {
  embervale_main: () => import('@/game-content/embervale/story/embervale_main.ink?raw').then((m) => m.default),
  thornwall_hub: () => import('@/game-content/embervale/story/thornwall_hub.ink?raw').then((m) => m.default),
  companion_kael: () => import('@/game-content/embervale/story/companion_kael.ink?raw').then((m) => m.default),
  companion_lyra: () => import('@/game-content/embervale/story/companion_lyra.ink?raw').then((m) => m.default),
  village_investigation: () => import('@/game-content/embervale/story/village_investigation.ink?raw').then((m) => m.default),
  tutorial_ending: () => import('@/game-content/embervale/story/tutorial_ending.ink?raw').then((m) => m.default),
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

const loadedStories: Partial<Record<InkStoryId, unknown>> = {};

type InkCompileResult =
  | { ok: true; data: unknown }
  | { ok: false; reason: 'missing-compiler' | 'compile-error' };

async function compileInkToJson(source: string, filename: string): Promise<InkCompileResult> {
  try {
    const mod: any = await import('inkjs/full');
    const ink: any = mod?.default ?? mod;
    const Compiler = ink?.Compiler ?? mod?.Compiler;

    if (!Compiler) {
      console.warn('[inkRegistry] inkjs compiler not available (missing inkjs/full Compiler export).');
      return { ok: false, reason: 'missing-compiler' };
    }

    const resolveInkFilename = (includeFilename: string) => includeFilename;
    const loadInkFileContents = (_resolvedFilename: string) => '';

    const compiler = new Compiler(source, {
      sourceFilename: filename,
      // Support both API casings used by different inkjs builds.
      fileHandler: {
        ResolveInkFilename: resolveInkFilename,
        LoadInkFileContents: loadInkFileContents,
        resolveInkFilename,
        loadInkFileContents,
      },
    });

    const story = compiler.Compile();

    const json =
      typeof story?.ToJson === 'function'
        ? story.ToJson()
        : typeof story?.toJson === 'function'
          ? story.toJson()
          : null;

    if (!json) {
      console.warn('[inkRegistry] Ink compilation succeeded but Story JSON export API was not found.');
      return { ok: false, reason: 'compile-error' };
    }

    return { ok: true, data: JSON.parse(json) };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[inkRegistry] Failed to compile Ink story ${filename}: ${message}`);
    return { ok: false, reason: 'compile-error' };
  }
}

export async function getInkStoryContent(
  storyId: string,
): Promise<unknown | undefined> {
  const id = storyId as InkStoryId;
  if (loadedStories[id] !== undefined) return loadedStories[id];

  const sourceLoader = storySourceImports[id];
  if (!sourceLoader) return undefined;

  const source = await sourceLoader();
  const compileResult = await compileInkToJson(source, `${id}.ink`);

  if (compileResult.ok) {
    loadedStories[id] = compileResult.data;
    return compileResult.data;
  }

  // Only use stale precompiled artifacts when runtime compiler is unavailable.
  if ('reason' in compileResult && compileResult.reason === 'missing-compiler') {
    const compiledLoader = storyCompiledImports[id];
    if (compiledLoader) {
      const fallback = await compiledLoader();
      loadedStories[id] = fallback;
      return fallback;
    }
  }

  return undefined;
}

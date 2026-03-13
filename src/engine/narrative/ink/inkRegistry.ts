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

async function compileInkToJson(source: string, filename: string): Promise<unknown | null> {
  try {
    const mod: any = await import('inkjs/full');
    const ink: any = mod?.default ?? mod;
    const Compiler = ink?.Compiler ?? mod?.Compiler;

    if (!Compiler) {
      console.warn('[inkRegistry] inkjs compiler not available (missing inkjs/full Compiler export).');
      return null;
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
      return null;
    }

    return JSON.parse(json);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[inkRegistry] Failed to compile Ink story ${filename}: ${message}`);
    return null;
  }
}

export async function getInkStoryContent(
  storyId: string,
): Promise<unknown | undefined> {
  const id = storyId as InkStoryId;
  if (loadedStories[id] !== undefined) return loadedStories[id];

  // Prefer compiling from raw .ink source at runtime
  const sourceLoader = storySourceImports[id];
  if (sourceLoader) {
    const source = await sourceLoader();
    const compiled = await compileInkToJson(source, `${id}.ink`);
    if (compiled) {
      loadedStories[id] = compiled;
      return compiled;
    }
  }

  // Fall back to pre-compiled JSON only if runtime compilation failed
  const compiledLoader = storyCompiledImports[id];
  if (compiledLoader) {
    const compiled = await compiledLoader();
    loadedStories[id] = compiled;
    return compiled;
  }

  return undefined;
}

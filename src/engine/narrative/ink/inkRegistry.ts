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

const loadedCompiledStories: Partial<Record<InkStoryId, unknown>> = {};
const loadedSourceStories: Partial<Record<InkStoryId, unknown>> = {};

function isFallbackCompiledStory(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;

  const json: any = value;
  if (typeof json.inkVersion !== 'number') return false;
  if (!Array.isArray(json.root) || json.root.length < 2) return false;

  // The historical fallback JSON we generated is essentially a 1-line story that
  // immediately reaches 'done', and lacks any user-defined globals/knots.
  // We keep this detection intentionally loose so stale fallback JSON can't break
  // the runtime again.
  const root = json.root;
  const maybeDone = root[1] === 'done';

  const first = root[0];
  const firstLooksLikeDoneContainer =
    Array.isArray(first) &&
    first.length >= 2 &&
    (first[0] === '\n' || typeof first[0] === 'string') &&
    Array.isArray(first[1]) &&
    first[1][0] === 'done';

  const listDefsEmpty =
    json.listDefs && typeof json.listDefs === 'object'
      ? Object.keys(json.listDefs).length === 0
      : true;

  return Boolean(maybeDone && firstLooksLikeDoneContainer && listDefsEmpty);
}

async function compileInkToJson(source: string, filename: string): Promise<unknown | null> {
  try {
    const mod: any = await import('inkjs/full');
    const ink: any = mod?.default ?? mod;
    const Compiler = ink?.Compiler ?? mod?.Compiler;

    if (!Compiler) {
      console.warn('[inkRegistry] inkjs compiler not available (missing inkjs/full Compiler export).');
      return null;
    }

    const compiler = new Compiler(source, {
      sourceFilename: filename,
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
  options?: {
    preferSource?: boolean;
  },
): Promise<unknown | undefined> {
  const id = storyId as InkStoryId;
  const preferSource = options?.preferSource === true;

  if (!preferSource && loadedCompiledStories[id] !== undefined) {
    return loadedCompiledStories[id];
  }

  if (preferSource && loadedSourceStories[id] !== undefined) {
    return loadedSourceStories[id];
  }

  const sourceLoader = storySourceImports[id];

  if (!preferSource) {
    const compiledLoader = storyCompiledImports[id];
    if (compiledLoader) {
      const compiled = await compiledLoader();

      if (isFallbackCompiledStory(compiled)) {
        console.warn(
          `[inkRegistry] Ignoring fallback compiled JSON for ${id}; recompile Ink stories (npm run compile:ink).`,
        );
      } else {
        loadedCompiledStories[id] = compiled;
        return compiled;
      }
    }

    // If we don't have a source loader, we can't fall back.
    if (!sourceLoader) return undefined;
  }

  // Prefer (or fall back to) compiling from the raw .ink source.
  if (sourceLoader) {
    const source = await sourceLoader();
    const compiledFromSource = await compileInkToJson(source, `${id}.ink`);

    if (compiledFromSource != null) {
      loadedSourceStories[id] = compiledFromSource;
      return compiledFromSource;
    }
  }

  // If source compilation failed (or wasn't requested), try any compiled JSON.
  const compiledLoader = storyCompiledImports[id];
  if (compiledLoader) {
    const compiled = await compiledLoader();

    if (!isFallbackCompiledStory(compiled)) {
      loadedCompiledStories[id] = compiled;
      return compiled;
    }
  }

  return undefined;
}

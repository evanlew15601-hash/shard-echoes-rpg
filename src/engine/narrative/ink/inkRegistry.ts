export type InkStoryId =
  | 'embervale_main'
  | 'thornwall_hub'
  | 'companion_kael'
  | 'companion_lyra'
  | 'village_investigation'
  | 'tutorial_ending';

const storyPublicUrls: Record<InkStoryId, string> = {
  embervale_main: `${import.meta.env.BASE_URL}game-content/embervale/story/compiled/embervale_main.json`,
  thornwall_hub: `${import.meta.env.BASE_URL}game-content/embervale/story/compiled/thornwall_hub.json`,
  companion_kael: `${import.meta.env.BASE_URL}game-content/embervale/story/compiled/companion_kael.json`,
  companion_lyra: `${import.meta.env.BASE_URL}game-content/embervale/story/compiled/companion_lyra.json`,
  village_investigation: `${import.meta.env.BASE_URL}game-content/embervale/story/compiled/village_investigation.json`,
  tutorial_ending: `${import.meta.env.BASE_URL}game-content/embervale/story/compiled/tutorial_ending.json`,
};

const storySourceImports: Record<InkStoryId, () => Promise<string>> = {
  embervale_main: () => import('@/game-content/embervale/story/embervale_main.ink?raw').then((m) => m.default),
  thornwall_hub: () => import('@/game-content/embervale/story/thornwall_hub.ink?raw').then((m) => m.default),
  companion_kael: () => import('@/game-content/embervale/story/companion_kael.ink?raw').then((m) => m.default),
  companion_lyra: () => import('@/game-content/embervale/story/companion_lyra.ink?raw').then((m) => m.default),
  village_investigation: () => import('@/game-content/embervale/story/village_investigation.ink?raw').then((m) => m.default),
  tutorial_ending: () => import('@/game-content/embervale/story/tutorial_ending.ink?raw').then((m) => m.default),
};

const loadedStories: Partial<Record<InkStoryId, unknown>> = {};

function isInkStoryId(value: string): value is InkStoryId {
  return Object.prototype.hasOwnProperty.call(storyPublicUrls, value);
}

function stripBom(text: string) {
  return text.replace(/^\uFEFF/, '');
}

async function fetchInkJson(url: string): Promise<unknown | undefined> {
  const res = await fetch(url, {
    // In dev, avoid stale story JSON when re-running the compiler.
    cache: import.meta.env.DEV ? 'no-store' : 'default',
  });

  if (!res.ok) {
    return undefined;
  }

  const text = stripBom(await res.text());
  try {
    return JSON.parse(text);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[inkRegistry] Failed to parse Ink story JSON from ${url}: ${message}`);
    return undefined;
  }
}

function looksLikeFallbackStory(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;

  const json: any = value;
  if (typeof json.inkVersion !== 'number') return false;
  if (!Array.isArray(json.root) || json.root.length < 2) return false;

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

async function compileInkToJson(source: string, filename: string): Promise<unknown | undefined> {
  try {
    let Compiler: any;

    try {
      const mod: any = await import('inkjs/compiler/Compiler');
      Compiler = mod?.Compiler ?? mod?.default?.Compiler ?? mod?.default;
    } catch {
      // ignore
    }

    if (!Compiler) {
      try {
        const mod: any = await import('inkjs/full');
        const ink: any = mod?.default ?? mod;
        Compiler = ink?.Compiler ?? mod?.Compiler;
      } catch {
        // ignore
      }
    }

    if (!Compiler) {
      console.warn('[inkRegistry] inkjs compiler not available.');
      return undefined;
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
      return undefined;
    }

    return JSON.parse(json);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[inkRegistry] Failed to compile Ink story ${filename}: ${message}`);
    return undefined;
  }
}

export async function getInkStoryContent(
  storyId: string,
  _options?: {
    preferSource?: boolean;
  },
): Promise<unknown | undefined> {
  if (!isInkStoryId(storyId)) return undefined;

  if (loadedStories[storyId] !== undefined) {
    return loadedStories[storyId];
  }

  const url = storyPublicUrls[storyId];
  const json = await fetchInkJson(url);

  if (json !== undefined) {
    if (looksLikeFallbackStory(json)) {
      console.warn(
        `[inkRegistry] Ignoring fallback compiled JSON for ${storyId} at ${url}; ` +
        'falling back to compiling from source.',
      );
    } else {
      loadedStories[storyId] = json;
      return json;
    }
  }

  // Fallback: if the compiled JSON isn't present in the build, compile directly
  // from the bundled .ink source.
  console.warn(
    `[inkRegistry] Missing compiled Ink story JSON for ${storyId} at ${url}; ` +
    'falling back to compiling from source. Run npm run compile:ink to precompile.',
  );

  const sourceLoader = storySourceImports[storyId];
  const source = await sourceLoader();
  const compiled = await compileInkToJson(source, `${storyId}.ink`);

  if (compiled !== undefined) {
    loadedStories[storyId] = compiled;
    return compiled;
  }

  return undefined;
}

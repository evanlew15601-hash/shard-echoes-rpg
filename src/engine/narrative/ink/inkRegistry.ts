import { Compiler } from 'inkjs/compiler/Compiler';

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

const loadedStories: Partial<Record<InkStoryId, unknown>> = {};

function isInkStoryId(value: string): value is InkStoryId {
  return Object.prototype.hasOwnProperty.call(storySourceImports, value);
}

function compileInkToJson(source: string, filename: string): unknown {
  const resolveInkFilename = (includeFilename: string) => includeFilename;

  const loadInkFileContents = () => {
    throw new Error('INCLUDE is not supported in the web build.');
  };

  // Support both API casings used by different inkjs versions.
  const fileHandler = {
    ResolveInkFilename: resolveInkFilename,
    LoadInkFileContents: loadInkFileContents,
    resolveInkFilename,
    loadInkFileContents,
  };

  const compiler = new Compiler(source, {
    sourceFilename: filename,
    fileHandler,
  });

  const story = compiler.Compile();

  const json =
    typeof (story as any)?.ToJson === 'function'
      ? (story as any).ToJson()
      : typeof (story as any)?.toJson === 'function'
        ? (story as any).toJson()
        : null;

  if (!json) {
    throw new Error('Ink compile succeeded but Story JSON export API was not found.');
  }

  return JSON.parse(json);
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

  const source = await storySourceImports[storyId]();
  const compiled = compileInkToJson(source, `${storyId}.ink`);

  loadedStories[storyId] = compiled;
  return compiled;
}

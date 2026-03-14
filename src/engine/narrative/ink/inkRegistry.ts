export type InkStoryId =
  | 'embervale_main'
  | 'thornwall_hub'
  | 'companion_kael'
  | 'companion_lyra'
  | 'village_investigation'
  | 'tutorial_ending';

// Stories are compiled at build time by the Vite ink plugin (see vite.config.ts).
// Importing a .ink file returns the compiled story JSON (as a string).
const storyImports: Record<InkStoryId, () => Promise<string>> = {
  embervale_main: () => import('@/game-content/embervale/story/embervale_main.ink').then((m) => m.default),
  thornwall_hub: () => import('@/game-content/embervale/story/thornwall_hub.ink').then((m) => m.default),
  companion_kael: () => import('@/game-content/embervale/story/companion_kael.ink').then((m) => m.default),
  companion_lyra: () => import('@/game-content/embervale/story/companion_lyra.ink').then((m) => m.default),
  village_investigation: () => import('@/game-content/embervale/story/village_investigation.ink').then((m) => m.default),
  tutorial_ending: () => import('@/game-content/embervale/story/tutorial_ending.ink').then((m) => m.default),
};

const loadedStories: Partial<Record<InkStoryId, string>> = {};

function isInkStoryId(value: string): value is InkStoryId {
  return Object.prototype.hasOwnProperty.call(storyImports, value);
}

export async function getInkStoryContent(
  storyId: string,
): Promise<string | undefined> {
  if (!isInkStoryId(storyId)) return undefined;

  if (loadedStories[storyId] !== undefined) {
    return loadedStories[storyId];
  }

  const compiledJson = await storyImports[storyId]();
  loadedStories[storyId] = compiledJson;
  return compiledJson;
}

export type InkStoryId =
  | 'embervale_main'
  | 'thornwall_hub'
  | 'companion_kael'
  | 'companion_lyra'
  | 'village_investigation'
  | 'tutorial_ending';

const storyImports: Record<InkStoryId, () => Promise<unknown>> = {
  embervale_main: () => import('@/game-content/embervale/story/compiled/embervale_main.json').then(m => m.default).catch(() => null),
  thornwall_hub: () => import('@/game-content/embervale/story/compiled/thornwall_hub.json').then(m => m.default).catch(() => null),
  companion_kael: () => import('@/game-content/embervale/story/compiled/companion_kael.json').then(m => m.default).catch(() => null),
  companion_lyra: () => import('@/game-content/embervale/story/compiled/companion_lyra.json').then(m => m.default).catch(() => null),
  village_investigation: () => import('@/game-content/embervale/story/compiled/village_investigation.json').then(m => m.default).catch(() => null),
  tutorial_ending: () => import('@/game-content/embervale/story/compiled/tutorial_ending.json').then(m => m.default).catch(() => null),
};

const loadedStories: Partial<Record<InkStoryId, unknown>> = {};

export async function getInkStoryContent(storyId: string): Promise<unknown | undefined> {
  const id = storyId as InkStoryId;
  if (loadedStories[id] !== undefined) return loadedStories[id];
  const loader = storyImports[id];
  if (!loader) return undefined;
  const content = await loader();
  loadedStories[id] = content;
  return content;
}

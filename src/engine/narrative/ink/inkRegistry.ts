import embervaleMain from '@/game-content/embervale/story/compiled/embervale_main.json';

export type InkStoryId = 'embervale_main';

export const inkStories: Record<InkStoryId, unknown> = {
  embervale_main: embervaleMain as unknown,
};

export function getInkStoryContent(storyId: string): unknown | undefined {
  const map = inkStories as Record<string, unknown>;
  return map[storyId];
}

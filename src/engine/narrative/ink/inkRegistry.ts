import embervaleMain from '@/game-content/embervale/story/compiled/embervale_main.json';
import thornwallHub from '@/game-content/embervale/story/compiled/thornwall_hub.json';

export type InkStoryId = 'embervale_main' | 'thornwall_hub';

export const inkStories: Record<InkStoryId, unknown> = {
  embervale_main: embervaleMain as unknown,
  thornwall_hub: thornwallHub as unknown,
};

export function getInkStoryContent(storyId: string): unknown | undefined {
  const map = inkStories as Record<string, unknown>;
  return map[storyId];
}

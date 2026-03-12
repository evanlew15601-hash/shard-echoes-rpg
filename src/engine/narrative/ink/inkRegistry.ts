import embervaleMain from '@/game-content/embervale/story/compiled/embervale_main.json';
import thornwallHub from '@/game-content/embervale/story/compiled/thornwall_hub.json';
import companionKael from '@/game-content/embervale/story/compiled/companion_kael.json';
import companionLyra from '@/game-content/embervale/story/compiled/companion_lyra.json';
import villageInvestigation from '@/game-content/embervale/story/compiled/village_investigation.json';
import tutorialEnding from '@/game-content/embervale/story/compiled/tutorial_ending.json';

export type InkStoryId =
  | 'embervale_main'
  | 'thornwall_hub'
  | 'companion_kael'
  | 'companion_lyra'
  | 'village_investigation'
  | 'tutorial_ending';

export const inkStories: Record<InkStoryId, unknown> = {
  embervale_main: embervaleMain as unknown,
  thornwall_hub: thornwallHub as unknown,
  companion_kael: companionKael as unknown,
  companion_lyra: companionLyra as unknown,
  village_investigation: villageInvestigation as unknown,
  tutorial_ending: tutorialEnding as unknown,
};

export function getInkStoryContent(storyId: string): unknown | undefined {
  const map = inkStories as Record<string, unknown>;
  return map[storyId];
}

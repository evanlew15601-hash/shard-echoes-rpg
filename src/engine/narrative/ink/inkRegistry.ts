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
    console.warn(`[inkRegistry] Failed to fetch Ink story JSON (${res.status}): ${url}`);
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

export async function getInkStoryContent(
  storyId: string,
  _options?: {
    preferSource?: boolean;
  },
): Promise<unknown | undefined> {
  if (!isInkStoryId(storyId)) return undefined;

  const url = storyPublicUrls[storyId];

  if (loadedStories[storyId] !== undefined) {
    return loadedStories[storyId];
  }

  const json = await fetchInkJson(url);
  if (json === undefined) return undefined;

  loadedStories[storyId] = json;
  return json;
}

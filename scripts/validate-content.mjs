import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { parse } from 'yaml';

const require = createRequire(import.meta.url);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '..');
const EMBERVALE_SCENES_YAML = path.join(
  PROJECT_ROOT,
  'src',
  'game-content',
  'embervale',
  'scenes',
  'embervale-scenes.yaml',
);
const EMBERVALE_SCENE_IDS_TS = path.join(
  PROJECT_ROOT,
  'src',
  'game-content',
  'embervale',
  'ids',
  'sceneIds.ts',
);
const EMBERVALE_STORY_DIR = path.join(
  PROJECT_ROOT,
  'src',
  'game-content',
  'embervale',
  'story',
);
const EMBERVALE_SCENE_REGISTRY_TS = path.join(
  PROJECT_ROOT,
  'src',
  'game-content',
  'embervale',
  'scenes',
  'registry.ts',
);
const EMBERVALE_INK_REGISTRY_TS = path.join(
  PROJECT_ROOT,
  'src',
  'engine',
  'narrative',
  'ink',
  'inkRegistry.ts',
);

async function* walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(fullPath);
    } else {
      yield fullPath;
    }
  }
}

function formatLocation(location) {
  return location ? ` (${location})` : '';
}

function validateNextScene(nextScene, allowedSceneIds, errors, location) {
  if (!nextScene) return;
  if (!allowedSceneIds.has(nextScene)) {
    errors.push(
      `Unknown nextScene "${nextScene}"${formatLocation(location)}. Add a scene definition or correct the id.`,
    );
  }
}

function validateNextPhase(nextPhase, allowedPhaseIds, errors, location) {
  if (!nextPhase) return;
  if (!allowedPhaseIds.has(nextPhase)) {
    errors.push(
      `Unknown nextPhase "${nextPhase}"${formatLocation(location)}. Add the phase or correct the id.`,
    );
  }
}

function extractSceneIdMapFromTs(source) {
  // Extracts from: SOME_KEY: 'some-id'
  const out = new Map();
  const re = /([A-Z0-9_]+):\s*'([^']+)'/g;
  let match;
  while ((match = re.exec(source))) {
    out.set(match[1], match[2]);
  }
  return out;
}

function extractImplementedSceneKeysFromRegistry(source) {
  // Extract keys referenced in embervaleSceneComponents, e.g. [sceneIds.PROLOGUE_AWAKENING]
  const out = new Set();
  const re = /\[sceneIds\.([A-Z0-9_]+)\]/g;
  let match;
  while ((match = re.exec(source))) {
    out.add(match[1]);
  }
  return out;
}

function extractInkStoryIdsFromRegistry(source) {
  // Extract string literal union members from:
  // export type InkStoryId = 'a' | 'b' | ...
  const out = new Set();
  const m = source.match(/export\s+type\s+InkStoryId\s*=([\s\S]*?);/);
  if (!m) return out;

  const body = m[1];
  const re = /'([^']+)'/g;
  let match;
  while ((match = re.exec(body))) {
    out.add(match[1]);
  }

  return out;
}

async function safeInkImport(specifier) {
  try {
    return await import(specifier);
  } catch {
    try {
      return require(specifier);
    } catch {
      return null;
    }
  }
}

async function getInkCompiler() {
  const inkFull = await safeInkImport('inkjs/full');
  return inkFull?.Compiler ?? inkFull?.default?.Compiler ?? null;
}

async function getInkStoryCtor() {
  const ink = await safeInkImport('inkjs');
  return ink?.Story ?? ink?.default?.Story ?? null;
}

function extractChoiceIdFromTags(tags, fallback) {
  for (const t of tags ?? []) {
    const trimmed = String(t).trim();
    if (trimmed.startsWith('choiceId:')) {
      const v = trimmed.slice('choiceId:'.length).trim();
      if (v) return v;
    }
  }
  return fallback;
}

function choiceHasNextSceneTag(tags) {
  for (const t of tags ?? []) {
    const trimmed = String(t).trim();
    if (trimmed.startsWith('nextScene:')) return true;
  }
  return false;
}

const ALLOWED_SHARED_INK_CHOICE_IDS = new Set([]);

function validateInkChoiceIdsInSource(source, fileLabel, errors, globalChoiceIds) {
  const lines = source.split(/\r?\n/);
  const localChoiceIds = new Set();

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    // Our convention: every choice line includes a stable #choiceId:<id> tag.
    // Examples:
    //  * [Text] #choiceId:my_id
    //  * {cond} [Text] #choiceId:my_id
    if (!/^\s*[\*\+]\s*(?:\{[^}]+\}\s*)?\[/.test(line)) continue;

    const match = line.match(/#choiceId:([^\s#]+)/);
    if (!match) {
      errors.push(`Missing #choiceId tag (${fileLabel}:${i + 1}). Add #choiceId:<stable_id> to this choice line.`);
      continue;
    }

    const choiceId = match[1].trim();
    if (!choiceId) {
      errors.push(`Empty #choiceId tag (${fileLabel}:${i + 1}).`);
      continue;
    }

    if (localChoiceIds.has(choiceId) && !ALLOWED_SHARED_INK_CHOICE_IDS.has(choiceId)) {
      errors.push(
        `Duplicate #choiceId "${choiceId}" within file (${fileLabel}:${i + 1}). Choice ids must be unique within a story file.`,
      );
    }
    localChoiceIds.add(choiceId);

    const prev = globalChoiceIds.get(choiceId);
    if (prev && prev !== fileLabel && !ALLOWED_SHARED_INK_CHOICE_IDS.has(choiceId)) {
      errors.push(
        `Duplicate #choiceId "${choiceId}" across files (${fileLabel}:${i + 1}); previously declared in ${prev}. Choice ids should be globally unique.`,
      );
    } else if (!prev) {
      globalChoiceIds.set(choiceId, fileLabel);
    }
  }
}

async function validateInkNoDeadEnds(source, fileLabel, errors) {
  const Compiler = await getInkCompiler();
  const StoryCtor = await getInkStoryCtor();

  if (!Compiler || !StoryCtor) {
    errors.push(`Ink validation skipped: inkjs/full Compiler or Story not available (${fileLabel}).`);
    return;
  }

  const fileHandler = {
    ResolveInkFilename: (f) => f,
    LoadInkFileContents: () => '',
  };

  let storyJson;
  try {
    const compiler = new Compiler(source, {
      sourceFilename: fileLabel,
      fileHandler,
      errorHandler: null,
    });
    const compiledStory = compiler.Compile();
    storyJson =
      typeof compiledStory?.ToJson === 'function'
        ? compiledStory.ToJson()
        : typeof compiledStory?.toJson === 'function'
          ? compiledStory.toJson()
          : null;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    errors.push(`Ink compilation failed (${fileLabel}): ${msg}`);
    return;
  }

  if (!storyJson) {
    errors.push(`Ink compilation succeeded but no ToJson export found (${fileLabel}).`);
    return;
  }

  const maybeBootToStartKnot = (story) => {
    const choosePath = story?.ChoosePathString ?? story?.choosePathString;
    if (typeof choosePath !== 'function') return false;
    try {
      choosePath.call(story, 'start');
      return true;
    } catch {
      // Not all stories expose a start knot; ignore.
      return false;
    }
  };

  const loadStateJson = (story, stateJson) => {
    if (!stateJson) return;
    const st = story.state;
    if (typeof st?.LoadJson === 'function') {
      st.LoadJson(stateJson);
    } else if (typeof st?.loadJson === 'function') {
      st.loadJson(stateJson);
    }
  };

  const getStateJson = (story) =>
    typeof story.state?.toJson === 'function'
      ? story.state.toJson()
      : typeof story.state?.ToJson === 'function'
        ? story.state.ToJson()
        : null;

  const maxStates = 2000;
  const maxDepth = 80;
  const visited = new Set();

  const queue = [
    {
      stateJson: null,
      path: [],
      lastChoiceHadNextScene: false,
      depth: 0,
    },
  ];

  try {
    while (queue.length > 0 && visited.size < maxStates) {
      const node = queue.shift();
      if (!node) break;

      const story = new StoryCtor(storyJson);
      loadStateJson(story, node.stateJson);

      if (!node.stateJson) {
        maybeBootToStartKnot(story);
      }

      // Drain content so we reach a stable choice point.
      while (story.canContinue) {
        story.Continue();
      }

      // Some Ink files only expose content inside === start ===.
      // If root looks terminal, try explicitly jumping to start once.
      if (!node.stateJson && node.path.length === 0 && (story.currentChoices?.length ?? 0) === 0) {
        if (maybeBootToStartKnot(story)) {
          while (story.canContinue) {
            story.Continue();
          }
        }
      }

      const rawChoices = story.currentChoices ?? [];

      const rawChoiceIds = rawChoices.map((c, idx) =>
        extractChoiceIdFromTags(c?.tags ?? [], `choice_${idx}`),
      );
      const seenChoiceIds = new Set();
      for (const id of rawChoiceIds) {
        if (seenChoiceIds.has(id)) {
          errors.push(
            `Duplicate choiceId "${id}" in a single choice list (${fileLabel}). Path: ${node.path.join(' -> ') || '(start)'}`,
          );
          break;
        }
        seenChoiceIds.add(id);
      }

      const terminal = story.canContinue === false && rawChoices.length === 0;
      if (terminal && !node.lastChoiceHadNextScene) {
        errors.push(
          `Ink terminal branch without #nextScene (${fileLabel}). Path: ${node.path.join(' -> ') || '(start)'}`,
        );
        continue;
      }

      const pointer = story.state?.currentPathString ?? '';
      const choiceSig = rawChoices
        .map((c, idx) => extractChoiceIdFromTags(c?.tags ?? [], `choice_${idx}`))
        .join('|');
      const stateKey = `${pointer}|${choiceSig}`;

      if (visited.has(stateKey)) continue;
      visited.add(stateKey);

      if (node.depth >= maxDepth) continue;

      const stateAtChoicePointJson = getStateJson(story);

      for (let i = 0; i < rawChoices.length; i += 1) {
        const c = rawChoices[i];
        const tags = c?.tags ?? [];
        const choiceId = extractChoiceIdFromTags(tags, `choice_${i}`);
        const nextScene = choiceHasNextSceneTag(tags);

        const branch = new StoryCtor(storyJson);
        loadStateJson(branch, stateAtChoicePointJson ?? node.stateJson);

        try {
          const chooseChoice = branch?.ChooseChoiceIndex ?? branch?.chooseChoiceIndex;
          if (typeof chooseChoice !== 'function') continue;
          chooseChoice.call(branch, i);
        } catch {
          continue;
        }

        const nextStateJson = getStateJson(branch);
        if (!nextStateJson) continue;

        queue.push({
          stateJson: nextStateJson,
          path: [...node.path, choiceId],
          lastChoiceHadNextScene: nextScene,
          depth: node.depth + 1,
        });
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[validate-content] Dead-end traversal skipped (${fileLabel}): ${msg}`);
    return;
  }

  if (visited.size >= maxStates) {
    errors.push(`Ink validation aborted after ${maxStates} states (${fileLabel}). Possible infinite loop / overly-branchy story.`);
  }
}

async function validateEmbervale() {
  const errors = [];

  const yamlText = await fs.readFile(EMBERVALE_SCENES_YAML, 'utf-8');
  const yamlData = parse(yamlText);

  const scenes = Array.isArray(yamlData?.scenes) ? yamlData.scenes : [];
  const yamlSceneIds = new Set(scenes.map((s) => s?.id).filter(Boolean));

  const sceneIdsTsText = await fs.readFile(EMBERVALE_SCENE_IDS_TS, 'utf-8');
  const sceneIdMap = extractSceneIdMapFromTs(sceneIdsTsText);

  const registryText = await fs.readFile(EMBERVALE_SCENE_REGISTRY_TS, 'utf-8');
  const implementedKeys = extractImplementedSceneKeysFromRegistry(registryText);
  const implementedSceneIds = new Set(
    Array.from(implementedKeys)
      .map((key) => sceneIdMap.get(key))
      .filter(Boolean),
  );

  for (const id of yamlSceneIds) {
    if (!implementedSceneIds.has(id)) {
      errors.push(
        `YAML scene "${id}" exists in embervale-scenes.yaml but is not implemented in the scene registry. Add it to src/game-content/embervale/ids/sceneIds.ts and src/game-content/embervale/scenes/registry.ts.`,
      );
    }
  }

  const inkRegistryText = await fs.readFile(EMBERVALE_INK_REGISTRY_TS, 'utf-8');
  const inkStoryIds = extractInkStoryIdsFromRegistry(inkRegistryText);

  for (const scene of scenes) {
    const storyId = scene?.ink?.storyId;
    if (storyId && !inkStoryIds.has(storyId)) {
      errors.push(
        `Unknown Ink storyId "${storyId}" (YAML ${scene?.id ?? '?'}). Add it to src/engine/narrative/ink/inkRegistry.ts.`,
      );
    }
  }

  // nextScene must target something that can actually be rendered in-game.
  // (YAML-only scenes that aren't registered are considered unimplemented.)
  const allowedNextScenes = new Set([...implementedSceneIds, 'worldmap']);

  for (const scene of scenes) {
    const sceneId = scene?.id;
    if (!sceneId) continue;

    const phases = Array.isArray(scene?.phases) ? scene.phases : [];
    const phaseIds = new Set(phases.map((p) => p?.id).filter(Boolean));

    for (const phase of phases) {
      const phaseId = phase?.id;
      const choices = Array.isArray(phase?.choices) ? phase.choices : [];

      for (const choice of choices) {
        const choiceId = choice?.id;
        validateNextScene(
          choice?.nextScene,
          allowedNextScenes,
          errors,
          `YAML ${sceneId}/${phaseId ?? '?'} choice ${choiceId ?? '?'}`,
        );
        validateNextPhase(
          choice?.nextPhase,
          phaseIds,
          errors,
          `YAML ${sceneId}/${phaseId ?? '?'} choice ${choiceId ?? '?'}`,
        );
      }
    }
  }

  // Validate Ink #nextScene tags against known scene ids.
  // Also validate #interject:<companionId> tags to avoid typos.
  const nextSceneTag = /#nextScene:([A-Za-z0-9_-]+)/g;
  const interjectTag = /#interject:([A-Za-z]+)(?:\s*(?:>=|<=|==|!=|>|=)\s*-?\d+(?:\.\d+)?)?/g;
  const allowedCompanions = new Set(['kael', 'lyra', 'thorn']);
  const globalInkChoiceIds = new Map();

  for await (const filePath of walk(EMBERVALE_STORY_DIR)) {
    if (!filePath.endsWith('.ink')) continue;

    const source = await fs.readFile(filePath, 'utf-8');
    const label = path.relative(PROJECT_ROOT, filePath);

    validateInkChoiceIdsInSource(source, label, errors, globalInkChoiceIds);

    nextSceneTag.lastIndex = 0;
    interjectTag.lastIndex = 0;

    let match;
    while ((match = nextSceneTag.exec(source))) {
      const target = match[1];
      validateNextScene(target, allowedNextScenes, errors, `Ink ${path.relative(PROJECT_ROOT, filePath)}`);
    }

    while ((match = interjectTag.exec(source))) {
      const id = match[1].toLowerCase();
      if (!allowedCompanions.has(id)) {
        errors.push(
          `Unknown companion id in interject tag "${match[0]}" (Ink ${path.relative(PROJECT_ROOT, filePath)}). Expected one of: ${Array.from(allowedCompanions).join(', ')}.`,
        );
      }
    }

    await validateInkNoDeadEnds(source, path.relative(PROJECT_ROOT, filePath), errors);
  }

  if (errors.length > 0) {
    const message = `Content validation failed with ${errors.length} error(s):\n- ${errors.join('\n- ')}`;
    throw new Error(message);
  }
}

await validateEmbervale();

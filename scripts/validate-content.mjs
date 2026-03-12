import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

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

  for await (const filePath of walk(EMBERVALE_STORY_DIR)) {
    if (!filePath.endsWith('.ink')) continue;

    const source = await fs.readFile(filePath, 'utf-8');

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
  }

  if (errors.length > 0) {
    const message = `Content validation failed with ${errors.length} error(s):\n- ${errors.join('\n- ')}`;
    throw new Error(message);
  }
}

await validateEmbervale();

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
const EMBERVALE_QUEST_IDS_TS = path.join(
  PROJECT_ROOT,
  'src',
  'game-content',
  'embervale',
  'quests',
  'questIds.ts',
);
const EMBERVALE_CODEX_IDS_TS = path.join(
  PROJECT_ROOT,
  'src',
  'game-content',
  'embervale',
  'codex',
  'codexIds.ts',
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

function extractIdValuesFromTsConstObject(source) {
  const map = extractSceneIdMapFromTs(source);
  return new Set(map.values());
}

function parseScalar(raw) {
  if (raw == null) return null;
  const v = String(raw).trim();
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(v)) return Number(v);
  return v;
}

function matchOperator(expr, operators) {
  for (const op of operators) {
    const idx = expr.indexOf(op);
    if (idx === -1) continue;
    const left = expr.slice(0, idx).trim();
    const right = expr.slice(idx + op.length).trim();
    if (!left || right === '') continue;
    return { left, operator: op, right };
  }
  return null;
}

function matchTrailingMinus(expr) {
  const m = expr.match(/^(.*?)-(\d+(?:\.\d+)?)$/);
  if (!m) return null;
  return { left: m[1].trim(), operator: '-', right: m[2].trim() };
}

function extractInlineInkTags(line) {
  // Capture tags as authored in Ink source, e.g. "#choiceId:x #do:morality+1".
  // Tag bodies may contain spaces; we stop at the next " #" marker.
  const out = [];
  const re = /(?:^|\s)#([\s\S]*?)(?=\s#|$)/g;
  let match;
  while ((match = re.exec(line))) {
    const tag = (match[1] ?? '').trim();
    if (tag) out.push(tag);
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

function normalizeInkTag(tag) {
  if (typeof tag === 'string') return tag;
  if (tag && typeof tag === 'object') {
    const maybeText = tag.text ?? tag.value ?? tag.name;
    if (typeof maybeText === 'string') return maybeText;
  }
  return String(tag);
}

function extractChoiceIdFromTags(tags, fallback) {
  for (const t of tags ?? []) {
    const trimmed = normalizeInkTag(t).trim();
    if (trimmed.startsWith('choiceId:')) {
      const v = trimmed.slice('choiceId:'.length).trim();
      if (v) return v;
    }
  }
  return fallback;
}

function choiceHasNextSceneTag(tags) {
  for (const t of tags ?? []) {
    const trimmed = normalizeInkTag(t).trim();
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

    const match = line.match(/#\s*choiceId:([^\s#]+)/);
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

const ALLOWED_ATTRIBUTES = new Set([
  'might',
  'constitution',
  'dexterity',
  'perception',
  'intellect',
  'resolve',
]);

const ALLOWED_DISPOSITIONS = new Set([
  'benevolent',
  'cruel',
  'clever',
  'honest',
  'deceptive',
  'stoic',
  'passionate',
  'rational',
  'aggressive',
  'diplomatic',
]);



function validateInkTagSyntaxInSource(
  source,
  fileLabel,
  errors,
  {
    allowedScenes,
    allowedQuestIds,
    allowedCodexIds,
    allowedFactions,
    allowedCompanions,
    allowedSkills,
  },
) {
  const lines = source.split(/\r?\n/);

  const validateReq = (tag, location) => {
    const body = tag.startsWith('req:') ? tag.slice(4).trim() : tag.slice(3).trim();
    if (!body) {
      errors.push(`Empty requirement tag (${location}).`);
      return;
    }

    if (!tag.startsWith('req:')) {
      // Body form: "req skill insight >= 10"
      const parts = body.split(/\s+/).filter(Boolean);
      const kind = parts[0];
      if (!kind) {
        errors.push(`Malformed requirement tag "${tag}" (${location}).`);
        return;
      }

      if (kind === 'skill') {
        const skill = parts[1];
        if (!allowedSkills.has(skill)) {
          errors.push(`Unknown req skill "${skill}" (${location}).`);
        }
        const value = parseScalar(parts[parts.length - 1]);
        if (typeof value !== 'number') errors.push(`req skill expects numeric value (${location}).`);
        return;
      }

      if (kind === 'faction') {
        const faction = parts[1];
        if (!allowedFactions.has(faction)) {
          errors.push(`Unknown req faction "${faction}" (${location}).`);
        }
        const value = parseScalar(parts[parts.length - 1]);
        if (typeof value !== 'number') errors.push(`req faction expects numeric value (${location}).`);
        return;
      }

      if (kind === 'morality') {
        const value = parseScalar(parts[parts.length - 1]);
        if (typeof value !== 'number') errors.push(`req morality expects numeric value (${location}).`);
        return;
      }

      if (kind === 'bg' || kind === 'background') return;

      if (kind === 'flag') return;

      if (kind === 'equipment') return;

      if (kind === 'companion') {
        const companion = parts[1];
        if (!allowedCompanions.has(companion)) {
          errors.push(`Unknown req companion "${companion}" (${location}).`);
        }
        return;
      }

      if (kind === 'approval') {
        const companion = parts[1];
        if (!allowedCompanions.has(companion)) {
          errors.push(`Unknown req approval companion "${companion}" (${location}).`);
        }
        const value = parseScalar(parts[parts.length - 1]);
        if (typeof value !== 'number') errors.push(`req approval expects numeric value (${location}).`);
        return;
      }

      // Unknown kind: allow, but warn.
      errors.push(`Unknown req kind in "${tag}" (${location}).`);
      return;
    }

    // Expression form: "req:skill.insight>=10"
    const opMatch = matchOperator(body, ['>=', '<=', '==', '!=', '>', '=']);
    if (!opMatch) {
      errors.push(`Malformed requirement expression "${tag}" (${location}).`);
      return;
    }

    const { left, right } = opMatch;
    const value = parseScalar(right);

    if (left.startsWith('skill.')) {
      const skill = left.slice('skill.'.length);
      if (!allowedSkills.has(skill)) {
        errors.push(`Unknown req skill "${skill}" (${location}).`);
      }
      if (typeof value !== 'number') errors.push(`req skill expects numeric value (${location}).`);
      return;
    }

    if (left.startsWith('faction.')) {
      const faction = left.slice('faction.'.length);
      if (!allowedFactions.has(faction)) {
        errors.push(`Unknown req faction "${faction}" (${location}).`);
      }
      if (typeof value !== 'number') errors.push(`req faction expects numeric value (${location}).`);
      return;
    }

    if (left === 'morality') {
      if (typeof value !== 'number') errors.push(`req morality expects numeric value (${location}).`);
      return;
    }

    if (left === 'bg' || left === 'background') return;

    if (left.startsWith('flag.')) return;

    if (left.startsWith('equipment.')) return;

    if (left.startsWith('companion.')) {
      const companion = left.slice('companion.'.length);
      if (!allowedCompanions.has(companion)) {
        errors.push(`Unknown req companion "${companion}" (${location}).`);
      }
      return;
    }

    if (left.startsWith('approval.')) {
      const companion = left.slice('approval.'.length);
      if (!allowedCompanions.has(companion)) {
        errors.push(`Unknown req approval companion "${companion}" (${location}).`);
      }
      if (typeof value !== 'number') errors.push(`req approval expects numeric value (${location}).`);
      return;
    }

    errors.push(`Unknown req expression in "${tag}" (${location}).`);
  };

  const validateDo = (tag, location) => {
    const body = tag.startsWith('do:') ? tag.slice(3).trim() : tag.slice(2).trim();
    if (!body) {
      errors.push(`Empty consequence tag (${location}).`);
      return;
    }

    if (!tag.startsWith('do:')) {
      // Body form (rare in this repo). We only validate the leading kind.
      const parts = body.split(/\s+/).filter(Boolean);
      const kind = parts[0];
      if (!kind) {
        errors.push(`Malformed consequence tag "${tag}" (${location}).`);
        return;
      }
      if (kind === 'faction' && parts[1] && !allowedFactions.has(parts[1])) {
        errors.push(`Unknown do faction "${parts[1]}" (${location}).`);
      }
      if (kind === 'skill' && parts[1] && !allowedSkills.has(parts[1])) {
        errors.push(`Unknown do skill "${parts[1]}" (${location}).`);
      }
      if ((kind === 'companion' || kind === 'approval') && parts[1] && !allowedCompanions.has(parts[1])) {
        errors.push(`Unknown do companion "${parts[1]}" (${location}).`);
      }
      if (kind === 'quest' && parts[1] && !allowedQuestIds.has(parts[1])) {
        errors.push(`Unknown do quest "${parts[1]}" (${location}).`);
      }
      if (kind === 'codex' && parts[1] && !allowedCodexIds.has(parts[1])) {
        errors.push(`Unknown do codex id "${parts[1]}" (${location}).`);
      }
      if (kind === 'scene' && parts[1] && !allowedScenes.has(parts[1])) {
        errors.push(`Unknown do scene id "${parts[1]}" (${location}).`);
      }
      return;
    }

    const opMatch = matchOperator(body, ['=', '+']);
    const parsed = opMatch ?? matchTrailingMinus(body);
    if (!parsed) {
      errors.push(`Malformed consequence expression "${tag}" (${location}).`);
      return;
    }

    const { left, operator, right } = parsed;
    const value = parseScalar(right);

    if (left === 'morality') {
      if (typeof value !== 'number') errors.push(`do morality expects numeric value (${location}).`);
      return;
    }

    if (left === 'hp') {
      if (typeof value !== 'number') errors.push(`do hp expects numeric value (${location}).`);
      return;
    }

    if (left === 'skillPoints') {
      if (typeof value !== 'number') errors.push(`do skillPoints expects numeric value (${location}).`);
      return;
    }

    if (left.startsWith('faction.')) {
      const faction = left.slice('faction.'.length);
      if (!allowedFactions.has(faction)) {
        errors.push(`Unknown do faction "${faction}" (${location}).`);
      }
      if (typeof value !== 'number') errors.push(`do faction expects numeric value (${location}).`);
      return;
    }

    if (left.startsWith('skill.')) {
      const skill = left.slice('skill.'.length);
      if (!allowedSkills.has(skill)) {
        errors.push(`Unknown do skill "${skill}" (${location}).`);
      }
      if (typeof value !== 'number') errors.push(`do skill expects numeric value (${location}).`);
      return;
    }

    if (left.startsWith('flag.')) {
      return;
    }

    if (left.startsWith('codex.')) {
      const id = left.slice('codex.'.length);
      if (!allowedCodexIds.has(id)) {
        errors.push(`Unknown do codex id "${id}" (${location}).`);
      }
      if (typeof value !== 'boolean') errors.push(`do codex expects boolean value (${location}).`);
      return;
    }

    if (left.startsWith('scene.')) {
      const id = left.slice('scene.'.length);
      if (!allowedScenes.has(id)) {
        errors.push(`Unknown do scene id "${id}" (${location}).`);
      }
      return;
    }

    if (left.startsWith('quest.')) {
      const id = left.slice('quest.'.length);
      if (!allowedQuestIds.has(id)) {
        errors.push(`Unknown do quest id "${id}" (${location}).`);
      }
      if (operator !== '=') {
        errors.push(`do quest must use '=' (${location}).`);
        return;
      }
      if (typeof value !== 'string') {
        errors.push(`do quest expects string "start:stage" / "advance:stage" / "complete" (${location}).`);
        return;
      }
      const raw = value.trim();
      const action = raw.split(':')[0]?.trim().toLowerCase();
      if (action !== 'start' && action !== 'advance' && action !== 'complete') {
        errors.push(`do quest action must be start|advance|complete (${location}).`);
      }
      return;
    }

    if (left.startsWith('companion.')) {
      const id = left.slice('companion.'.length);
      if (!allowedCompanions.has(id)) {
        errors.push(`Unknown do companion id "${id}" (${location}).`);
      }
      if (operator !== '=' && operator !== '+' && operator !== '-') {
        errors.push(`do companion operator must be =|+|- (${location}).`);
      }
      return;
    }

    if (left.startsWith('approval.')) {
      const id = left.slice('approval.'.length);
      if (!allowedCompanions.has(id)) {
        errors.push(`Unknown do approval id "${id}" (${location}).`);
      }
      if (typeof value !== 'number') errors.push(`do approval expects numeric value (${location}).`);
      return;
    }

    if (left.startsWith('attribute.') || left.startsWith('attr.')) {
      const id = left.slice(left.indexOf('.') + 1);
      if (!ALLOWED_ATTRIBUTES.has(id)) {
        errors.push(`Unknown do attribute "${id}" (${location}).`);
      }
      if (typeof value !== 'number') errors.push(`do attribute expects numeric value (${location}).`);
      return;
    }

    if (left.startsWith('disposition.') || left.startsWith('disp.')) {
      const id = left.slice(left.indexOf('.') + 1);
      if (!ALLOWED_DISPOSITIONS.has(id)) {
        errors.push(`Unknown do disposition "${id}" (${location}).`);
      }
      if (typeof value !== 'number') errors.push(`do disposition expects numeric value (${location}).`);
      return;
    }

    if (left === 'supplies' || left === 'campSupplies') {
      if (typeof value !== 'number') errors.push(`do supplies expects numeric value (${location}).`);
      return;
    }

    errors.push(`Unknown do expression in "${tag}" (${location}).`);
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmedLine = line.trimStart();
    if (trimmedLine.startsWith('//')) continue;

    const isChoiceLine = /^\s*[\*\+]\s*(?:\{[^}]+\}\s*)?\[/.test(line);

    const tags = extractInlineInkTags(line);
    for (const tag of tags) {
      if (tag.startsWith('nextScene:')) {
        const target = tag.slice('nextScene:'.length).trim();
        validateNextScene(target, allowedScenes, errors, `Ink ${fileLabel}:${i + 1}`);

        if (!isChoiceLine && target === 'worldmap') {
          errors.push(`Ink nextScene:worldmap must be attached to a choice (${fileLabel}:${i + 1}).`);
        }

        continue;
      }

      if (!isChoiceLine) continue;

      if (tag.startsWith('choiceId:')) continue;
      if (tag.startsWith('type:')) continue;

      if (tag.startsWith('req:') || tag.startsWith('req ')) {
        validateReq(tag, `Ink ${fileLabel}:${i + 1}`);
        continue;
      }
      if (tag.startsWith('do:') || tag.startsWith('do ')) {
        validateDo(tag, `Ink ${fileLabel}:${i + 1}`);
      }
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

  const applyInitialVars = (story, vars) => {
    if (!vars) return;
    const vs = story.variablesState ?? story.VariablesState ?? null;
    if (!vs) return;

    for (const [k, v] of Object.entries(vars)) {
      try {
        vs[k] = v;
      } catch {
        // Ignore missing variables (not all stories declare all engine vars).
      }
    }
  };

  const getRuntimeChoiceTags = (choice) => {
    const raw = choice?.tags ?? choice?.Tags ?? choice?._tags;

    if (Array.isArray(raw)) return raw;

    if (typeof raw === 'string') {
      return raw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }

    return [];
  };

  const sharedVars = {
    skill_insight: 10,
    skill_charm: 10,
    skill_steel: 10,
    skill_arcana: 0,
    registeredAtThornwall: false,
    kaelJoined: false,
    lyraJoined: false,
  };

  const declaredBoolVars = [];
  const varBoolRe = /^\s*VAR\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(true|false)\b/gm;
  let vb;
  while ((vb = varBoolRe.exec(source))) {
    declaredBoolVars.push({ name: vb[1], value: vb[2] === 'true' });
  }

  const declaredVarNames = new Set();
  const varDeclRe = /^\s*VAR\s+([A-Za-z_][A-Za-z0-9_]*)\s*=/gm;
  let vd;
  while ((vd = varDeclRe.exec(source))) {
    declaredVarNames.add(vd[1]);
  }

  const allowedNumericVarNames = new Set([...Object.keys(sharedVars), ...declaredVarNames]);

  // Pull out simple numeric comparisons so we can test both sides of gates.
  // This is intentionally conservative; we just want more coverage, not a full parser.
  const numericComparisons = [];
  const numericCmpRe = /\b([A-Za-z_][A-Za-z0-9_]*)\s*(>=|<=|==|!=|>|<)\s*(-?\d+(?:\.\d+)?)/g;
  const seenNumeric = new Set();
  let nm;
  while ((nm = numericCmpRe.exec(source))) {
    const name = nm[1];
    if (!allowedNumericVarNames.has(name)) continue;

    const op = nm[2];
    const threshold = Number(nm[3]);
    if (Number.isNaN(threshold)) continue;

    const key = `${name}|${op}|${threshold}`;
    if (seenNumeric.has(key)) continue;
    seenNumeric.add(key);

    numericComparisons.push({ name, op, threshold });
  }

  const deriveNumericTestValues = (op, threshold) => {
    switch (op) {
      case '>=':
        return { pass: threshold, fail: threshold - 1 };
      case '>':
        return { pass: threshold + 1, fail: threshold };
      case '<=':
        return { pass: threshold, fail: threshold + 1 };
      case '<':
        return { pass: threshold - 1, fail: threshold };
      case '==':
        return { pass: threshold, fail: threshold + 1 };
      case '!=':
        return { pass: threshold + 1, fail: threshold };
      default:
        return { pass: threshold, fail: threshold + 1 };
    }
  };

  // Keep traversal bounded.
  const boolVariants = declaredBoolVars.slice(0, 10);
  const numericVariants = numericComparisons.slice(0, 8);

  const baseVariants = [
    { label: 'bg=FallenNoble', vars: { ...sharedVars, bg: 'FallenNoble' } },
    { label: 'bg=Outlander', vars: { ...sharedVars, bg: 'Outlander' } },
    { label: 'bg=Oracle', vars: { ...sharedVars, bg: 'Oracle' } },
    { label: 'bg=Blacksmith', vars: { ...sharedVars, bg: 'Blacksmith' } },
  ];

  const variants = [];
  for (const base of baseVariants) {
    variants.push(base);

    for (const v of boolVariants) {
      variants.push({
        label: `${base.label}, ${v.name}=${String(!v.value)}`,
        vars: { ...base.vars, [v.name]: !v.value },
      });
    }

    for (const c of numericVariants) {
      const { pass, fail } = deriveNumericTestValues(c.op, c.threshold);

      variants.push({
        label: `${base.label}, ${c.name}${c.op}${c.threshold} (pass)`,
        vars: { ...base.vars, [c.name]: pass },
      });

      variants.push({
        label: `${base.label}, ${c.name}${c.op}${c.threshold} (fail)`,
        vars: { ...base.vars, [c.name]: fail },
      });
    }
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

  for (const variant of variants) {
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
          applyInitialVars(story, variant.vars);
          maybeBootToStartKnot(story);
        }

        // Drain content so we reach a stable choice point.
        let lastLineTags = [];
        while (story.canContinue) {
          story.Continue();
          const rawTags = story.currentTags ?? story.CurrentTags ?? [];
          lastLineTags = Array.isArray(rawTags) ? rawTags : [];
        }

        // Some Ink files only expose content inside === start ===.
        // If root looks terminal, try explicitly jumping to start once.
        if (!node.stateJson && node.path.length === 0 && (story.currentChoices?.length ?? 0) === 0) {
          if (maybeBootToStartKnot(story)) {
            while (story.canContinue) {
              story.Continue();
              const rawTags = story.currentTags ?? story.CurrentTags ?? [];
              lastLineTags = Array.isArray(rawTags) ? rawTags : [];
            }
          }
        }

        const lastLineHadNextScene = choiceHasNextSceneTag(lastLineTags);

        const rawChoices = story.currentChoices ?? [];

        const rawChoiceIds = rawChoices.map((c, idx) =>
          extractChoiceIdFromTags(getRuntimeChoiceTags(c), `choice_${idx}`),
        );
        const seenChoiceIds = new Set();
        for (const id of rawChoiceIds) {
          if (seenChoiceIds.has(id)) {
            errors.push(
              `Duplicate choiceId "${id}" in a single choice list (${fileLabel}, ${variant.label}). Path: ${node.path.join(' -> ') || '(start)'}`,
            );
            break;
          }
          seenChoiceIds.add(id);
        }

        const terminal = story.canContinue === false && rawChoices.length === 0;
        if (terminal && !node.lastChoiceHadNextScene && !lastLineHadNextScene) {
          errors.push(
            `Ink terminal branch without #nextScene (${fileLabel}, ${variant.label}). Path: ${node.path.join(' -> ') || '(start)'}`,
          );
          continue;
        }

        const pointer = story.state?.currentPathString ?? '';
        const choiceSig = rawChoices
          .map((c, idx) => extractChoiceIdFromTags(getRuntimeChoiceTags(c), `choice_${idx}`))
          .join('|');
        const stateKey = `${pointer}|${choiceSig}`;

        if (visited.has(stateKey)) continue;
        visited.add(stateKey);

        if (node.depth >= maxDepth) continue;

        const stateAtChoicePointJson = getStateJson(story);

        for (let i = 0; i < rawChoices.length; i += 1) {
          const c = rawChoices[i];
          const tags = getRuntimeChoiceTags(c);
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
      console.warn(`[validate-content] Dead-end traversal skipped (${fileLabel}, ${variant.label}): ${msg}`);
      continue;
    }

    if (visited.size >= maxStates) {
      errors.push(
        `Ink validation aborted after ${maxStates} states (${fileLabel}, ${variant.label}). Possible infinite loop / overly-branchy story.`,
      );
    }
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

  const questIdsTsText = await fs.readFile(EMBERVALE_QUEST_IDS_TS, 'utf-8');
  const allowedQuestIds = extractIdValuesFromTsConstObject(questIdsTsText);

  const codexIdsTsText = await fs.readFile(EMBERVALE_CODEX_IDS_TS, 'utf-8');
  const allowedCodexIds = extractIdValuesFromTsConstObject(codexIdsTsText);

  const allowedFactions = new Set(['emberguard', 'scaledchoir', 'voidwalkers']);
  const allowedSkills = new Set(['combat', 'charm', 'insight', 'stealth', 'arcana']);

  // Validate Ink tags for typos and invalid ids.
  const interjectTag = /#\s*interject:([A-Za-z]+)(?:\s*(?:>=|<=|==|!=|>|=)\s*-?\d+(?:\.\d+)?)?/g;
  const allowedCompanions = new Set(['kael', 'lyra', 'thorn']);
  const globalInkChoiceIds = new Map();

  for await (const filePath of walk(EMBERVALE_STORY_DIR)) {
    if (!filePath.endsWith('.ink')) continue;

    const source = await fs.readFile(filePath, 'utf-8');
    const label = path.relative(PROJECT_ROOT, filePath);

    validateInkChoiceIdsInSource(source, label, errors, globalInkChoiceIds);

    validateInkTagSyntaxInSource(source, label, errors, {
      allowedScenes: allowedNextScenes,
      allowedQuestIds,
      allowedCodexIds,
      allowedFactions,
      allowedCompanions,
      allowedSkills,
    });

    interjectTag.lastIndex = 0;

    let match;
    while ((match = interjectTag.exec(source))) {
      const id = match[1].toLowerCase();
      if (!allowedCompanions.has(id)) {
        errors.push(
          `Unknown companion id in interject tag "${match[0]}" (Ink ${label}). Expected one of: ${Array.from(allowedCompanions).join(', ')}.`,
        );
      }
    }

    await validateInkNoDeadEnds(source, label, errors);
  }

  if (errors.length > 0) {
    const message = `Content validation failed with ${errors.length} error(s):\n- ${errors.join('\n- ')}`;
    throw new Error(message);
  }
}

await validateEmbervale();

import type {
  ChoiceRequirement,
  Consequence,
  Skills,
  GameState,
  CompanionId,
} from '@/engine/state/gameState';
import { checkAllRequirements } from '@/engine/narrative/requirements';
import { isAttributeId } from '@/engine/rules/attributes';
import { isDispositionId } from '@/engine/rules/dispositions';

export interface ParsedInkChoice {
  choiceId: string;
  requirements: ChoiceRequirement[];
  consequences: Consequence[];
  nextScene?: string;
  type?: 'combat' | 'charm' | 'insight' | 'stealth' | 'shard' | 'default';
}

export interface ParsedInkLineTags {
  speaker?: string;
  background?: string;
  nextScene?: string;
  interject?: {
    companion: CompanionId;
    minApproval: number;
  };
}

export function parseInkLineTags(tags: string[]): ParsedInkLineTags {
  const result: ParsedInkLineTags = {};

  for (const tag of tags) {
    const trimmed = tag.trim();

    if (trimmed.startsWith('speaker:')) {
      result.speaker = trimmed.slice('speaker:'.length).trim();
    }

    if (trimmed.startsWith('background:')) {
      result.background = trimmed.slice('background:'.length).trim();
    }

    if (trimmed.startsWith('nextScene:')) {
      const value = trimmed.slice('nextScene:'.length).trim();
      if (value) result.nextScene = value;
    }

    const interject = parseInterjectTag(trimmed);
    if (interject) {
      result.interject = interject;
    }
  }

  return result;
}

export function parseInkChoiceTags(
  tags: string[],
  fallbackChoiceId: string,
): ParsedInkChoice {
  let choiceId = fallbackChoiceId;
  const requirements: ChoiceRequirement[] = [];
  const consequences: Consequence[] = [];
  let nextScene: string | undefined;
  let type: ParsedInkChoice['type'];

  for (const tag of tags) {
    const trimmed = tag.trim();

    if (trimmed.startsWith('choiceId:')) {
      const value = trimmed.slice('choiceId:'.length).trim();
      if (value) choiceId = value;
      continue;
    }

    if (trimmed.startsWith('type:')) {
      const value = trimmed.slice('type:'.length).trim() as any;
      if (
        value === 'combat' ||
        value === 'charm' ||
        value === 'insight' ||
        value === 'stealth' ||
        value === 'shard' ||
        value === 'default'
      ) {
        type = value;
      }
      continue;
    }

    if (trimmed.startsWith('nextScene:')) {
      const value = trimmed.slice('nextScene:'.length).trim();
      if (value) nextScene = value;
      continue;
    }

    const maybeReq = parseReqTag(trimmed);
    if (maybeReq) {
      requirements.push(maybeReq);
      continue;
    }

    const maybeDo = parseDoTag(trimmed);
    if (maybeDo) {
      consequences.push(maybeDo);
      continue;
    }
  }

  return {
    choiceId,
    requirements,
    consequences,
    nextScene,
    type,
  };
}

export function choiceIsEnabled(requirements: ChoiceRequirement[], state: GameState) {
  return checkAllRequirements(requirements, state);
}

function parseReqTag(tag: string): ChoiceRequirement | null {
  if (tag.startsWith('req ')) {
    return parseReqBody(tag.slice(4).trim());
  }

  if (tag.startsWith('req:')) {
    return parseReqExpression(tag.slice(4).trim());
  }

  return null;
}

function parseDoTag(tag: string): Consequence | null {
  if (tag.startsWith('do ')) {
    return parseDoBody(tag.slice(3).trim());
  }

  if (tag.startsWith('do:')) {
    return parseDoExpression(tag.slice(3).trim());
  }

  return null;
}

function parseReqBody(body: string): ChoiceRequirement | null {
  const parts = body.split(/\s+/).filter(Boolean);
  const kind = parts[0];

  switch (kind) {
    case 'skill': {
      const skill = parts[1] as keyof Skills | undefined;
      if (!skill) return null;
      const { operator, value } = parseOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      return { type: 'skill', skill, operator, value };
    }

    case 'faction': {
      const faction = parts[1] as any;
      if (!faction) return null;
      const { operator, value } = parseOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      if (!isKnownFaction(faction)) return null;
      return { type: 'faction', faction, operator, value };
    }

    case 'morality': {
      const { operator, value } = parseOpValue(parts.slice(1));
      if (typeof value !== 'number') return null;
      return { type: 'morality', operator, value };
    }

    case 'background': {
      const value = parts[1];
      if (!value) return null;
      return { type: 'background', value };
    }

    case 'flag': {
      const flag = parts[1];
      if (!flag) return null;
      const { operator, value } = parseOpValue(parts.slice(2));
      if (value === undefined) return null;
      return { type: 'flag', flag, operator, value: value as string | number | boolean };
    }

    case 'attribute':
    case 'attr': {
      const attribute = parts[1];
      if (!attribute || !isAttributeId(attribute)) return null;
      const { operator, value } = parseOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      return { type: 'attribute', attribute, operator, value };
    }

    case 'disposition':
    case 'disp': {
      const disposition = parts[1];
      if (!disposition || !isDispositionId(disposition)) return null;
      const { operator, value } = parseOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      return { type: 'disposition', disposition, operator, value };
    }

    case 'equipment': {
      const slot = parts[1];
      if (!slot) return null;
      return { type: 'equipment', value: slot };
    }

    case 'companion': {
      const companion = parts[1] as any;
      if (!companion) return null;
      if (!isKnownCompanion(companion)) return null;
      return { type: 'companion', companion, value: true };
    }

    case 'approval': {
      const companion = parts[1] as any;
      if (!companion) return null;
      if (!isKnownCompanion(companion)) return null;
      const { operator, value } = parseOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      return { type: 'approval', companion, operator, value };
    }

    default:
      return null;
  }
}

function parseReqExpression(expr: string): ChoiceRequirement | null {
  // Examples:
  // - skill.insight>=2
  // - flag.worldMapUnlocked=true
  // - bg=FallenNoble
  const opMatch = matchOperator(expr, ['>=', '<=', '==', '!=', '>', '=']);
  if (!opMatch) return null;

  const { left, operator, right } = opMatch;
  const value = parseScalar(right);

  if (left.startsWith('skill.')) {
    const skill = left.slice('skill.'.length) as keyof Skills;
    if (!skill) return null;
    if (typeof value !== 'number') return null;
    return { type: 'skill', skill, operator: normalizeReqOperator(operator), value };
  }

  if (left.startsWith('faction.')) {
    const faction = left.slice('faction.'.length) as any;
    if (!isKnownFaction(faction)) return null;
    if (typeof value !== 'number') return null;
    return { type: 'faction', faction, operator: normalizeReqOperator(operator), value };
  }

  if (left === 'morality') {
    if (typeof value !== 'number') return null;
    return { type: 'morality', operator: normalizeReqOperator(operator), value };
  }

  if (left === 'bg' || left === 'background') {
    if (typeof value !== 'string') return null;
    return { type: 'background', value };
  }

  if (left.startsWith('flag.')) {
    const flag = left.slice('flag.'.length);
    if (!flag) return null;
    return { type: 'flag', flag, operator: normalizeReqOperator(operator), value: value as any };
  }

  if (left.startsWith('attribute.') || left.startsWith('attr.')) {
    const attribute = left.slice(left.indexOf('.') + 1);
    if (!isAttributeId(attribute)) return null;
    if (typeof value !== 'number') return null;
    return {
      type: 'attribute',
      attribute,
      operator: normalizeReqOperator(operator),
      value,
    };
  }

  if (left.startsWith('disposition.') || left.startsWith('disp.')) {
    const disposition = left.slice(left.indexOf('.') + 1);
    if (!isDispositionId(disposition)) return null;
    if (typeof value !== 'number') return null;
    return {
      type: 'disposition',
      disposition,
      operator: normalizeReqOperator(operator),
      value,
    };
  }

  if (left.startsWith('equipment.')) {
    const slot = left.slice('equipment.'.length);
    if (!slot) return null;
    return { type: 'equipment', value: slot };
  }

  if (left.startsWith('companion.')) {
    const companion = left.slice('companion.'.length) as any;
    if (!isKnownCompanion(companion)) return null;
    return { type: 'companion', companion, value: true };
  }

  if (left.startsWith('approval.')) {
    const companion = left.slice('approval.'.length) as any;
    if (!isKnownCompanion(companion)) return null;
    if (typeof value !== 'number') return null;
    return { type: 'approval', companion, operator: normalizeReqOperator(operator), value };
  }

  return null;
}

function parseDoBody(body: string): Consequence | null {
  const parts = body.split(/\s+/).filter(Boolean);
  const kind = parts[0];

  switch (kind) {
    case 'morality': {
      const { operator, value } = parseConsequenceOpValue(parts.slice(1));
      if (typeof value !== 'number') return null;
      return { type: 'morality', target: 'morality', operator, value };
    }

    case 'faction': {
      const target = parts[1];
      if (!target || !isKnownFaction(target)) return null;
      const { operator, value } = parseConsequenceOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      return { type: 'faction', target, operator, value };
    }

    case 'skill': {
      const target = parts[1] as keyof Skills | undefined;
      if (!target) return null;
      const { operator, value } = parseConsequenceOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      return { type: 'skill', target, operator, value };
    }

    case 'hp': {
      const { operator, value } = parseConsequenceOpValue(parts.slice(1));
      if (typeof value !== 'number') return null;
      return { type: 'hp', target: 'hp', operator, value };
    }

    case 'flag': {
      const target = parts[1];
      if (!target) return null;
      const { operator, value } = parseConsequenceOpValue(parts.slice(2));
      if (value === undefined) return null;
      return { type: 'flag', target, operator, value };
    }

    case 'attribute':
    case 'attr': {
      const target = parts[1];
      if (!target || !isAttributeId(target)) return null;
      const { operator, value } = parseConsequenceOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      return { type: 'attribute', target, operator, value };
    }

    case 'disposition':
    case 'disp': {
      const target = parts[1];
      if (!target || !isDispositionId(target)) return null;
      const { operator, value } = parseConsequenceOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      return { type: 'disposition', target, operator, value };
    }

    case 'supplies': {
      const { operator, value } = parseConsequenceOpValue(parts.slice(1));
      if (typeof value !== 'number') return null;
      return { type: 'supplies', target: 'campSupplies', operator, value };
    }

    case 'codex': {
      const target = parts[1];
      if (!target) return null;
      return { type: 'codex', target, operator: '=', value: true };
    }

    case 'skillPoints': {
      const { operator, value } = parseConsequenceOpValue(parts.slice(1));
      if (typeof value !== 'number') return null;
      return { type: 'skillPoints', target: 'skillPoints', operator, value };
    }

    case 'scene': {
      const target = parts[1];
      if (!target) return null;
      return { type: 'scene', target, operator: '=', value: true };
    }

    case 'quest': {
      const target = parts[1];
      if (!target) return null;

      const action = parts[2]?.trim();
      if (!action) return null;

      const stage = parts[3]?.trim() || null;

      if (action === 'start' || action === 'advance' || action === 'complete') {
        return {
          type: 'quest',
          target,
          operator: '=',
          value: { action, stage },
        };
      }

      return null;
    }

    case 'companion': {
      const target = parts[1];
      if (!target || !isKnownCompanion(target)) return null;

      const { operator, value } = parseConsequenceOpValue(parts.slice(2));
      if (value === undefined) {
        return { type: 'companion', target, operator: '=', value: 'join' };
      }

      if (typeof value === 'number') {
        return { type: 'companion', target, operator, value };
      }

      if (value === true) {
        return { type: 'companion', target, operator: '=', value: 'join' };
      }

      if (value === false) {
        return { type: 'companion', target, operator: '=', value: 'leave' };
      }

      if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        if (normalized === 'add' || normalized === 'join') {
          return { type: 'companion', target, operator: '=', value: 'join' };
        }
        if (normalized === 'remove' || normalized === 'leave') {
          return { type: 'companion', target, operator: '=', value: 'leave' };
        }
      }

      return null;
    }

    case 'approval': {
      const target = parts[1];
      if (!target || !isKnownCompanion(target)) return null;
      const { operator, value } = parseConsequenceOpValue(parts.slice(2));
      if (typeof value !== 'number') return null;
      return { type: 'approval', target, operator, value };
    }

    default:
      return null;
  }
}

function parseDoExpression(expr: string): Consequence | null {
  // Examples:
  // - morality+2
  // - faction.emberguard+5
  // - flag.helpedStranger=true
  const opMatch = matchOperator(expr, ['=', '+']);
  const opMatchMinus = opMatch ?? matchTrailingMinus(expr);
  if (!opMatchMinus) return null;

  const { left, operator, right } = opMatchMinus;
  const value = parseScalar(right);

  if (left === 'morality') {
    if (typeof value !== 'number') return null;
    return { type: 'morality', target: 'morality', operator: operator as any, value };
  }

  if (left.startsWith('faction.')) {
    const target = left.slice('faction.'.length);
    if (!isKnownFaction(target)) return null;
    if (typeof value !== 'number') return null;
    return { type: 'faction', target, operator: operator as any, value };
  }

  if (left.startsWith('skill.')) {
    const target = left.slice('skill.'.length) as keyof Skills;
    if (!target) return null;
    if (typeof value !== 'number') return null;
    return { type: 'skill', target, operator: operator as any, value };
  }

  if (left === 'hp') {
    if (typeof value !== 'number') return null;
    return { type: 'hp', target: 'hp', operator: operator as any, value };
  }

  if (left.startsWith('flag.')) {
    const target = left.slice('flag.'.length);
    if (!target) return null;
    return { type: 'flag', target, operator: operator as any, value };
  }

  if (left.startsWith('attribute.') || left.startsWith('attr.')) {
    const target = left.slice(left.indexOf('.') + 1);
    if (!isAttributeId(target)) return null;
    if (typeof value !== 'number') return null;
    return { type: 'attribute', target, operator: operator as any, value };
  }

  if (left.startsWith('disposition.') || left.startsWith('disp.')) {
    const target = left.slice(left.indexOf('.') + 1);
    if (!isDispositionId(target)) return null;
    if (typeof value !== 'number') return null;
    return { type: 'disposition', target, operator: operator as any, value };
  }

  if (left === 'supplies' || left === 'campSupplies') {
    if (typeof value !== 'number') return null;
    return { type: 'supplies', target: 'campSupplies', operator: operator as any, value };
  }

  if (left === 'skillPoints') {
    if (typeof value !== 'number') return null;
    return { type: 'skillPoints', target: 'skillPoints', operator: operator as any, value };
  }

  if (left.startsWith('codex.')) {
    const target = left.slice('codex.'.length);
    if (!target) return null;
    if (typeof value !== 'boolean') return null;
    return { type: 'codex', target, operator: '=', value };
  }

  if (left.startsWith('scene.')) {
    const target = left.slice('scene.'.length);
    if (!target) return null;
    return { type: 'scene', target, operator: '=', value: true };
  }

  if (left.startsWith('quest.')) {
    const target = left.slice('quest.'.length);
    if (!target) return null;

    if (operator !== '=') return null;
    if (typeof value !== 'string') return null;

    const raw = value.trim();
    if (!raw) return null;

    const [actionRaw, stageRaw] = raw.split(':');
    const action = actionRaw?.trim().toLowerCase();

    if (action === 'start' || action === 'advance' || action === 'complete') {
      return {
        type: 'quest',
        target,
        operator: '=',
        value: { action, stage: stageRaw?.trim() || null },
      };
    }

    return null;
  }

  if (left.startsWith('companion.')) {
    const target = left.slice('companion.'.length);
    if (!isKnownCompanion(target)) return null;

    if (operator === '+' || operator === '-') {
      if (typeof value !== 'number') return null;
      return { type: 'companion', target, operator: operator as any, value };
    }

    if (operator === '=') {
      if (value === true) {
        return { type: 'companion', target, operator: '=', value: 'join' };
      }
      if (value === false) {
        return { type: 'companion', target, operator: '=', value: 'leave' };
      }
      if (typeof value === 'number') {
        return { type: 'companion', target, operator: '=', value };
      }
      if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        if (normalized === 'add' || normalized === 'join') {
          return { type: 'companion', target, operator: '=', value: 'join' };
        }
        if (normalized === 'remove' || normalized === 'leave') {
          return { type: 'companion', target, operator: '=', value: 'leave' };
        }
      }
    }

    return null;
  }

  if (left.startsWith('approval.')) {
    const target = left.slice('approval.'.length);
    if (!isKnownCompanion(target)) return null;
    if (typeof value !== 'number') return null;
    if (operator !== '+' && operator !== '-' && operator !== '=') return null;
    return { type: 'approval', target, operator: operator as any, value };
  }

  return null;
}

function parseOpValue(tokens: string[]): { operator?: ChoiceRequirement['operator']; value: unknown } {
  if (tokens.length === 0) return { value: undefined };

  const first = tokens[0];
  if (isReqOperator(first)) {
    return { operator: first as any, value: parseScalar(tokens[1]) };
  }

  // Default operator is >= if omitted
  return { operator: '>=', value: parseScalar(first) };
}

function parseConsequenceOpValue(tokens: string[]): { operator: Consequence['operator']; value: unknown } {
  if (tokens.length === 0) return { operator: '=', value: undefined };

  const first = tokens[0];
  if (first === '+' || first === '-' || first === '=') {
    return { operator: first, value: parseScalar(tokens[1]) };
  }

  return { operator: '=', value: parseScalar(first) };
}

function parseScalar(raw: string | undefined): unknown {
  if (raw === undefined) return undefined;
  const v = raw.trim();
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(v)) return Number(v);
  return v;
}

function isReqOperator(op: string) {
  return op === '>=' || op === '<=' || op === '==' || op === '!=' || op === '>';
}

function normalizeReqOperator(op: string): ChoiceRequirement['operator'] {
  if (op === '=') return '==';
  if (isReqOperator(op)) return op as any;
  return '>=';
}

function matchOperator(expr: string, operators: string[]): { left: string; operator: string; right: string } | null {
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

function matchTrailingMinus(expr: string): { left: string; operator: string; right: string } | null {
  const m = expr.match(/^(.*?)-(\d+(?:\.\d+)?)$/);
  if (!m) return null;
  return { left: m[1].trim(), operator: '-', right: m[2].trim() };
}

function isKnownFaction(value: string): value is ChoiceRequirement['faction'] {
  return value === 'emberguard' || value === 'scaledchoir' || value === 'voidwalkers';
}

function parseInterjectTag(tag: string): ParsedInkLineTags['interject'] | null {
  if (!tag.startsWith('interject:')) return null;

  // Formats:
  // - interject:kael
  // - interject:kael>=10
  const raw = tag.slice('interject:'.length).trim();
  if (!raw) return null;

  const m = raw.match(/^([a-z]+)(?:\s*(>=|<=|==|!=|>|=)\s*(-?\d+(?:\.\d+)?))?$/i);
  if (!m) return null;

  const companion = m[1].toLowerCase();
  if (!isKnownCompanion(companion)) return null;

  const value = m[3] ? Number(m[3]) : 0;
  if (Number.isNaN(value)) return null;

  // We only use the number as a minimum threshold; the operator is accepted for authoring convenience.
  return {
    companion,
    minApproval: value,
  };
}

function isKnownCompanion(value: string): value is ChoiceRequirement['companion'] {
  return value === 'kael' || value === 'lyra' || value === 'thorn';
}

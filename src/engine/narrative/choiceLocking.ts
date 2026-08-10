import type { GameState, Skills, ChoiceRequirement } from '@/engine/state/gameState';
import { FACTION_SCORE_KEYS } from '@/engine/state/gameState';
import { ATTRIBUTE_META } from '@/engine/rules/attributes';
import { DISPOSITION_META, dispositionRankLabel } from '@/engine/rules/dispositions';


/**
 * A human-readable reason why a choice is locked, suitable for display in the UI.
 */
export interface ChoiceLockReason {
  label: string;
  type: ChoiceRequirement['type'];
  met: boolean;
}

/**
 * Evaluate a single requirement and return a human-readable lock reason.
 */
function getRequirementLockReason(
  req: ChoiceRequirement,
  state: GameState,
): ChoiceLockReason {
  switch (req.type) {
    case 'skill': {
      const skillName = req.skill ?? 'unknown';
      const current = req.skill ? state.skills[req.skill] : 0;
      const needed = req.value as number;
      const met = current >= needed;
      return {
        label: `${capitalize(skillName)} ${needed}+ (yours: ${current})`,
        type: 'skill',
        met,
      };
    }

    case 'faction': {
      const factionName = req.faction ?? 'unknown';

      const factionKey = req.faction ? FACTION_SCORE_KEYS[req.faction] : null;
      const current = factionKey ? ((state[factionKey] as number) ?? 0) : 0;
      const needed = req.value as number;
      const met = current >= needed;

      return {
        label: `${capitalize(factionName)} standing ${needed}+ (yours: ${current})`,
        type: 'faction',
        met,
      };
    }
    case 'attribute': {
      const id = req.attribute;
      const current = id ? (state.attributes?.[id] ?? 10) : 0;
      const needed = req.value as number;
      const label = id ? ATTRIBUTE_META[id].label : 'Attribute';
      return {
        label: `${label} ${needed} (yours: ${current})`,
        type: 'attribute',
        met: current >= needed,
      };
    }

    case 'disposition': {
      const id = req.disposition;
      const current = id ? (state.dispositions?.[id] ?? 0) : 0;
      const needed = req.value as number;
      const label = id ? DISPOSITION_META[id].label : 'Disposition';
      return {
        label: `${label} ${dispositionRankLabel(needed)} (yours: ${dispositionRankLabel(current)})`,
        type: 'disposition',
        met: current >= needed,
      };
    }


    case 'morality': {
      const needed = req.value as number;
      const op = req.operator ?? '>=';
      const met =
        op === '>=' ? state.moralityScore >= needed :
        op === '<=' ? state.moralityScore <= needed :
        op === '>' ? state.moralityScore > needed :
        op === '==' ? state.moralityScore === needed :
        state.moralityScore >= needed;
      const direction = needed >= 0 ? 'Noble' : 'Ruthless';
      return {
        label: `Requires ${direction} morality (${op} ${needed})`,
        type: 'morality',
        met,
      };
    }

    case 'background': {
      const needed = req.value as string;
      const met = state.background === needed;
      return {
        label: `Background: ${needed.replace(/([A-Z])/g, ' $1').trim()}`,
        type: 'background',
        met,
      };
    }

    case 'equipment': {
      const slot = req.value as string;
      const met = state.equipment[slot as keyof typeof state.equipment] !== null;
      return {
        label: `Requires ${slot} equipped`,
        type: 'equipment',
        met,
      };
    }

    case 'flag': {
      const flag = req.flag ?? 'unknown';
      const flagValue = state.storyFlags[flag];

      // Use a friendlier label when possible
      const friendlyName = flag
        .replace(/([A-Z])/g, ' $1')
        .replace(/[-_]/g, ' ')
        .trim();

      if (typeof req.value === 'boolean') {
        const normalizedFlag = typeof flagValue === 'boolean' ? flagValue : false;
        const op = req.operator ?? '==';
        const met = op === '!=' ? normalizedFlag !== req.value : normalizedFlag === req.value;

        const expectedLabel =
          op === '!=' && req.value === true
            ? `Must not have: ${capitalize(friendlyName)}`
            : op === '!=' && req.value === false
              ? `Must not have: ${capitalize(friendlyName)} = false`
              : req.value === true
                ? `Requires: ${capitalize(friendlyName)}`
                : `Requires: ${capitalize(friendlyName)} = false`;

        return {
          label: met ? `${capitalize(friendlyName)}` : expectedLabel,
          type: 'flag',
          met,
        };
      }

      if (typeof req.value === 'number') {
        const current = typeof flagValue === 'number' ? flagValue : 0;
        const needed = req.value;
        const op = req.operator ?? '>=';
        const met =
          op === '>=' ? current >= needed :
          op === '<=' ? current <= needed :
          op === '>' ? current > needed :
          op === '==' ? current === needed :
          op === '!=' ? current !== needed :
          current >= needed;

        return {
          label: `${capitalize(friendlyName)} ${op} ${needed} (yours: ${current})`,
          type: 'flag',
          met,
        };
      }

      const met = flagValue === req.value;

      return {
        label: met ? `${capitalize(friendlyName)}` : `Requires: ${capitalize(friendlyName)}`,
        type: 'flag',
        met,
      };
    }

    case 'companion': {
      if (!req.companion) {
        return {
          label: 'Companion must be in party',
          type: 'companion',
          met: false,
        };
      }

      const met = state.activeCompanions.includes(req.companion);
      return {
        label: `${capitalize(req.companion)} must be in party`,
        type: 'companion',
        met,
      };
    }

    case 'approval': {
      if (!req.companion) {
        return {
          label: 'Approval requirement is missing companion id',
          type: 'approval',
          met: false,
        };
      }

      const approvalKey = `companion${
        req.companion.charAt(0).toUpperCase() + req.companion.slice(1)
      }Approval` as keyof GameState;

      const current = (state[approvalKey] as number) ?? 0;
      const needed = req.value as number;
      const op = req.operator ?? '>=';
      const met =
        op === '>=' ? current >= needed :
        op === '<=' ? current <= needed :
        op === '>' ? current > needed :
        op === '==' ? current === needed :
        op === '!=' ? current !== needed :
        current >= needed;

      return {
        label: `${capitalize(req.companion)} approval ${needed}+ (yours: ${current})`,
        type: 'approval',
        met,
      };
    }

    default:
      return { label: 'Unknown requirement', type: req.type, met: true };
  }
}

/**
 * Given a list of requirements, return all lock reasons (met and unmet).
 * The UI can filter to show only unmet reasons.
 */
export function getChoiceLockReasons(
  requirements: ChoiceRequirement[] | undefined,
  state: GameState,
): ChoiceLockReason[] {
  if (!requirements || requirements.length === 0) return [];
  return requirements.map((req) => getRequirementLockReason(req, state));
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

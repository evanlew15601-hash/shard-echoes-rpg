import type { GameState, ChoiceRequirement } from '@/engine/state/gameState';
import { FACTION_SCORE_KEYS } from '@/engine/state/gameState';

/**
 * Centralised requirement checking logic used by the choice / scene systems.
 * This is adapted from the existing ChoiceEngine implementation so that
 * requirement handling is consistent across the engine.
 */
export function checkRequirement(
  requirement: ChoiceRequirement,
  state: GameState,
): boolean {
  switch (requirement.type) {
    case 'skill': {
      if (!requirement.skill) return false;
      const skillValue = state.skills[requirement.skill];
      const requiredValue = requirement.value as number;

      switch (requirement.operator || '>=') {
        case '>=':
          return skillValue >= requiredValue;
        case '<=':
          return skillValue <= requiredValue;
        case '>':
          return skillValue > requiredValue;
        case '==':
          return skillValue === requiredValue;
        case '!=':
          return skillValue !== requiredValue;
        default:
          return skillValue >= requiredValue;
      }
    }

    case 'faction': {
      if (!requirement.faction) return false;
      const factionKey = FACTION_SCORE_KEYS[requirement.faction];
      const factionValue = state[factionKey] as number;
      const requiredFactionValue = requirement.value as number;

      switch (requirement.operator || '>=') {
        case '>=':
          return factionValue >= requiredFactionValue;
        case '<=':
          return factionValue <= requiredFactionValue;
        case '>':
          return factionValue > requiredFactionValue;
        case '==':
          return factionValue === requiredFactionValue;
        case '!=':
          return factionValue !== requiredFactionValue;
        default:
          return factionValue >= requiredFactionValue;
      }
    }

    case 'attribute': {
      if (!requirement.attribute) return false;
      const current = state.attributes?.[requirement.attribute] ?? 10;
      const needed = requirement.value as number;

      switch (requirement.operator || '>=') {
        case '<=':
          return current <= needed;
        case '>':
          return current > needed;
        case '==':
          return current === needed;
        case '!=':
          return current !== needed;
        default:
          return current >= needed;
      }
    }

    case 'disposition': {
      if (!requirement.disposition) return false;
      const current = state.dispositions?.[requirement.disposition] ?? 0;
      const needed = requirement.value as number;

      switch (requirement.operator || '>=') {
        case '<=':
          return current <= needed;
        case '>':
          return current > needed;
        case '==':
          return current === needed;
        case '!=':
          return current !== needed;
        default:
          return current >= needed;
      }
    }

    case 'morality': {

      const moralityValue = state.moralityScore;
      const requiredMorality = requirement.value as number;

      switch (requirement.operator || '>=') {
        case '>=':
          return moralityValue >= requiredMorality;
        case '<=':
          return moralityValue <= requiredMorality;
        case '>':
          return moralityValue > requiredMorality;
        case '==':
          return moralityValue === requiredMorality;
        case '!=':
          return moralityValue !== requiredMorality;
        default:
          return moralityValue >= requiredMorality;
      }
    }

    case 'background':
      return state.background === requirement.value;

    case 'equipment': {
      const equipmentType = requirement.value as string;
      return (
        state.equipment[
          equipmentType as keyof typeof state.equipment
        ] !== null
      );
    }

    case 'flag': {
      if (!requirement.flag) return false;
      const flagValue = state.storyFlags[requirement.flag];

      if (typeof requirement.value === 'boolean') {
        // Treat missing flags as false so authors can reliably check for
        // "flag is false" in YAML and data-driven content.
        const normalizedFlag =
          typeof flagValue === 'boolean' ? flagValue : false;
        const op = requirement.operator || '==';

        if (op === '!=') {
          return normalizedFlag !== requirement.value;
        }

        return normalizedFlag === requirement.value;
      } else if (typeof requirement.value === 'number') {
        const numericFlag = typeof flagValue === 'number' ? flagValue : 0;
        switch (requirement.operator || '>=') {
          case '>=':
            return numericFlag >= requirement.value;
          case '<=':
            return numericFlag <= requirement.value;
          case '>':
            return numericFlag > requirement.value;
          case '==':
            return numericFlag === requirement.value;
          case '!=':
            return numericFlag !== requirement.value;
          default:
            return numericFlag >= requirement.value;
        }
      } else {
        return flagValue === requirement.value;
      }
    }

    case 'companion': {
      if (!requirement.companion) return false;
      return state.activeCompanions.includes(requirement.companion);
    }

    case 'approval': {
      if (!requirement.companion) return false;

      const approvalKey = `companion${
        requirement.companion.charAt(0).toUpperCase() +
        requirement.companion.slice(1)
      }Approval` as keyof GameState;

      const current = (state[approvalKey] as number) ?? 0;
      const needed = requirement.value as number;

      switch (requirement.operator || '>=') {
        case '>=':
          return current >= needed;
        case '<=':
          return current <= needed;
        case '>':
          return current > needed;
        case '==':
          return current === needed;
        case '!=':
          return current !== needed;
        default:
          return current >= needed;
      }
    }

    default:
      return true;
  }
}

export function checkAllRequirements(
  requirements: ChoiceRequirement[] | undefined,
  state: GameState,
): boolean {
  if (!requirements || requirements.length === 0) return true;
  return requirements.every((req) => checkRequirement(req, state));
}
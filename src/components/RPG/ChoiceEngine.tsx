import type {
  GameState,
  Skills,
  ChoiceRequirement,
} from '@/engine/state/gameState';
import { checkRequirement } from '@/engine/narrative/requirements';
import type { SceneChoice } from '@/engine/narrative/choices';
import {
  estimateSuccessChance,
  normalizeDc,
  skillScoreToModifier,
} from '@/engine/rules/checks';

// Choice Engine for Dynamic Requirements and Consequences
export class ChoiceEngine {
  static checkRequirement(requirement: ChoiceRequirement, state: GameState): boolean {
    return checkRequirement(requirement, state);
  }

  static getSkillBonus(skillType: keyof Skills, state: GameState): number {
    const baseSkill = state.skills[skillType];

    // Equipment bonuses
    let equipmentBonus = 0;
    if (state.equipment.weapon?.stats[skillType]) {
      equipmentBonus += state.equipment.weapon.stats[skillType] || 0;
    }
    if (state.equipment.armor?.stats[skillType]) {
      equipmentBonus += state.equipment.armor.stats[skillType] || 0;
    }
    if (state.equipment.accessory?.stats[skillType]) {
      equipmentBonus += state.equipment.accessory.stats[skillType] || 0;
    }
    if (state.equipment.tool?.stats[skillType]) {
      equipmentBonus += state.equipment.tool.stats[skillType] || 0;
    }

    // Background bonuses
    let backgroundBonus = 0;
    switch (state.background) {
      case 'FallenNoble':
        if (skillType === 'charm') backgroundBonus += 5;
        break;
      case 'Outlander':
        if (skillType === 'stealth') backgroundBonus += 5;
        break;
      case 'Oracle':
        if (skillType === 'insight' || skillType === 'arcana') backgroundBonus += 5;
        break;
      case 'Blacksmith':
        if (skillType === 'combat') backgroundBonus += 5;
        break;
    }

    return baseSkill + equipmentBonus + backgroundBonus;
  }

  static getChoiceSuccessChance(choiceType: string, state: GameState): number {
    // Default DC used only for UI hinting when a choice doesn't define an explicit skillCheck.
    // This keeps the UI informative while actual outcomes remain deterministic unless a
    // skillCheck is present.
    const defaultDc = 15;

    let skillKey: keyof Skills | null = null;
    switch (choiceType) {
      case 'combat':
      case 'charm':
      case 'insight':
      case 'stealth':
        skillKey = choiceType as keyof Skills;
        break;
      case 'shard':
        skillKey = 'arcana';
        break;
      default:
        skillKey = null;
    }

    if (!skillKey) return 0;

    const skillValue = this.getSkillBonus(skillKey, state);
    const mod = skillScoreToModifier(skillValue);
    return Math.round(estimateSuccessChance(mod, defaultDc) * 100);
  }

  static getChoiceDescription(choiceType: string, state: GameState): string {
    let skillKey: keyof Skills | null = null;
    let label = '';

    switch (choiceType) {
      case 'combat':
      case 'charm':
      case 'insight':
      case 'stealth':
        skillKey = choiceType as keyof Skills;
        label = choiceType.charAt(0).toUpperCase() + choiceType.slice(1);
        break;
      case 'shard':
        skillKey = 'arcana';
        label = 'Arcana';
        break;
      default:
        skillKey = null;
        label = '';
    }

    if (!skillKey) return '';

    const skillValue = this.getSkillBonus(skillKey, state);
    const mod = skillScoreToModifier(skillValue);
    const modLabel = mod >= 0 ? `+${mod}` : `${mod}`;

    return `${label} ${modLabel}`;
  }
}

// Use the engine-level SceneChoice as the AdvancedChoice type in the UI layer.
export type AdvancedChoice = SceneChoice;

export class AdvancedChoiceBuilder {
  static buildChoice(choice: AdvancedChoice, state: GameState): any {
    // Check visibility
    if (choice.isVisible && !choice.isVisible(state)) {
      return null;
    }

    // Check requirements
    let isEnabled = true;
    if (choice.requirements) {
      isEnabled = choice.requirements.every((req) =>
        ChoiceEngine.checkRequirement(req, state),
      );
    }

    // Check custom enabled condition
    if (choice.isEnabled && !choice.isEnabled(state)) {
      isEnabled = false;
    }

    const description =
      choice.description ??
      (choice.skillCheck
        ? (() => {
            const score = ChoiceEngine.getSkillBonus(choice.skillCheck!.skill, state);
            const mod = skillScoreToModifier(score);
            const dc = normalizeDc(choice.skillCheck!.difficulty);
            const chance = Math.round(estimateSuccessChance(mod, dc) * 100);
            const modLabel = mod >= 0 ? `+${mod}` : `${mod}`;
            return `${capitalize(choice.skillCheck!.skill)} ${modLabel} vs DC ${dc} (${chance}%)`;
          })()
        : choice.type !== 'default'
          ? ChoiceEngine.getChoiceDescription(choice.type, state)
          : '');

    return {
      id: choice.id,
      text: choice.text,
      type: choice.type,
      disabled: !isEnabled,
      description,
      skillCheck: choice.skillCheck,
      requirements: choice.requirements,
    };
  }

  static filterVisibleChoices(choices: AdvancedChoice[], state: GameState): any[] {
    return choices
      .map((choice) => this.buildChoice(choice, state))
      .filter((choice) => choice !== null);
  }
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
import type {
  GameState,
  Skills,
  ChoiceRequirement,
} from '@/engine/state/gameState';
import { checkRequirement } from '@/engine/narrative/requirements';
import type { SceneChoice } from '@/engine/narrative/choices';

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
    switch (choiceType) {
      case 'combat':
        return Math.min(95, Math.max(5, this.getSkillBonus('combat', state) + 10));
      case 'charm':
        return Math.min(95, Math.max(5, this.getSkillBonus('charm', state) + 10));
      case 'insight':
        return Math.min(95, Math.max(5, this.getSkillBonus('insight', state) + 10));
      case 'stealth':
        return Math.min(95, Math.max(5, this.getSkillBonus('stealth', state) + 10));
      case 'shard':
        return Math.min(95, Math.max(5, this.getSkillBonus('arcana', state) + 20));
      default:
        return 75; // Default success rate
    }
  }

  static getChoiceDescription(choiceType: string, state: GameState): string {
    const successChance = this.getChoiceSuccessChance(choiceType, state);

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

    const skillValue = skillKey ? this.getSkillBonus(skillKey, state) : 0;

    switch (choiceType) {
      case 'combat':
        return `Combat (${skillValue}) - ${successChance}% chance`;
      case 'charm':
        return `Charm (${skillValue}) - ${successChance}% chance`;
      case 'insight':
        return `Insight (${skillValue}) - ${successChance}% chance`;
      case 'stealth':
        return `Stealth (${skillValue}) - ${successChance}% chance`;
      case 'shard':
        return `Shard Power (${skillValue}) - ${successChance}% chance`;
      default:
        return '';
    }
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

    // Get skill description if it's a skill-based choice
    const description =
      choice.description ||
      (choice.type !== 'default'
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
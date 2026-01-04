import { GameState, Skills, ChoiceRequirement } from './GameProvider';

// Choice Engine for Dynamic Requirements and Consequences
export class ChoiceEngine {
  static checkRequirement(requirement: ChoiceRequirement, state: GameState): boolean {
    switch (requirement.type) {
      case 'skill':
        if (!requirement.skill) return false;
        const skillValue = state.skills[requirement.skill];
        const requiredValue = requirement.value as number;
        
        switch (requirement.operator || '>=') {
          case '>=': return skillValue >= requiredValue;
          case '<=': return skillValue <= requiredValue;
          case '>': return skillValue > requiredValue;
          case '==': return skillValue === requiredValue;
          case '!=': return skillValue !== requiredValue;
          default: return skillValue >= requiredValue;
        }
        
      case 'faction':
        if (!requirement.faction) return false;
        const factionKey = `faction${requirement.faction.charAt(0).toUpperCase() + requirement.faction.slice(1)}` as keyof GameState;
        const factionValue = state[factionKey] as number;
        const requiredFactionValue = requirement.value as number;
        
        switch (requirement.operator || '>=') {
          case '>=': return factionValue >= requiredFactionValue;
          case '<=': return factionValue <= requiredFactionValue;
          case '>': return factionValue > requiredFactionValue;
          case '==': return factionValue === requiredFactionValue;
          case '!=': return factionValue !== requiredFactionValue;
          default: return factionValue >= requiredFactionValue;
        }
        
      case 'morality':
        const moralityValue = state.moralityScore;
        const requiredMorality = requirement.value as number;
        
        switch (requirement.operator || '>=') {
          case '>=': return moralityValue >= requiredMorality;
          case '<=': return moralityValue <= requiredMorality;
          case '>': return moralityValue > requiredMorality;
          case '==': return moralityValue === requiredMorality;
          case '!=': return moralityValue !== requiredMorality;
          default: return moralityValue >= requiredMorality;
        }
        
      case 'background':
        return state.background === requirement.value;
        
      case 'equipment':
        const equipmentType = requirement.value as string;
        return state.equipment[equipmentType as keyof typeof state.equipment] !== null;
        
      case 'flag':
        if (!requirement.flag) return false;
        const flagValue = state.storyFlags[requirement.flag];
        
        if (typeof requirement.value === 'boolean') {
          return flagValue === requirement.value;
        } else if (typeof requirement.value === 'number') {
          const numericFlag = flagValue as number;
          switch (requirement.operator || '>=') {
            case '>=': return numericFlag >= requirement.value;
            case '<=': return numericFlag <= requirement.value;
            case '>': return numericFlag > requirement.value;
            case '==': return numericFlag === requirement.value;
            case '!=': return numericFlag !== requirement.value;
            default: return numericFlag >= requirement.value;
          }
        } else {
          return flagValue === requirement.value;
        }
        
      case 'companion':
        if (!requirement.companion) return false;
        return state.activeCompanions.includes(requirement.companion);
        
      default:
        return true;
    }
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
    const skillValue = this.getSkillBonus(choiceType as keyof Skills, state);
    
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

// Advanced Choice Builder for Complex Branching
export interface AdvancedChoice {
  id: string;
  text: string;
  type: 'combat' | 'charm' | 'insight' | 'stealth' | 'shard' | 'default';
  requirements?: ChoiceRequirement[];
  skillCheck?: {
    skill: keyof Skills;
    difficulty: number;
    successConsequences: any[];
    failureConsequences: any[];
  };
  description?: string;
  isVisible?: (state: GameState) => boolean;
  isEnabled?: (state: GameState) => boolean;
}

export class AdvancedChoiceBuilder {
  static buildChoice(choice: AdvancedChoice, state: GameState): any {
    // Check visibility
    if (choice.isVisible && !choice.isVisible(state)) {
      return null;
    }
    
    // Check requirements
    let isEnabled = true;
    if (choice.requirements) {
      isEnabled = choice.requirements.every(req => ChoiceEngine.checkRequirement(req, state));
    }
    
    // Check custom enabled condition
    if (choice.isEnabled && !choice.isEnabled(state)) {
      isEnabled = false;
    }
    
    // Get skill description if it's a skill-based choice
    const description = choice.description || 
      (choice.type !== 'default' ? ChoiceEngine.getChoiceDescription(choice.type, state) : '');
    
    return {
      id: choice.id,
      text: choice.text,
      type: choice.type,
      disabled: !isEnabled,
      description: description,
      skillCheck: choice.skillCheck
    };
  }
  
  static filterVisibleChoices(choices: AdvancedChoice[], state: GameState): any[] {
    return choices
      .map(choice => this.buildChoice(choice, state))
      .filter(choice => choice !== null);
  }
}
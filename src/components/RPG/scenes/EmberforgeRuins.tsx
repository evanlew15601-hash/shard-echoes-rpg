import React from 'react';
import { SceneBuilder, SceneDefinition, SceneUtils } from '../SceneBuilder';
import sceneEmberforge from '@/assets/scene-hollowroot.jpg'; // Reusing asset for now

export function EmberforgeRuins() {
  const sceneDefinition: SceneDefinition = {
    config: {
      id: 'emberforge-ruins',
      title: 'Emberforge Ruins',
      backgroundImage: sceneEmberforge,
      atmosphereType: 'ancient',
      description: 'Ancient forges lie silent, their fires extinguished by time and the Sundering Echo. Broken weapons and armor litter the ground, testament to a once-great civilization.',
      lore: 'Here, the master smiths of old crafted legendary weapons imbued with shard power...',
      statusIndicators: [
        { label: 'Ancient Magic: Dormant', color: 'bg-secondary', animation: 'animate-ember-flicker' },
        { label: 'Forge Spirits: Restless', color: 'bg-accent', animation: 'animate-float-orb' },
        { label: 'Danger Level: Moderate', color: 'bg-destructive', animation: 'animate-glow-pulse' }
      ]
    },
    phases: [
      {
        id: 'entrance',
        speaker: 'Narrator',
        text: (state) => {
          const hasKael = state.activeCompanions.includes('kael');
          return hasKael 
            ? 'Kael surveys the ruins with a mixture of awe and sorrow. "My grandfather spoke of this place. The Emberforge was where heroes were equipped for their greatest battles. Perhaps we can rekindle its power."'
            : 'The Emberforge Ruins stretch before you—a labyrinth of shattered stone and rusted metal. The air still hums with residual magic, and you sense something valuable lies hidden here.';
        },
        choices: [
          {
            id: 'search-carefully',
            text: 'Search the ruins methodically for artifacts.',
            type: 'insight',
            requirements: [
              SceneUtils.createChoiceRequirement('skill', 15, '>=')
            ]
          },
          {
            id: 'examine-forge',
            text: 'Examine the central forge for shard energy.',
            type: 'shard',
            requirements: [
              SceneUtils.createChoiceRequirement('flag', true, '==')
            ]
          },
          {
            id: 'climb-tower',
            text: 'Climb the ruined tower for a better view.',
            type: 'stealth'
          },
          {
            id: 'call-out',
            text: 'Call out to see if anyone is here.',
            type: 'charm',
            requirements: [
              SceneUtils.createChoiceRequirement('companion', 'kael', '==')
            ]
          }
        ],
        onChoice: (choiceId, state) => {
          switch (choiceId) {
            case 'search-carefully':
              return {
                consequences: [
                  SceneUtils.createConsequence('skill', 'insight', 2, '+'),
                  SceneUtils.createConsequence('flag', 'foundAncientWeapon', true, '=')
                ],
                nextPhase: 'discovery'
              };
            case 'examine-forge':
              return {
                consequences: [
                  SceneUtils.createConsequence('skill', 'arcana', 3, '+'),
                  SceneUtils.createConsequence('flag', 'understoodForge', true, '=')
                ],
                nextPhase: 'forge-awakening'
              };
            case 'climb-tower':
              return {
                consequences: [
                  SceneUtils.createConsequence('skill', 'stealth', 1, '+')
                ],
                nextPhase: 'tower-view'
              };
            case 'call-out':
              return {
                consequences: [
                  SceneUtils.createConsequence('companion', 'kael', 5, '+')
                ],
                nextPhase: 'ghost-encounter'
              };
            default:
              return { consequences: [], nextPhase: 'discovery' };
          }
        }
      },
      {
        id: 'discovery',
        speaker: 'Narrator',
        text: (state) => {
          if (state.storyFlags.foundAncientWeapon) {
            return 'Your methodical search reveals a chamber hidden beneath rubble. Inside, you discover an ancient weapon—the Emberblade—still glowing with residual shard energy. However, disturbing it has awakened something in the ruins.';
          }
          return 'You find scattered artifacts and coins among the debris, but your hurried search has triggered ancient defensive wards. Stone guardians begin to stir...';
        },
        choices: [
          {
            id: 'take-emberblade',
            text: 'Claim the Emberblade despite the danger.',
            type: 'combat',
            isVisible: (state) => !!state.storyFlags.foundAncientWeapon,
            skillCheck: {
              skill: 'combat',
              difficulty: 25,
              successConsequences: [
                SceneUtils.createConsequence('flag', 'hasEmberBlade', true, '='),
                SceneUtils.createConsequence('skill', 'combat', 5, '+')
              ],
              failureConsequences: [
                SceneUtils.createConsequence('hp', 'current', -15, '+'),
                SceneUtils.createConsequence('morality', 'score', -5, '+')
              ]
            }
          },
          {
            id: 'negotiate-guardians',
            text: 'Try to communicate with the stone guardians.',
            type: 'charm',
            requirements: [
              SceneUtils.createChoiceRequirement('skill', 20, '>=')
            ]
          },
          {
            id: 'flee-ruins',
            text: 'Retreat from the awakened guardians.',
            type: 'stealth'
          }
        ],
        onChoice: (choiceId, state) => {
          switch (choiceId) {
            case 'negotiate-guardians':
              return {
                consequences: [
                  SceneUtils.createConsequence('morality', 'score', 10, '+'),
                  SceneUtils.createConsequence('faction', 'scaledchoir', 5, '+'),
                  SceneUtils.createConsequence('flag', 'guardianAlliance', true, '=')
                ],
                nextPhase: 'guardian-wisdom'
              };
            case 'flee-ruins':
              return {
                consequences: [
                  SceneUtils.createConsequence('morality', 'score', -5, '+')
                ],
                nextScene: 'hollowroot-grove'
              };
            default:
              return { consequences: [], nextPhase: 'completion' };
          }
        }
      },
      {
        id: 'forge-awakening',
        speaker: 'Ancient Forge Spirit',
        background: 'Ethereal Guardian of the Emberforge',
        text: 'Your touch awakens me from centuries of slumber. I am the guardian of this forge, keeper of the old ways. The shard energy you carry resonates with ancient purpose. Will you help restore what was lost, or merely take what you desire?',
        choices: [
          {
            id: 'offer-restoration',
            text: 'Offer to help restore the forge to its former glory.',
            type: 'insight',
            requirements: [
              SceneUtils.createChoiceRequirement('background', 'Blacksmith', '==')
            ]
          },
          {
            id: 'seek-knowledge',
            text: 'Ask the spirit to teach you ancient smithing secrets.',
            type: 'charm'
          },
          {
            id: 'demand-power',
            text: 'Demand the forge spirit grant you its power.',
            type: 'combat'
          }
        ],
        onChoice: (choiceId, state) => {
          switch (choiceId) {
            case 'offer-restoration':
              return {
                consequences: [
                  SceneUtils.createConsequence('morality', 'score', 20, '+'),
                  SceneUtils.createConsequence('skill', 'arcana', 10, '+'),
                  SceneUtils.createConsequence('flag', 'forgeRestored', true, '='),
                  SceneUtils.createConsequence('flag', 'hasLegendaryForgeAccess', true, '=')
                ],
                nextPhase: 'completion'
              };
            case 'seek-knowledge':
              return {
                consequences: [
                  SceneUtils.createConsequence('skill', 'insight', 5, '+'),
                  SceneUtils.createConsequence('skill', 'arcana', 3, '+'),
                  SceneUtils.createConsequence('flag', 'learnedAncientSecrets', true, '=')
                ],
                nextPhase: 'completion'
              };
            case 'demand-power':
              return {
                consequences: [
                  SceneUtils.createConsequence('morality', 'score', -15, '+'),
                  SceneUtils.createConsequence('hp', 'current', -10, '+'),
                  SceneUtils.createConsequence('skill', 'combat', 3, '+')
                ],
                nextPhase: 'hostile-spirit'
              };
            default:
              return { consequences: [], nextPhase: 'completion' };
          }
        }
      },
      {
        id: 'completion',
        speaker: 'Narrator',
        text: (state) => {
          if (state.storyFlags.forgeRestored) {
            return 'The forge roars back to life, ancient fires rekindling with your help. The spirit bestows upon you knowledge of legendary crafting techniques and access to the forge for future use. New paths have opened across the realm.';
          } else if (state.storyFlags.guardianAlliance) {
            return 'The stone guardians bow in respect, recognizing your wisdom and peaceful intent. They grant you safe passage and reveal hidden paths through the realm.';
          }
          return 'You emerge from the ruins changed by your experience. The ancient power of the Emberforge has left its mark on your journey.';
        },
        choices: [],
        onEnter: (state) => {
          const consequences = [];
          
          // Unlock new scenes based on actions
          if (state.storyFlags.forgeRestored) {
            consequences.push(SceneUtils.createConsequence('scene', 'shardspire-citadel', 'unlock', '='));
            consequences.push(SceneUtils.createConsequence('scene', 'crystal-caverns', 'unlock', '='));
          }
          
          if (state.storyFlags.guardianAlliance) {
            consequences.push(SceneUtils.createConsequence('scene', 'hidden-sanctuary', 'unlock', '='));
          }
          
          // Always unlock basic progression
          consequences.push(SceneUtils.createConsequence('scene', 'merchant-crossroads', 'unlock', '='));
          
          return consequences;
        }
      }
    ],
    initialPhase: 'entrance',
    onSceneEnter: (state) => {
      // Grant companion if Kael loyalty is high enough
      if (state.companionKaelLoyalty > 60 && !state.activeCompanions.includes('kael')) {
        return [SceneUtils.createConsequence('companion', 'kael', 'add', '=')];
      }
      return [];
    }
  };

  return <SceneBuilder sceneDefinition={sceneDefinition} />;
}
import React from 'react';
import { SceneBuilder, SceneDefinition, SceneUtils } from '../SceneBuilder';
import sceneImage from '@/assets/scene-emberforge.jpg';

const emberforgeSceneDefinition: SceneDefinition = {
  config: {
    id: 'emberforge-ruins',
    title: 'The Emberforge Ruins',
    backgroundImage: sceneImage,
    atmosphereType: 'ancient',
    description:
      'Ancient stone pillars rise from ashen ground, their surfaces still warm to the touch. This was once a great forge where the first Ember Shards were crafted. Now only whispers of flame dance between the crumbling stones.',
    lore:
      'The Emberforge was one of the valley’s earliest shard forges. Legends say its flames never truly died; they merely learned to sleep.',
    statusIndicators: [
      {
        label: 'Forge Heat',
        color: 'bg-destructive',
        animation: 'animate-pulse'
      },
      {
        label: 'Shard Residue',
        color: 'bg-primary',
        animation: 'animate-glow-pulse'
      },
      {
        label: 'Guardian Presence',
        color: 'bg-accent',
        animation: 'animate-float-orb'
      }
    ]
  },
  initialPhase: 'exploration',
  phases: [
    {
      id: 'exploration',
      speaker: 'Narrator',
      text: `Ancient stone pillars rise from ashen ground, their surfaces still warm to the touch. This was once a great forge where the first Ember Shards were crafted. Now only whispers of flame dance between the crumbling stones.

The air hums with residual magic, and you sense something powerful still lies hidden among the ruins.`,
      choices: [
        {
          id: 'search-ruins',
          text: 'Search the ruins thoroughly for anything of value or meaning.',
          type: 'insight'
        },
        {
          id: 'return-village',
          text: 'Leave the ruins for now and return to Thornwall Village.',
          type: 'default'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'search-ruins') {
          return { consequences: [], nextPhase: 'artifact' };
        }

        if (choiceId === 'return-village') {
          return { consequences: [], nextScene: 'thornwall-village' };
        }

        return { consequences: [] };
      }
    },
    {
      id: 'artifact',
      speaker: 'Narrator',
      text: `Deep within the central forge, you discover a pulsing Ember Shard—a fragment of pure fire magic that radiates warmth and power. The shard calls to you, promising great strength to those who wield it.

But ancient warnings carved into the stone speak of guardians who protect such treasures.`,
      choices: [
        {
          id: 'take-ember-shard',
          text: 'Take the Ember Shard and claim its power.',
          type: 'shard'
        },
        {
          id: 'leave-shard',
          text: 'Leave the shard undisturbed, honoring the ancient warnings.',
          type: 'insight'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'take-ember-shard') {
          const consequences = [
            SceneUtils.createConsequence('equipment', 'ember-shard', {
              id: 'ember-shard',
              name: 'Ember Shard',
              type: 'accessory',
              stats: { attack: 10, insight: 5 },
              description:
                'A fragment of pure fire magic that pulses with ancient power'
            }),
            SceneUtils.createConsequence('faction', 'emberguard', 15, '+')
          ];
          return { consequences, nextPhase: 'guardian' };
        }

        if (choiceId === 'leave-shard') {
          const consequences = [
            SceneUtils.createConsequence('morality', 'morality', 10, '+')
          ];
          return { consequences, nextPhase: 'completion' };
        }

        return { consequences: [] };
      }
    },
    {
      id: 'guardian',
      speaker: 'Flame Guardian',
      background: 'Ancient Forge Sentinel',
      text: `A towering figure of living flame and molten stone emerges from the forge's heart. The Guardian's eyes burn with ancient wisdom and protective fury. It speaks in a voice like crackling fire:

"Mortal, you have claimed what was not yours to take. Face my trial or return what you have stolen."`,
      choices: [
        {
          id: 'fight-guardian',
          text: 'Stand your ground and fight the Guardian.',
          type: 'combat'
        },
        {
          id: 'negotiate',
          text: 'Seek to negotiate, acknowledging the forge’s ancient purpose.',
          type: 'charm'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'fight-guardian') {
          const consequences = [
            SceneUtils.createConsequence('hp', 'hp', 20, '-'),
            SceneUtils.createConsequence('equipment', 'guardian-blessing', {
              id: 'guardian-blessing',
              name: "Guardian's Blessing",
              type: 'accessory',
              stats: { defense: 15, attack: 5 },
              description:
                'The blessing of an ancient fire guardian, granting protection and strength'
            })
          ];
          return { consequences, nextPhase: 'completion' };
        }

        if (choiceId === 'negotiate') {
          const consequences = [
            SceneUtils.createConsequence('morality', 'morality', 15, '+'),
            SceneUtils.createConsequence(
              'equipment',
              'ancient-knowledge',
              {
                id: 'ancient-knowledge',
                name: 'Ancient Knowledge',
                type: 'tool',
                stats: { insight: 10, charm: 5 },
                description:
                  'Deep understanding of the ancient arts and forgotten lore'
              }
            )
          ];
          return { consequences, nextPhase: 'completion' };
        }

        return { consequences: [] };
      }
    },
    {
      id: 'completion',
      speaker: 'Narrator',
      text: `The Emberforge Ruins have revealed their secrets to you. Whether through combat or wisdom, you have proven yourself worthy of the ancient powers that still linger here.

The flames seem to burn brighter as you prepare to leave, as if acknowledging your presence.`,
      choices: [
        {
          id: 'continue',
          text: 'Leave the Emberforge Ruins and return to Thornwall Village.',
          type: 'default'
        }
      ],
      onChoice: (choiceId) => {
        if (choiceId === 'continue') {
          const consequences = [
            SceneUtils.createConsequence(
              'flag',
              'emberforge-explored',
              true
            )
          ];
          return {
            consequences,
            nextScene: 'thornwall-village'
          };
        }
        return { consequences: [] };
      }
    }
  ]
};

export function EmberforgeRuins() {
  return <SceneBuilder sceneDefinition={emberforgeSceneDefinition} />;
}